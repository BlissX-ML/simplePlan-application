import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUpdate, validPreferences } from './plans.mjs';
import { createAvatars } from './avatars.mjs';

test('validate goal updates and preferences', () => {
	const input = {
		category: 'life',
		title: '旅行',
		completed: false,
		tags: [{ label: '计划', details: '', targetDate: '2027-01-01' }],
	};
	assert.deepEqual(
		JSON.parse(JSON.stringify(parseUpdate(input).details.tags)),
		input.tags,
	);
	assert.equal(parseUpdate({ ...input, status: 'completed' }), null);
	assert.equal(parseUpdate({ ...input, startedOn: '2027-02-30' }), null);
	assert.equal(validPreferences({ order: { daily: [1, 1] } }), false);
	assert.equal(
		validPreferences({ order: { daily: [2, 1] }, names: { life: '目标' } }),
		true,
	);
});
test('private uploads use the Plan prefix, share STS and leave unrelated keys alone', async () => {
	let issued = 0,
		deleted = [];
	class Mock {
		static STS = class {
			async assumeRole() {
				issued++;
				return {
					credentials: {
						SecurityToken: 'temporary',
						Expiration: new Date(Date.now() + 3600000).toISOString(),
					},
				};
			}
		};
		constructor(options) {
			assert.equal(options.stsToken, 'temporary');
		}
		async put(key, bytes, options) {
			assert.equal(options.headers['x-oss-object-acl'], 'private');
			return { url: key };
		}
		async delete(key) {
			deleted.push(key);
		}
		async get(key) {
			return { content: Buffer.from(key) };
		}
		async signatureUrlV4(method, seconds, opts, key) {
			assert.ok(seconds > 0 && seconds < 3600);
			return key;
		}
	}
	const api = createAvatars(
		{ OSS_REGION: 'region', OSS_BUCKET: 'bucket', OSS_STS_ROLE_ARN: 'role' },
		Mock,
	);
	const { key } = await api.put(3, Buffer.from('test'), {
		name: 'png',
		mime: 'image/png',
	});
	assert.ok(key.startsWith('plan/avatars/3/'));
	assert.equal(await api.readUrl(key), key);
	assert.equal((await api.read(3, key)).toString(), key);
	assert.equal(await api.read(4, key), undefined);
	assert.equal(await api.read(3, 'plan/avatars/3/../4/photo.jpg'), undefined);
	assert.equal(
		await api.read(3, 'plan-preview/avatars/3/photo.jpg'),
		undefined,
	);
	await api.remove('other/image.png');
	await api.remove(key);
	assert.deepEqual(deleted, [key]);
	assert.equal(issued, 1);
});

test('preview cannot sign or delete production avatars', async () => {
	const preview = createAvatars({
		OSS_BUCKET: 'example',
		OSS_AVATAR_PREFIX: 'plan-preview/avatars/',
	});
	assert.equal(await preview.readUrl('plan/avatars/3/old.png'), undefined);
	await preview.remove('plan/avatars/3/old.png');
});
