import { once } from 'node:events';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from './app.mjs';

test('an authenticated avatar update saves the OSS address and returns a signed read URL', async (context) => {
	const oldKey = 'avatars/7/old.png';
	const user = {
		id: '7',
		phone: '18100000000',
		nickname: '计划用户',
		email: null,
		avatar_key: oldKey,
	};
	const calls = [];
	const app = createApp({
		accounts: {
			async getBySession() {
				return user;
			},
			async save(id, phone, fields, avatar) {
				calls.push(['save', id, avatar.url]);
				return {
					previousKey: oldKey,
					user: { ...fields, phone, avatar_key: avatar.key },
				};
			},
		},
		avatars: {
			async put(id, _bytes, kind) {
				calls.push(['upload', id, kind.mime]);
				return {
					key: 'avatars/7/new.png',
					url: 'https://bucket.example/avatars/7/new.png',
				};
			},
			async remove(key) {
				calls.push(['remove', key]);
			},
			async readUrl(key) {
				return `https://bucket.example/${key}?signature=temporary`;
			},
		},
	});
	const server = app.listen(0, '127.0.0.1');
	context.after(() => server.close());
	await once(server, 'listening');
	const url = `http://127.0.0.1:${server.address().port}/v1/me`;
	const form = new FormData();
	form.set('nickname', '新昵称');
	form.set('phone', user.phone);
	form.set('email', '');
	form.set(
		'avatar',
		new Blob([Buffer.from('89504e470d0a1a0a', 'hex')], { type: 'image/png' }),
		'avatar.png',
	);
	const response = await fetch(url, {
		method: 'PATCH',
		headers: { Authorization: 'Bearer session-token' },
		body: form,
	});
	assert.equal(response.status, 200);
	assert.equal(
		(await response.json()).avatarUri,
		'https://bucket.example/avatars/7/new.png?signature=temporary',
	);
	assert.deepEqual(calls, [
		['upload', '7', 'image/png'],
		['save', '7', 'https://bucket.example/avatars/7/new.png'],
		['remove', oldKey],
	]);
	const unauthenticated = await fetch(url);
	assert.equal(unauthenticated.status, 401);
});
