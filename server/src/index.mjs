import { createAvatars, avatarConfig } from './avatars.mjs';
import { createDatabase } from './database.mjs';
import { createApp } from './app.mjs';
import { createLogin } from './login.mjs';
import { createPlans } from './plans.mjs';

const pool = createDatabase();
const accounts = {
	async revoke(tokenHash) {
		await pool.execute('DELETE FROM sessions WHERE token_hash = UNHEX(?)', [
			tokenHash,
		]);
	},
	async getBySession(tokenHash) {
		const [rows] = await pool.execute(
			`SELECT u.id, u.nickname, u.phone, u.email, u.avatar_key, u.bio, u.gender, CAST(u.birthday AS CHAR) AS birthday, u.tags,u.region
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
				'UPDATE users SET nickname = ?, email = ?, bio = ?, gender = ?, birthday = ?, region = ?, tags = ?, avatar_key = ?, avatar_url = ? WHERE id = ?',
				[
					fields.nickname,
					fields.email,
					fields.bio,
					fields.gender,
					fields.birthday,
					fields.region,
					fields.tags,
					key,
					url,
					id,
				],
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

const avatars = createAvatars(avatarConfig());
const login = createLogin({ pool });
const plans = createPlans({ pool });
await pool.query('SELECT 1');
const port = Number(process.env.PORT ?? 3000);
createApp({ accounts, avatars, login, plans }).listen(port, '127.0.0.1', () => {
	console.log(`SimplePlan API listening on 127.0.0.1:${port}`);
});
