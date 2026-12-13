import { createPool } from 'mysql2/promise';

export function required(key) {
	const value = process.env[key];
	if (!value) throw new Error(`Missing environment variable: ${key}`);
	return value;
}

export function createDatabase() {
	const host = process.env.MYSQL_HOST ?? '127.0.0.1';
	return createPool({
		host,
		// MySQL 8 may request its RSA key on the first password login over loopback.
		allowPublicKeyRetrieval: host === '127.0.0.1' || host === '::1',
		port: Number(process.env.MYSQL_PORT ?? 3306),
		database: required('MYSQL_DATABASE'),
		user: required('MYSQL_USER'),
		password: required('MYSQL_PASSWORD'),
		timezone: 'Z',
		supportBigNumbers: true,
		bigNumberStrings: true,
	});
}
