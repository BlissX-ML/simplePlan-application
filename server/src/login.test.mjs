import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createLogin } from './login.mjs';
import { hashPassword, verifyPassword } from './password.mjs';
import { validNewPassword } from './password-policy.mjs';

test('new passwords require 8 to 20 characters and at least two categories', () => {
	for (const password of [
		'Abcdefgh',
		'abcdefg1',
		'1234567!',
		'ABCDEF1?',
		'A'.repeat(19) + '1',
	]) {
		assert.equal(validNewPassword(password), true, password);
	}
	for (const password of [
		'Abcdef1',
		'abcdefgh',
		'12345678',
		'Ab' + '1'.repeat(19),
	]) {
		assert.equal(validNewPassword(password), false, password);
	}
});

test('self-registration saves a hashed password and cannot overwrite an existing phone', async () => {
	const phone = '18100000000';
	let stored;
	const pool = {
		async execute(sql, values) {
			assert.match(sql, /^INSERT INTO users/);
			if (stored)
				throw Object.assign(new Error('duplicate'), { code: 'ER_DUP_ENTRY' });
			stored = values;
		},
	};
	const login = createLogin({ pool });
	assert.equal(
		(await login.register(phone, 'onlylowercase')).result,
		'invalid',
	);
	assert.equal((await login.register(phone, 'Abcdefg1')).result, 'registered');
	assert.equal(stored[0], phone);
	assert.match(stored[1], /^计划用户/);
	assert.equal(await verifyPassword('Abcdefg1', stored[2]), true);
	assert.equal(
		(await login.register(phone, 'Another1')).result,
		'alreadyRegistered',
	);
	assert.equal(await verifyPassword('Another1', stored[2]), false);
});

test('password login creates a persistent session and password changes retain that session', async () => {
	const password = 'original-test-password';
	const newPassword = 'Replacement2026!';
	const user = {
		id: 7,
		phone: '18100000000',
		password_failed_attempts: 0,
		password_hash: await hashPassword(password),
	};
	let token;
	let expiresAt;
	let revoked = 0;
	async function execute(sql, values) {
		if (sql.includes('FROM users WHERE')) return [[user]];
		if (sql.startsWith('SELECT 1 AS ok FROM sessions'))
			return [[values[1] === token?.toString('hex') ? { ok: 1 } : undefined]];
		if (sql.startsWith('UPDATE users SET password_failed_attempts = ?,'))
			user.password_failed_attempts = values[0];
		if (sql.startsWith('DELETE FROM sessions')) revoked += 1;
		if (sql.startsWith('INSERT INTO sessions')) {
			if (revoked === 1) assert.match(sql, /NULL\)/);
			else assert.match(sql, /INTERVAL 7 DAY/);
			token = values[0];
			expiresAt = null;
		}
		if (sql.startsWith('UPDATE users SET password_hash'))
			user.password_hash = values[0];
		return [];
	}
	const pool = {
		async getConnection() {
			return {
				execute,
				async beginTransaction() {},
				async commit() {},
				async rollback() {},
				release() {},
			};
		},
	};
	const login = createLogin({ pool });
	assert.notEqual(user.password_hash, password);
	assert.equal((await login.signIn(user.phone, 'incorrect')).result, 'invalid');
	assert.equal(user.password_failed_attempts, 1);
	const session = await login.signIn(user.phone, password);
	assert.equal(session.result, 'verified');
	assert.equal(expiresAt, null);
	const tokenHash = createHash('sha256')
		.update(session.accessToken)
		.digest('hex');
	assert.equal(token.toString('hex'), tokenHash);
	assert.equal(
		(await login.changePassword(user.id, 'stale-token', password, newPassword))
			.result,
		'unauthorized',
	);
	assert.equal(
		(await login.changePassword(user.id, tokenHash, password, newPassword))
			.result,
		'changed',
	);
	assert.equal(revoked, 1);
	assert.equal(
		(await login.signIn(user.phone, newPassword, true)).result,
		'verified',
	);
	assert.equal(await verifyPassword(password, user.password_hash), false);
	assert.equal(await verifyPassword(newPassword, user.password_hash), true);
});
