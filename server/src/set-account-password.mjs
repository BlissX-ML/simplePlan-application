import { randomBytes } from 'node:crypto';
import { createDatabase } from './database.mjs';
import { isPhone } from './login.mjs';
import { hashPassword } from './password.mjs';

const phone = process.argv[2];
if (!isPhone(phone)) {
	console.error('用法: npm run account:set-password -- 11位手机号');
	process.exit(1);
}

const password = `A1${randomBytes(10).toString('base64url')}`;
const digest = await hashPassword(password);
const nickname = `计划用户${randomBytes(3).toString('hex').toUpperCase()}`;
const pool = createDatabase();
try {
	const connection = await pool.getConnection();
	try {
		await connection.beginTransaction();
		await connection.execute(
			`INSERT INTO users (phone, nickname, password_hash) VALUES (?, ?, ?)
			ON DUPLICATE KEY UPDATE password_hash = ?, password_failed_attempts = 0, password_locked_until = NULL`,
			[phone, nickname, digest, digest],
		);
		await connection.execute(
			'DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE phone = ?)',
			[phone],
		);
		await connection.commit();
	} catch (error) {
		await connection.rollback();
		throw error;
	} finally {
		connection.release();
	}
} finally {
	await pool.end();
}
console.log(`本次生成的登录密码（仅在这里显示）：${password}`);
