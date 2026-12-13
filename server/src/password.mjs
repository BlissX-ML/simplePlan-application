import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(value) {
	const salt = randomBytes(16);
	const digest = await derive(value, salt, 32, options);
	return `scrypt$32768$8$3$${salt.toString('hex')}$${digest.toString('hex')}`;
}

export async function verifyPassword(value, stored) {
	const match = /^scrypt\$32768\$8\$3\$([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(
		stored ?? '',
	);
	const salt = match ? Buffer.from(match[1], 'hex') : Buffer.alloc(16);
	const digest = await derive(value, salt, 32, options);
	return !!match && timingSafeEqual(digest, Buffer.from(match[2], 'hex'));
}
