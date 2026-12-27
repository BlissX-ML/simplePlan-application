import OSS from 'ali-oss';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { randomUUID } from 'node:crypto';

export function avatarConfig() {
	let local = {};
	try {
		local = parseEnv(
			readFileSync(new URL('../.env.local', import.meta.url), 'utf8'),
		);
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
	}
	// Don't mix credentials or override MySQL settings from the local file.
	return process.env.OSS_BUCKET ? process.env : local;
}
export function createAvatars(env, SDK = OSS) {
	const bucket = env.OSS_BUCKET,
		region = env.OSS_REGION;
	const prefix = env.OSS_AVATAR_PREFIX || 'plan/avatars/';
	if (!/^[a-zA-Z0-9_-]+\/avatars\/$/.test(prefix))
		throw new Error('Invalid OSS_AVATAR_PREFIX');
	let cached, refresh;
	async function connect() {
		if (!bucket || !region)
			throw Object.assign(new Error('OSS not configured'), { status: 503 });
		const options = { bucket, region, authorizationV4: true, secure: true };
		if (!env.OSS_STS_ROLE_ARN) {
			return {
				client: new SDK({
					...options,
					accessKeyId: env.OSS_ACCESS_KEY_ID,
					accessKeySecret: env.OSS_ACCESS_KEY_SECRET,
				}),
				expires: Infinity,
			};
		}
		const sts = new SDK.STS({
			accessKeyId: env.OSS_RAM_ACCESSKEY_ID,
			accessKeySecret: env.OSS_RAM_ACCESSKEY_SECRET,
			timeout: '6s',
		});
		const { credentials } = await sts.assumeRole(
			env.OSS_STS_ROLE_ARN,
			null,
			3600,
			'plan-avatars',
		);
		return {
			client: new SDK({
				...options,
				accessKeyId: credentials.AccessKeyId,
				accessKeySecret: credentials.AccessKeySecret,
				stsToken: credentials.SecurityToken,
			}),
			expires: Date.parse(credentials.Expiration),
		};
	}
	async function connection() {
		if (cached && cached.expires > Date.now() + 300000) return cached;
		refresh ??= connect().finally(() => {
			refresh = null;
		});
		cached = await refresh;
		return cached;
	}
	return {
		async put(id, bytes, kind) {
			const { client } = await connection();
			const key = prefix + id + '/' + randomUUID() + '.' + kind.name;
			const result = await client.put(key, bytes, {
				mime: kind.mime,
				headers: { 'x-oss-object-acl': 'private' },
			});
			return { key, url: result.url };
		},
		async read(id, key) {
			const roots =
				prefix === 'plan/avatars/' ? [prefix, 'avatars/'] : [prefix];
			if (
				!roots.some((root) => {
					const folder = root + id + '/';
					return (
						key.startsWith(folder) &&
						/^[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/i.test(
							key.slice(folder.length),
						)
					);
				})
			)
				return undefined;
			const { client } = await connection();
			const result = await client.get(key, {
				headers: { Range: 'bytes=0-5242879' },
			});
			return result.content;
		},
		async readUrl(key) {
			if (
				!bucket ||
				(!key.startsWith(prefix) &&
					!(prefix === 'plan/avatars/' && key.startsWith('avatars/')))
			)
				return undefined;
			const { client, expires } = await connection();
			return client.signatureUrlV4(
				'GET',
				Math.min(3600, Math.floor((expires - Date.now()) / 1000) - 30),
				{},
				key,
			);
		},
		async remove(key) {
			if (!key.startsWith(prefix)) return;
			const { client } = await connection();
			await client.delete(key);
		},
	};
}
