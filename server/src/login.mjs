import { createHash, randomBytes } from 'node:crypto';
import { hashPassword, verifyPassword } from './password.mjs';
import { validNewPassword } from './password-policy.mjs';

export function isPhone(value) {
	return typeof value === 'string' && /^1\d{10}$/.test(value);
}

export function createLogin({ pool }) {
	let activeRequests = 0;

	async function transaction(work) {
		const connection = await pool.getConnection();
		try {
			await connection.beginTransaction();
			const result = await work(connection);
			await connection.commit();
			return result;
		} catch (error) {
			await connection.rollback();
			throw error;
		} finally {
			connection.release();
		}
	}

	async function limitRequests(work) {
		if (activeRequests >= 2) return { result: 'rateLimited' };
		activeRequests++;
		try {
			return await work();
		} finally {
			activeRequests--;
		}
	}

	async function credentials(db, field, value) {
		const [[user]] = await db.execute(
			`SELECT id, phone, nickname, email, avatar_key, bio, gender, CAST(birthday AS CHAR) AS birthday, tags, region, password_hash, password_failed_attempts,
				password_locked_until > UTC_TIMESTAMP() AS locked,
				password_locked_until IS NOT NULL AND password_locked_until <= UTC_TIMESTAMP() AS lock_expired
			FROM users WHERE ${field} = ? FOR UPDATE`,
			[value],
		);
		return user;
	}

	async function checkPassword(db, user, password) {
		if (user?.locked) return 'rateLimited';
		if (await verifyPassword(password, user?.password_hash)) return 'valid';
		if (user?.password_hash) {
			const attempts =
				(user.lock_expired ? 0 : user.password_failed_attempts) + 1;
			await db.execute(
				'UPDATE users SET password_failed_attempts = ?, password_locked_until = IF(? >= 5, UTC_TIMESTAMP() + INTERVAL 15 MINUTE, NULL) WHERE id = ?',
				[attempts, attempts, user.id],
			);
		}
		return 'invalid';
	}

	return {
		async register(phone, password) {
			if (!isPhone(phone) || !validNewPassword(password))
				return { result: 'invalid' };
			return limitRequests(async () => {
				const digest = await hashPassword(password);
				const nickname = `计划用户${randomBytes(3).toString('hex').toUpperCase()}`;
				try {
					await pool.execute(
						'INSERT INTO users (phone, nickname, password_hash) VALUES (?, ?, ?)',
						[phone, nickname, digest],
					);
					return { result: 'registered' };
				} catch (error) {
					if (error.code === 'ER_DUP_ENTRY')
						return { result: 'alreadyRegistered' };
					throw error;
				}
			});
		},
		async signIn(phone, password, web = false) {
			return limitRequests(() =>
				transaction(async (db) => {
					const user = await credentials(db, 'phone', phone);
					const result = await checkPassword(db, user, password);
					if (result !== 'valid') return { result };

					const accessToken = randomBytes(32).toString('base64url');
					const tokenHash = createHash('sha256').update(accessToken).digest();
					await db.execute(
						'UPDATE users SET password_failed_attempts = 0, password_locked_until = NULL WHERE id = ?',
						[user.id],
					);
					await db.execute('DELETE FROM sessions WHERE user_id = ?', [user.id]);
					await db.execute(
						web
							? 'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY))'
							: 'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, NULL)',
						[tokenHash, user.id],
					);
					return { result: 'verified', accessToken, user };
				}),
			);
		},
		async changePassword(id, tokenHash, oldPassword, newPassword) {
			if (!validNewPassword(newPassword) || oldPassword === newPassword)
				return { result: 'invalidNewPassword' };
			return limitRequests(() =>
				transaction(async (db) => {
					const user = await credentials(db, 'id', id);
					if (!user) return { result: 'unauthorized' };
					const [[session]] = await db.execute(
						'SELECT 1 AS ok FROM sessions WHERE user_id = ? AND token_hash = UNHEX(?) AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP()) FOR UPDATE',
						[id, tokenHash],
					);
					if (!session) return { result: 'unauthorized' };
					const result = await checkPassword(db, user, oldPassword);
					if (result !== 'valid') return { result };
					await db.execute(
						'UPDATE users SET password_hash = ?, password_failed_attempts = 0, password_locked_until = NULL WHERE id = ?',
						[await hashPassword(newPassword), id],
					);

					return { result: 'changed' };
				}),
			);
		},
	};
}
