import { readFileSync } from 'node:fs';
import { createDatabase, required } from './database.mjs';
import { createPlans } from './plans.mjs';
import { createAvatars } from './avatars.mjs';

const action = process.argv[2];
if (!['check', 'migrate', 'start'].includes(action))
	throw Error('Invalid action');
if (
	required('MYSQL_DATABASE') !== 'plan_preview' ||
	required('PORT') !== '3101' ||
	required('OSS_AVATAR_PREFIX') !== 'plan-preview/avatars/'
)
	throw Error(
		'Preview only: MYSQL_DATABASE=plan_preview PORT=3101 OSS_AVATAR_PREFIX=plan-preview/avatars/',
	);
for (const key of [
	'OSS_BUCKET',
	'OSS_REGION',
	'OSS_RAM_ACCESSKEY_ID',
	'OSS_RAM_ACCESSKEY_SECRET',
	'OSS_STS_ROLE_ARN',
])
	required(key);
const db = createDatabase();
async function execute() {
	const [[{ name }]] = await db.query('SELECT DATABASE() AS name');
	if (name !== 'plan_preview') throw Error('Unexpected database');
	const [columns] = await db.query(
		'SELECT TABLE_NAME AS t,COLUMN_NAME AS c,IS_NULLABLE AS nullable FROM information_schema.columns WHERE table_schema=DATABASE()',
	);
	const has = (t, c) => columns.some((row) => row.t === t && row.c === c);
	const pending = [];
	function sql(file, index = 0) {
		const statement = readFileSync(
			new URL('../migrations/' + file + '.sql', import.meta.url),
			'utf8',
		)
			.split(';')
			[index].trim();
		pending.push({ file, statement });
	}
	if (!has('users', 'id')) sql('001_accounts');
	if (!has('sessions', 'user_id')) sql('001_accounts', 1);
	if (!has('users', 'password_hash')) sql('003_password_login');
	if (
		!columns.some(
			(r) => r.t === 'sessions' && r.c === 'expires_at' && r.nullable === 'YES',
		)
	)
		sql('003_password_login', 1);
	if (!has('plans', 'id')) sql('004_plans');
	if (!has('plans', 'details')) sql('005_plan_sync');
	if (!has('plan_preferences', 'preferences')) sql('005_plan_sync', 1);
	if (!has('users', 'bio')) sql('006_profile');
	if (!has('plans', 'progress')) sql('008_plan_progress');
	if (!has('users', 'tags')) sql('007_profile_tags');
	if (pending.length) {
		console.log(
			'Pending migrations:',
			[...new Set(pending.map((row) => row.file))].join(', '),
		);
		if (action !== 'migrate') {
			process.exitCode = 2;
			return;
		}
		for (const { statement } of pending) await db.query(statement);
	}
	const plans = createPlans({ pool: db });
	await plans.list(0);
	await plans.preferences(0);
	await db.query(
		'SELECT u.tags,u.bio,u.gender,u.birthday,u.region,u.password_hash,u.password_failed_attempts,u.password_locked_until,u.avatar_key,u.avatar_url,s.token_hash FROM users u JOIN sessions s ON s.user_id=u.id LIMIT 0',
	);
	console.log('Preview schema OK');
	if (action !== 'migrate') {
		await createAvatars(process.env).readUrl('plan-preview/avatars/check.png');
		console.log('STS signing OK. Object writes not tested.');
	}
}
try {
	await execute();
} catch (error) {
	console.error('Preview check failed:', error.code ?? error.name);
	process.exitCode = 1;
} finally {
	await db.end();
}
