import { randomUUID } from 'node:crypto';
import OSS from 'ali-oss';
import { createDatabase, required } from './database.mjs';
import { createApp } from './app.mjs';
import { createLogin } from './login.mjs';
import { createPlans } from './plans.mjs';

const pool = createDatabase();
const oss = process.env.OSS_BUCKET
	? new OSS({
			region: required('OSS_REGION'),
			bucket: required('OSS_BUCKET'),
			accessKeyId: required('OSS_ACCESS_KEY_ID'),
			accessKeySecret: required('OSS_ACCESS_KEY_SECRET'),
			authorizationV4: true,
			secure: true,
		})
	: null;

const accounts = {
	async revoke(tokenHash) {
		await pool.execute('DELETE FROM sessions WHERE token_hash = UNHEX(?)', [
			tokenHash,
		]);
	},
	async getBySession(tokenHash) {
		const [rows] = await pool.execute(
			`SELECT u.id, u.nickname, u.phone, u.email, u.avatar_key
			FROM sessions s JOIN users u ON u.id = s.user_id
			WHERE s.token_hash = UNHEX(?) AND (s.expires_at IS NULL OR s.expires_at > UTC_TIMESTAMP())`,
			[tokenHash],
		);
		return rows[0];
	},
	async save(id, verifiedPhone, fields, avatar) {
		const connection = await pool.getConnection();
		try {
			await connection.beginTransaction();
			const [[user]] = await connection.execute(
				'SELECT avatar_key, avatar_url FROM users WHERE id = ? AND phone = ? FOR UPDATE',
				[id, verifiedPhone],
			);
			if (!user) {
				await connection.rollback();
				return null;
			}
			const key = avatar?.key ?? user.avatar_key;
			const url = avatar?.url ?? user.avatar_url;
			await connection.execute(
				'UPDATE users SET nickname = ?, email = ?, avatar_key = ?, avatar_url = ? WHERE id = ?',
				[fields.nickname, fields.email, key, url, id],
			);
			await connection.commit();
			return {
				previousKey: user.avatar_key,
				user: { ...fields, phone: verifiedPhone, avatar_key: key },
			};
		} catch (error) {
			await connection.rollback();
			throw error;
		} finally {
			connection.release();
		}
	},
};

const avatars = {
	async put(id, bytes, kind) {
		if (!oss)
			throw Object.assign(new Error('OSS not configured'), { status: 503 });
		const key = `avatars/${id}/${randomUUID()}.${kind.name}`;
		const result = await oss.put(key, bytes, {
			mime: kind.mime,
			headers: { 'x-oss-object-acl': 'private' },
		});
		return { key, url: result.url };
	},
	readUrl: (key) => oss?.signatureUrlV4('GET', 3600, {}, key),
	remove: (key) => oss?.delete(key),
};

const login = createLogin({ pool });
const plans = createPlans({ pool });
await pool.query('SELECT 1');
const port = Number(process.env.PORT ?? 3000);
createApp({ accounts, avatars, login, plans }).listen(port, '127.0.0.1', () => {
	console.log(`SimplePlan API listening on 127.0.0.1:${port}`);
});
