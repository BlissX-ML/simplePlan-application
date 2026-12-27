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

test('profile PATCH handles symbols, dates and multipart fields, then GET returns saved details', async (context) => {
	let user = { id: '42', phone: '18100000000', nickname: 'old', email: null };
	const app = createApp({
		accounts: {
			async getBySession() {
				return user;
			},
			async save(id, phone, fields, avatar) {
				user = { ...user, ...fields, avatar_key: avatar?.key };
				return { user };
			},
		},
		avatars: {
			async put() {
				return { key: 'new' };
			},
			async readUrl() {
				return 'signed';
			},
		},
	});
	const server = app.listen(0, '127.0.0.1');
	context.after(() => server.close());
	await once(server, 'listening');
	const url = 'http://127.0.0.1:' + server.address().port + '/v1/me';
	const headers = { Authorization: 'Bearer test' };
	const fields = {
		phone: user.phone,
		nickname: '想不出来名字的小刘✨',
		email: '',
		bio: '🧡🌱',
		gender: '保密',
		birthday: '2000-02-29',
		region: '浙江',
		tags: '阅读 摄影',
	};
	const patch = (data) =>
		fetch(url, {
			method: 'PATCH',
			headers: { ...headers, 'Content-Type': 'application/json' },
			body: JSON.stringify(data),
		});
	assert.equal(
		(await patch({ ...fields, birthday: '2001-02-29' })).status,
		400,
	);
	assert.equal(
		(await patch({ ...fields, birthday: '2099-01-01' })).status,
		400,
	);
	assert.equal((await patch({ ...fields, phone: '18100000001' })).status, 409);
	assert.equal((await patch(fields)).status, 200);
	assert.equal(user.nickname, fields.nickname);
	const form = new FormData();
	for (const [key, value] of Object.entries(fields)) form.set(key, value);
	form.set(
		'avatar',
		new Blob([Buffer.from('ffd8ff', 'hex'), Buffer.alloc(65536)], {
			type: 'image/jpeg',
		}),
		'crop.jpg',
	);
	const saved = await fetch(url, { method: 'PATCH', headers, body: form });
	assert.equal(saved.status, 200);
	assert.deepEqual(await (await fetch(url, { headers })).json(), {
		...fields,
		email: null,
		avatarUri: 'signed',
	});
	const legacy = await patch({ nickname: '✦', phone: user.phone, email: '' });
	assert.equal((await legacy.json()).bio, fields.bio);
});
