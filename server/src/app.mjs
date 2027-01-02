import { parseProfileTags } from './profile-tags.mjs';
import { createHash } from 'node:crypto';
import express from 'express';
import multer from 'multer';
import { isPhone } from './login.mjs';
import { PASSWORD_RULE, validNewPassword } from './password-policy.mjs';
import { parseNewPlan, parseUpdate, validPreferences } from './plans.mjs';

const acceptsPassword = (value) =>
	typeof value === 'string' && value.length > 0 && value.length <= 128;

const upload = multer({
	storage: multer.memoryStorage(),
	limits: {
		fileSize: 5 * 1024 * 1024,
		files: 1,
		fields: 8,
		parts: 10,
		fieldSize: 1024,
	},
});

function validBirthday(value) {
	if (!value) return true;
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01') return false;
	const date = new Date(value);
	const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
	return (
		Number.isFinite(date.getTime()) &&
		date.toISOString().slice(0, 10) === value &&
		value <= today
	);
}

function getAvatarType(buffer) {
	if (buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')))
		return { name: 'png', mime: 'image/png' };
	if (buffer.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')))
		return { name: 'jpg', mime: 'image/jpeg' };
	if (
		buffer.toString('ascii', 0, 4) === 'RIFF' &&
		buffer.toString('ascii', 8, 12) === 'WEBP'
	)
		return { name: 'webp', mime: 'image/webp' };
	return null;
}

export function createApp({ accounts, avatars, login, plans }) {
	const app = express();

	async function authenticate(req, res, next) {
		const match = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') ?? '');
		if (!match) return res.sendStatus(401);
		const tokenHash = createHash('sha256').update(match[1]).digest('hex');
		const user = await accounts.getBySession(tokenHash);
		if (!user) return res.sendStatus(401);
		res.locals.account = user;
		res.locals.tokenHash = tokenHash;
		next();
	}

	async function responseProfile(user) {
		return {
			nickname: user.nickname,
			phone: user.phone,
			email: user.email,
			bio: user.bio ?? '',
			gender: user.gender ?? '',
			birthday: user.birthday ?? '',
			tags: user.tags ?? '',
			region: user.region ?? '',
			avatarUri: user.avatar_key
				? '/v1/me/avatar?v=' +
					createHash('sha256')
						.update(user.avatar_key)
						.digest('hex')
						.slice(0, 24)
				: undefined,
		};
	}

	const loginJson = express.json({ limit: '2kb' });
	app.post('/v1/auth/register', loginJson, async (req, res) => {
		const { phone, password } = req.body ?? {};
		if (!isPhone(phone))
			return res.status(400).json({ message: '请输入 11 位中国大陆手机号。' });
		if (!validNewPassword(password))
			return res.status(400).json({ message: PASSWORD_RULE });
		const { result } = await login.register(phone, password);
		if (result === 'registered') return res.sendStatus(201);
		if (result === 'alreadyRegistered')
			return res
				.status(409)
				.json({ message: '这个手机号已注册，请直接登录。' });
		return res.status(429).json({ message: '尝试次数过多，请稍后再试。' });
	});

	app.post('/v1/auth/login', loginJson, async (req, res) => {
		const { phone, password } = req.body ?? {};
		if (!isPhone(phone) || !acceptsPassword(password))
			return res.status(400).json({ message: '请检查手机号和密码。' });
		const verified = await login.signIn(
			phone,
			password,
			req.body.client === 'web',
		);
		if (verified.result === 'rateLimited')
			return res.status(429).json({ message: '登录尝试过多，请稍后再试。' });
		if (verified.result !== 'verified')
			return res.status(401).json({ message: '手机号或密码错误。' });
		res.set('Cache-Control', 'no-store').json({
			accessToken: verified.accessToken,
			profile: await responseProfile(verified.user),
		});
	});

	app.post(
		'/v1/auth/change-password',
		authenticate,
		loginJson,
		async (req, res) => {
			const { oldPassword, newPassword } = req.body ?? {};
			if (!acceptsPassword(oldPassword) || !acceptsPassword(newPassword))
				return res.status(400).json({ message: '请输入旧密码和新密码。' });
			const { result } = await login.changePassword(
				res.locals.account.id,
				res.locals.tokenHash,
				oldPassword,
				newPassword,
			);
			if (result === 'changed') return res.sendStatus(204);
			if (result === 'unauthorized') return res.sendStatus(401);
			if (result === 'rateLimited')
				return res.status(429).json({ message: '尝试次数过多，请稍后再试。' });
			const message =
				result === 'invalidNewPassword'
					? `${PASSWORD_RULE} 新密码须与旧密码不同。`
					: '旧密码不正确。';
			res.status(400).json({ message });
		},
	);

	app.get('/v1/me/avatar', authenticate, async (_req, res) => {
		res.set({
			'Cache-Control': 'private, no-store',
			'X-Content-Type-Options': 'nosniff',
		});
		const { id, avatar_key: key } = res.locals.account;
		if (!key) return res.sendStatus(404);
		try {
			const bytes = await avatars.read(id, key);
			const kind = bytes && getAvatarType(bytes);
			if (!kind) return res.sendStatus(404);
			return res.type(kind.mime).send(bytes);
		} catch (error) {
			console.error('Avatar read failed', error.code ?? error.name);
			return res.sendStatus(error.status === 404 ? 404 : 502);
		}
	});
	app.get('/v1/me', authenticate, async (_req, res) => {
		res
			.set('Cache-Control', 'no-store')
			.json(await responseProfile(res.locals.account));
	});

	app.post('/v1/logout', authenticate, async (_req, res) => {
		await accounts.revoke(res.locals.tokenHash);
		res.sendStatus(204);
	});

	app.patch(
		'/v1/plans/preferences',
		authenticate,
		express.json({ limit: '512kb' }),
		async (req, res) => {
			if (!validPreferences(req.body)) return res.sendStatus(400);
			await plans.configure(res.locals.account.id, req.body);
			res.sendStatus(204);
		},
	);
	app.post(
		'/v1/plans/:id/progress',
		authenticate,
		upload.single('proof'),
		async (req, res) => {
			const id = Number(req.params.id);
			if (
				!Number.isSafeInteger(id) ||
				id < 1 ||
				!req.file ||
				!getAvatarType(req.file.buffer) ||
				!req.body?.current ||
				!req.body.revision
			)
				return res.sendStatus(400);
			const state = await plans.recordProgress(
				res.locals.account.id,
				id,
				Number(req.body.current),
				Number(req.body.revision),
				req.file.buffer,
			);
			if (!state) return res.sendStatus(409);
			res.json(state);
		},
	);
	app.get('/v1/plans/:id/proof', authenticate, async (req, res) => {
		const id = Number(req.params.id);
		if (!Number.isSafeInteger(id) || id < 1) return res.sendStatus(400);
		const proof = await plans.proof(res.locals.account.id, id);
		if (!proof) return res.sendStatus(404);
		res.set('Cache-Control', 'private, no-store').json({
			uri:
				'data:' +
				getAvatarType(proof).mime +
				';base64,' +
				proof.toString('base64'),
		});
	});
	app.patch(
		'/v1/plans/:id',
		authenticate,
		express.json({ limit: '256kb' }),
		async (req, res) => {
			const id = Number(req.params.id),
				task = parseUpdate(req.body);
			if (!Number.isSafeInteger(id) || id <= 0 || !task)
				return res.status(400).json({ message: '请检查计划内容和日期。' });
			const found = await plans.update(res.locals.account.id, id, task);
			res.sendStatus(found ? 204 : 404);
		},
	);
	app.delete('/v1/plans/:id', authenticate, async (req, res) => {
		const id = Number(req.params.id);
		if (!Number.isSafeInteger(id) || id <= 0) return res.sendStatus(400);
		await plans.remove(res.locals.account.id, id);
		res.sendStatus(204);
	});
	app.get('/v1/plans', authenticate, async (req, res) => {
		const saved = await plans.list(res.locals.account.id);
		res.set('Cache-Control', 'no-store');
		if (req.query.sync === '1')
			return res.json({
				tasks: saved,
				preferences: await plans.preferences(res.locals.account.id),
			});
		res.json(saved);
	});

	app.post(
		['/v1/plans', '/v1/plans/tracked'],
		authenticate,
		express.json({ limit: '16kb' }),
		async (req, res) => {
			const input = parseNewPlan(req.body);
			const requestId = req.body?.requestId;
			if (
				!input ||
				typeof requestId !== 'string' ||
				!/^[a-zA-Z0-9-]{1,64}$/.test(requestId)
			)
				return res
					.status(400)
					.json({ message: '请检查计划标题、类别及日期。' });

			const saved = await plans.create(res.locals.account.id, requestId, input);
			if (!saved)
				return res
					.status(409)
					.json({ message: '保存请求与已保存的计划不一致。' });
			res
				.set('Cache-Control', 'no-store')
				.status(saved.created ? 201 : 200)
				.json(saved.plan);
		},
	);

	app.patch(
		'/v1/me',
		authenticate,
		express.json({ limit: '16kb' }),
		upload.single('avatar'),
		async (req, res) => {
			const { id, phone: verifiedPhone } = res.locals.account;
			const { nickname: rawNickname, phone, email: rawEmail } = req.body ?? {};
			const nickname =
				typeof rawNickname === 'string' ? rawNickname.trim() : '';
			const email = typeof rawEmail === 'string' ? rawEmail.trim() : null;
			if (
				!nickname ||
				Array.from(nickname).length > 10 ||
				typeof phone !== 'string' ||
				!/^1\d{10}$/.test(phone) ||
				email === null ||
				email.length > 254 ||
				(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
			) {
				return res.status(400).json({ message: '账户资料格式不正确。' });
			}
			if (phone !== verifiedPhone)
				return res.status(409).json({ message: '暂不支持修改登录手机号。' });

			const details = {};
			const rawTags = req.body.tags;
			if (rawTags === undefined || rawTags === res.locals.account.tags) {
				details.tags = res.locals.account.tags ?? null;
			} else {
				if (typeof rawTags !== 'string')
					return res.status(400).json({ message: '标签格式不正确。' });
				const parsed = parseProfileTags(rawTags);
				if (parsed.error)
					return res.status(400).json({ message: parsed.error });
				details.tags = parsed.tags.join(' ') || null;
			}
			for (const [field, max] of Object.entries({
				bio: 160,
				gender: 8,
				birthday: 10,

				region: 64,
			})) {
				const value =
					req.body[field] === undefined
						? (res.locals.account[field] ?? '')
						: req.body[field];
				if (typeof value !== 'string' || Array.from(value.trim()).length > max)
					return res.status(400).json({ message: '请检查资料内容和长度。' });
				details[field] = value.trim() || null;
			}
			if (details.gender && !['男', '女', '保密'].includes(details.gender))
				return res.status(400).json({ message: '请选择有效的性别。' });
			if (!validBirthday(details.birthday))
				return res
					.status(400)
					.json({ message: '生日须为有效日期，且不能晚于今天。' });
			const kind = req.file ? getAvatarType(req.file.buffer) : null;
			if (req.file && !kind)
				return res
					.status(415)
					.json({ message: '头像只支持 JPEG、PNG 和 WebP。' });

			let avatar = null;
			if (kind) {
				try {
					avatar = await avatars.put(id, req.file.buffer, kind);
				} catch (error) {
					console.error('Avatar upload failed', error.code ?? error.name);
					return res
						.status(502)
						.json({ message: '头像上传失败，请稍后重试。' });
				}
			}
			let result;
			try {
				result = await accounts.save(
					id,
					verifiedPhone,
					{ nickname, email: email || null, ...details },
					avatar,
				);
			} catch (error) {
				if (avatar) await avatars.remove(avatar.key).catch(() => {});
				throw error;
			}
			if (!result) {
				if (avatar) await avatars.remove(avatar.key).catch(() => {});
				return res.sendStatus(409);
			}
			if (avatar && result.previousKey)
				await avatars.remove(result.previousKey).catch(() => {});
			res
				.set('Cache-Control', 'no-store')
				.json(await responseProfile(result.user));
		},
	);

	app.use((error, req, res, _next) => {
		if (req.path.startsWith('/v1/plans')) {
			if (error instanceof multer.MulterError)
				return res.sendStatus(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400);
			const needsMigration = [
				'ER_NO_SUCH_TABLE',
				'ER_BAD_FIELD_ERROR',
			].includes(error.code);
			const status = needsMigration ? 503 : (error.status ?? 500);
			if (status >= 500)
				console.error('Plan request failed', error.code ?? error.name);
			return res.status(status).json({
				message: needsMigration
					? '计划数据库尚未初始化。'
					: '计划请求失败，请重试。',
			});
		}
		const status =
			error.code === 'LIMIT_FILE_SIZE'
				? 413
				: error instanceof multer.MulterError
					? 400
					: (error.status ?? 500);
		if (status >= 500)
			console.error('Account request failed', error.code ?? error.name);
		res.status(status).json({
			message: status === 413 ? '头像不能超过 5 MB。' : '账户请求失败。',
		});
	});
	return app;
}
