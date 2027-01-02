import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { createApp } from './app.mjs';
import { parseNewPlan, parseUpdate, createPlans } from './plans.mjs';

const goal = { target: 10.5, unit: '公里', current: 0 };
test('tracked plans start at zero and require a positive target and unit', () => {
	const parse = (progress) =>
		parseNewPlan({ category: 'life', title: '跑步', progress });
	assert.deepEqual(parse(goal).progress, goal);
	for (const patch of [
		{ current: 1 },
		{ target: 0 },
		{ target: 1.234 },
		{ unit: ' ' },
	])
		assert.equal(parse({ ...goal, ...patch }), null);
});

test('progress and proof are saved together, scoped to the owner and revision', async (t) => {
	let progress = goal,
		proof;
	const plans = createPlans({
		pool: {
			async execute(sql, args) {
				if (sql.startsWith('SELECT')) {
					return [args[0] === 7 && args[1] === 3 ? [{ progress, proof }] : []];
				}
				assert.deepEqual(args.slice(3, 6), [7, 3, JSON.stringify(progress)]);
				progress = JSON.parse(args[0]);
				proof = args[2];
				return [{ affectedRows: 1 }];
			},
		},
	});
	const app = createApp({
		plans,
		accounts: {
			getBySession: async (token) => ({
				id:
					token === createHash('sha256').update('session-token').digest('hex')
						? 7
						: 8,
			}),
		},
	});
	const server = app.listen(0, '127.0.0.1');
	t.after(() => server.close());
	await once(server, 'listening');
	const url = 'http://127.0.0.1:' + server.address().port + '/v1/plans/3/';
	const headers = { Authorization: 'Bearer session-token' };
	function save(current, revision, photo = true) {
		const form = new FormData();
		form.set('current', String(current));
		form.set('revision', String(revision));
		if (photo)
			form.set(
				'proof',
				new Blob([Buffer.from('89504e470d0a1a0a', 'hex')]),
				'photo.png',
			);
		return fetch(url + 'progress', { method: 'POST', headers, body: form });
	}
	assert.equal((await save(2, 0, false)).status, 400);
	assert.equal((await save(11, 0)).status, 409);
	assert.equal((await (await save(2, 0)).json()).status, 'inProgress');
	assert.equal((await save(4, 0)).status, 409);
	const done = await (await save(10.5, 1)).json();
	assert.equal(done.completed, true);
	assert.ok(done.completedOn);
	assert.equal((await fetch(url + 'proof', { headers })).status, 200);
	assert.equal(
		(
			await fetch(url + 'proof', {
				headers: { Authorization: 'Bearer other-token' },
			})
		).status,
		404,
	);
	assert.equal((await (await save(9, 2)).json()).completed, false);
});

test('edits preserve proof-backed amounts and can pause and resume', async () => {
	let progress = null;
	const plans = createPlans({
		pool: {
			async execute(sql, args) {
				if (sql.startsWith('SELECT')) return [[{ progress }]];
				assert.equal(args[11], progress ? JSON.stringify(progress) : null);
				progress = JSON.parse(args[7]);
				return [{ affectedRows: 1 }];
			},
		},
	});
	const edit = (p) =>
		plans.update(
			7,
			3,
			parseUpdate({
				category: 'life',
				title: '跑步',
				completed: false,
				progress: p,
			}),
		);
	assert.equal(await edit(goal), true);
	progress = { ...progress, current: 3, revision: 1 };
	assert.equal(await edit({ ...progress, current: 10.5 }), false);
	assert.equal(await edit({ ...progress, unit: '英里' }), false);
	assert.equal(await edit({ ...progress, paused: true }), true);
	assert.equal(
		await plans.recordProgress(7, 3, 5, 1, Buffer.from('image')),
		null,
	);
	assert.equal(await edit({ ...progress, paused: false, target: 20 }), true);
	assert.equal(progress.current, 3);
	assert.equal(progress.target, 20);
});
