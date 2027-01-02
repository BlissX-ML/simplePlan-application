/* global __dirname */
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// 用现有 TypeScript 编译器加载纯逻辑，不额外安装测试框架。
const root = path.resolve(__dirname, '..');
const modules = new Map();
function load(file) {
	const target = path.resolve(root, file);
	if (modules.has(target)) return modules.get(target).exports;
	const module = { exports: {} };
	modules.set(target, module);
	const code = ts.transpileModule(fs.readFileSync(target, 'utf8'), {
		compilerOptions: {
			module: ts.ModuleKind.CommonJS,
			target: ts.ScriptTarget.ES2020,
			esModuleInterop: true,
		},
	}).outputText;
	const localRequire = (name) =>
		name === './api'
			? load('src/utils/api.ts')
			: name.startsWith('@/')
				? load(`src/${name.slice(2)}.ts`)
				: require(name);
	new Function('require', 'module', 'exports', code)(
		localRequire,
		module,
		module.exports,
	);
	return module.exports;
}

const { usePlanStore } = load('src/stores/plan.ts');
const { listType } = load('src/constants/plan.ts');
const { getCurrentDate } = load('src/utils/date.ts');
const {
	getDateKey,
	getDefaultPlanEnd,
	getTasksInPeriod,
	isTaskActiveOnDate,
	validatePlanInput,
} = load('src/utils/plan-date.ts');
const date = (value) => getCurrentDate(new Date(`${value}T12:00:00`));
const input = (changes = {}) => ({
	category: 'daily',
	customCategoryName: '',
	title: 'Read a book',
	startDate: '2030-11-20',
	endDate: '2030-11-20',
	...changes,
});

beforeEach(() => {
	usePlanStore.setState(usePlanStore.getInitialState(), true);
	usePlanStore.setState({
		planDate: date('2030-11-20'),
		selectedDate: date('2030-11-20'),
	});
});

test('calendar selection, plan date, and completion statistics share one store', () => {
	const store = usePlanStore.getState();
	store.addPlan(input());
	store.setSelectedDate(date('2030-11-19'));
	assert.equal(getDateKey(usePlanStore.getState().planDate), '2030-11-20');
	store.setPlanDate(usePlanStore.getState().selectedDate);
	assert.equal(getDateKey(usePlanStore.getState().planDate), '2030-11-19');
	assert.equal(
		getTasksInPeriod(
			usePlanStore.getState().tasksCategoryDetail.daily,
			date('2030-11-19'),
			'day',
		).length,
		0,
	);
	const task = usePlanStore.getState().tasksCategoryDetail.daily[0];
	store.toggleTaskCompletion('daily', task.id);
	const tasks = getTasksInPeriod(
		usePlanStore.getState().tasksCategoryDetail.daily,
		date('2030-11-20'),
		'day',
	);
	assert.equal(tasks.filter((item) => item.completed).length, 1);
});

test('editing a daily plan moves it to the new date and preserves completion', () => {
	const store = usePlanStore.getState();
	store.addPlan(input({ notes: 'Keep this note' }));
	const task = usePlanStore.getState().tasksCategoryDetail.daily[0];
	store.toggleTaskCompletion('daily', task.id);
	assert.ok(store.updateChecklistPlan('daily', task.id, ' ', '2030-12-01'));
	assert.ok(
		store.updateChecklistPlan('daily', task.id, 'Updated', '2030-02-30'),
	);
	assert.equal(
		store.updateChecklistPlan('daily', task.id, ' Updated ', '2030-12-01'),
		null,
	);
	const updated = usePlanStore.getState().tasksCategoryDetail.daily[0];
	assert.equal(updated.id, task.id);
	assert.equal(updated.title, 'Updated');
	assert.equal(updated.notes, 'Keep this note');
	assert.equal(updated.completed, true);
	assert.equal(isTaskActiveOnDate(updated, '2030-11-20'), false);
	assert.equal(isTaskActiveOnDate(updated, '2030-12-01'), true);
});

test('renaming a plan category keeps its tasks and rejects blank names', () => {
	const store = usePlanStore.getState();
	store.addPlan(input({ category: 'monthly', title: 'Read a book' }));
	store.setPlanName('monthly', '  Reading  ');
	store.setPlanName('monthly', '  ');
	const state = usePlanStore.getState();
	assert.equal(state.planNames.monthly, 'Reading');
	assert.equal(state.tasksCategoryDetail.monthly[0].title, 'Read a book');
});

test('editing a monthly title preserves its original date range', () => {
	const store = usePlanStore.getState();
	store.addPlan(
		input({
			category: 'monthly',
			startDate: '2030-11-20',
			endDate: '2030-12-19',
		}),
	);
	const [task] = usePlanStore.getState().tasksCategoryDetail.monthly;
	assert.equal(
		store.updateChecklistPlan('monthly', task.id, 'New title'),
		null,
	);
	const [updated] = usePlanStore.getState().tasksCategoryDetail.monthly;
	assert.equal(updated.title, 'New title');
	assert.equal(updated.startDate, task.startDate);
	assert.equal(updated.endDate, task.endDate);
	assert.equal(
		store.updateChecklistPlan('monthly', task.id, 'New title', '2032-02-01'),
		null,
	);
	const [moved] = usePlanStore.getState().tasksCategoryDetail.monthly;
	assert.equal(moved.startDate, '2032-02-01');
	assert.equal(moved.endDate, '2032-02-29');
});

test('editing annual dates updates completion and rejects reversed dates', () => {
	const store = usePlanStore.getState();
	store.addPlan(input({ category: 'yearly' }));
	const [task] = usePlanStore.getState().tasksCategoryDetail.yearly;
	const details = {
		title: task.title,
		status: 'completed',
		startedOn: '2030-11-20',
	};
	assert.ok(
		store.updateGoalDetails('yearly', task.id, {
			...details,
			completedOn: '2030-11-19',
		}),
	);
	assert.equal(
		store.updateGoalDetails('yearly', task.id, {
			...details,
			completedOn: '2030-11-21',
		}),
		null,
	);
	const [updated] = usePlanStore.getState().tasksCategoryDetail.yearly;
	assert.equal(updated.completed, true);
	assert.equal(updated.completedOn, '2030-11-21');
});

test('saving a goal tag updates its details and leaves the other tags intact', () => {
	const store = usePlanStore.getState();
	store.addPlan(
		input({
			category: 'life',
			tags: [
				{ label: 'Excel', details: '' },
				{ label: 'SQL', details: '' },
			],
		}),
	);
	const [task] = usePlanStore.getState().tasksCategoryDetail.life;
	store.updateGoalTag(task.id, 0, {
		label: ' Spreadsheet ',
		details: ' Read notes ',
		status: 'inProgress',
		startedOn: '2030-11-20',
	});
	const [updated] = usePlanStore.getState().tasksCategoryDetail.life;
	assert.deepEqual(updated.tags, [
		{
			label: 'Spreadsheet',
			details: 'Read notes',
			status: 'inProgress',
			startedOn: '2030-11-20',
		},
		{ label: 'SQL', details: '' },
	]);
});

test('inclusive weekly and monthly boundaries', () => {
	for (const [category, lastValid, firstInvalid] of [
		['weekly', '2030-01-07', '2030-01-08'],
		['monthly', '2030-01-30', '2030-01-31'],
	]) {
		assert.equal(
			validatePlanInput(
				input({ category, startDate: '2030-01-01', endDate: lastValid }),
			),
			null,
		);
		assert.ok(
			validatePlanInput(
				input({ category, startDate: '2030-01-01', endDate: firstInvalid }),
			),
		);
	}
});

test('repeated sorts keep every task when the sort popup submits unfinished IDs only', () => {
	const store = usePlanStore.getState();
	for (const title of ['A', 'B', 'C']) store.addPlan(input({ title }));
	const [a, b, c] = usePlanStore.getState().tasksCategoryDetail.daily;
	store.toggleTaskCompletion('daily', b.id);
	store.saveTaskOrder('daily', [String(c.id), String(a.id)]);
	assert.deepEqual(
		usePlanStore.getState().tasksCategoryDetail.daily.map((task) => task.id),
		[c.id, a.id, b.id],
	);
	store.saveTaskOrder('daily', [String(a.id), String(c.id)]);
	assert.deepEqual(
		usePlanStore.getState().tasksCategoryDetail.daily.map((task) => task.id),
		[a.id, c.id, b.id],
	);
});

test('quarter and year use calendar months, including leap years', () => {
	assert.equal(
		validatePlanInput(
			input({
				category: 'quarterly',
				startDate: '2028-01-01',
				endDate: '2028-03-31',
			}),
		),
		null,
	);
	assert.ok(
		validatePlanInput(
			input({
				category: 'quarterly',
				startDate: '2028-01-01',
				endDate: '2028-04-01',
			}),
		),
	);
	assert.equal(
		validatePlanInput(
			input({
				category: 'yearly',
				startDate: '2028-01-01',
				endDate: '2028-12-31',
			}),
		),
		null,
	);
	assert.ok(
		validatePlanInput(
			input({
				category: 'yearly',
				startDate: '2028-01-01',
				endDate: '2029-01-01',
			}),
		),
	);
	assert.equal(getDefaultPlanEnd('quarterly', '2028-01-31'), '2028-04-29');
});

test('invalid, reversed, missing, multi-day daily dates and empty names are rejected', () => {
	for (const changes of [
		{ title: ' ' },
		{ startDate: null },
		{ endDate: null },
		{ startDate: '2030-02-30' },
		{ endDate: '2030-11-19' },
		{ endDate: '2030-11-21' },
		{ category: 'custom', customCategoryName: ' ' },
	])
		assert.ok(usePlanStore.getState().addPlan(input(changes)));
	assert.equal(usePlanStore.getState().tasksCategoryDetail.daily.length, 0);
});

test('custom names are saved, lifetime plans have no date bounds, and IDs are unique', () => {
	const store = usePlanStore.getState();
	assert.equal(
		store.addPlan(
			input({
				category: 'custom',
				customCategoryName: ' Travel ',
				title: ' Book flights ',
			}),
		),
		null,
	);
	assert.equal(
		store.addPlan(input({ category: 'life', startDate: null, endDate: null })),
		null,
	);
	const custom = usePlanStore.getState().tasksCategoryDetail.custom[0];
	const life = usePlanStore.getState().tasksCategoryDetail.life[0];
	assert.equal(custom.customCategoryName, 'Travel');
	assert.equal(custom.title, 'Book flights');
	assert.notEqual(custom.id, life.id);
	assert.equal(life.startDate, null);
	assert.equal(life.endDate, null);
	assert.ok(
		isTaskActiveOnDate(life, '1900-01-01') &&
			isTaskActiveOnDate(life, '2100-12-31'),
	);
});

test('future plans switch the displayed plan date and stay hidden before activation', () => {
	usePlanStore
		.getState()
		.addPlan(input({ startDate: '2031-01-01', endDate: '2031-01-01' }));
	const state = usePlanStore.getState();
	assert.equal(getDateKey(state.planDate), '2031-01-01');
	assert.equal(
		isTaskActiveOnDate(state.tasksCategoryDetail.daily[0], '2030-11-20'),
		false,
	);
	assert.equal(
		isTaskActiveOnDate(state.tasksCategoryDetail.daily[0], '2031-01-01'),
		true,
	);
});

test('month and year summaries filter their own category by selected period', () => {
	const store = usePlanStore.getState();
	store.addPlan(
		input({
			category: 'monthly',
			startDate: '2030-11-20',
			endDate: '2030-12-19',
		}),
	);
	store.addPlan(
		input({
			category: 'yearly',
			startDate: '2030-11-20',
			endDate: '2031-11-19',
		}),
	);
	const tasks = usePlanStore.getState().tasksCategoryDetail;
	assert.equal(
		getTasksInPeriod(tasks.monthly, date('2030-11-01'), 'month').length,
		1,
	);
	assert.equal(
		getTasksInPeriod(tasks.monthly, date('2030-12-31'), 'month').length,
		1,
	);
	assert.equal(
		getTasksInPeriod(tasks.monthly, date('2031-01-01'), 'month').length,
		0,
	);
	assert.equal(
		getTasksInPeriod(tasks.yearly, date('2029-01-01'), 'year').length,
		0,
	);
	assert.equal(
		getTasksInPeriod(tasks.yearly, date('2031-12-31'), 'year').length,
		1,
	);
});

test('calendar-month plans include day 31 and can be sorted with older plans in that month', () => {
	const store = usePlanStore.getState();
	assert.equal(
		store.addPlan(
			input({
				category: 'monthly',
				title: 'Full month',
				period: 'month',
				startDate: '2030-12-01',
				endDate: '2030-12-31',
			}),
		),
		null,
	);
	store.addPlan(
		input({
			category: 'monthly',
			title: 'Older plan',
			startDate: '2030-12-30',
			endDate: '2030-12-31',
		}),
	);
	store.setPlanDate(date('2030-12-01'));
	const [fullMonth, olderPlan] =
		usePlanStore.getState().tasksCategoryDetail.monthly;
	assert.ok(isTaskActiveOnDate(fullMonth, '2030-12-31'));
	store.saveTaskOrder('monthly', [String(olderPlan.id), String(fullMonth.id)]);
	assert.deepEqual(
		usePlanStore
			.getState()
			.tasksCategoryDetail.monthly.map((task) => task.title),
		['Older plan', 'Full month'],
	);
});

test('milestones keep their first start date and record the latest completion', (context) => {
	context.mock.timers.enable({
		apis: ['Date'],
		now: new Date('2030-11-20T12:00:00+08:00'),
	});
	const store = usePlanStore.getState();
	for (const title of ['First', 'Second']) {
		store.addPlan(input({ category: 'yearly', title, notes: '  Next step  ' }));
	}
	const [first, second] = usePlanStore.getState().tasksCategoryDetail.yearly;
	store.setTaskStatus('yearly', first.id, 'inProgress');
	context.mock.timers.setTime(Date.parse('2030-11-22T12:00:00+08:00'));
	store.setTaskStatus('yearly', first.id, 'completed');
	const completed = usePlanStore.getState().tasksCategoryDetail.yearly;
	assert.deepEqual(
		completed.map((task) => task.id),
		[first.id, second.id],
	);
	assert.equal(completed[0].completed, true);
	assert.equal(completed[0].notes, 'Next step');
	assert.equal(completed[0].startedOn, '2030-11-20');
	assert.equal(completed[0].completedOn, '2030-11-22');
	context.mock.timers.setTime(Date.parse('2030-11-23T12:00:00+08:00'));
	store.setTaskStatus('yearly', first.id, 'completed');
	assert.equal(
		usePlanStore.getState().tasksCategoryDetail.yearly[0].completedOn,
		'2030-11-22',
	);
	store.setTaskStatus('yearly', first.id, 'inProgress');
	const reopened = usePlanStore.getState().tasksCategoryDetail.yearly[0];
	assert.equal(reopened.status, 'inProgress');
	assert.equal(reopened.completed, false);
	assert.equal(reopened.startedOn, '2030-11-20');
	store.setTaskStatus('yearly', first.id, 'completed');
	assert.equal(
		usePlanStore.getState().tasksCategoryDetail.yearly[0].completedOn,
		'2030-11-23',
	);
});

test('sorting preserves other dates and completed order; category sorting preserves hidden categories', () => {
	const store = usePlanStore.getState();
	for (const title of ['A', 'B', 'C']) store.addPlan(input({ title }));
	store.addPlan(
		input({ title: 'Future', startDate: '2031-01-01', endDate: '2031-01-01' }),
	);
	store.addPlan(input({ category: 'weekly', title: 'Weekly' }));
	store.setPlanDate(date('2030-11-20'));
	const [a, b, c, future] = usePlanStore.getState().tasksCategoryDetail.daily;
	store.toggleTaskCompletion('daily', c.id);
	store.saveTaskOrder('daily', [String(b.id), String(a.id), String(c.id)]);
	const tasks = usePlanStore.getState().tasksCategoryDetail.daily;
	assert.deepEqual(
		tasks
			.filter((task) => isTaskActiveOnDate(task, '2030-11-20'))
			.map((task) => task.title),
		['B', 'A', 'C'],
	);
	assert.ok(tasks.some((task) => task.id === future.id));
	const snapshot = JSON.stringify(tasks);
	store.saveTaskOrder('daily', [String(a.id), String(a.id)]);
	assert.equal(
		JSON.stringify(usePlanStore.getState().tasksCategoryDetail.daily),
		snapshot,
	);
	store.saveCategoryOrder(['weekly', 'daily']);
	assert.deepEqual(usePlanStore.getState().tasksCategory.slice(0, 2), [
		'weekly',
		'daily',
	]);
	assert.equal(usePlanStore.getState().tasksCategory.length, listType.length);
});

test('server refresh replaces stale tasks, restores sorting and removes deleted entries', () => {
	const store = usePlanStore.getState();
	store.addPlan(input(), 9);
	store.mergeSavedPlans(
		[1, 2, 3].map((id) => ({ ...input(), id, completed: id === 1 })),
		{ order: { daily: [1, 3, 2] }, names: { daily: '今天' } },
	);
	assert.deepEqual(
		usePlanStore.getState().tasksCategoryDetail.daily.map((t) => t.id),
		[3, 2, 1],
	);
	assert.equal(usePlanStore.getState().planNames.daily, '今天');
	store.deletePlan(usePlanStore.getState().tasksCategoryDetail.daily[0]);
	assert.deepEqual(
		usePlanStore.getState().tasksCategoryDetail.daily.map((t) => t.id),
		[2, 1],
	);
	store.mergeSavedPlans([]);
	assert.equal(usePlanStore.getState().tasksCategoryDetail.daily.length, 0);
});
test('all four tabs can be rearranged without tasks', () => {
	const ids = ['life', 'yearly', 'daily', 'monthly'];
	usePlanStore.getState().saveCategoryOrder(ids);
	assert.deepEqual(usePlanStore.getState().tasksCategory.slice(0, 4), ids);
});

test('server changes distinguish new plans, edits, ordering and deletion', () => {
	const { planChanges } = load('src/utils/plans-api.ts');
	const store = usePlanStore.getState();
	store.addPlan(input(), 1);
	store.addPlan(input(), 2);
	const initial = usePlanStore.getState();
	assert.deepEqual(planChanges(initial, store), []);
	store.toggleTaskCompletion('daily', 1);
	const checked = usePlanStore.getState();
	const changes = planChanges(checked, initial);
	assert.equal(changes[0].payload.completed, true);
	assert.deepEqual(changes[1].payload.order.daily, [2, 1]);
	store.deletePlan(checked.tasksCategoryDetail.daily[0]);
	assert.deepEqual(planChanges(usePlanStore.getState(), checked), [
		{ path: '2', payload: undefined },
	]);
});

test('refresh keeps the original annual timeline order', () => {
	const store = usePlanStore.getState();
	store.mergeSavedPlans(
		[1, 2].map((id) => ({
			...input(),
			category: 'yearly',
			id,
			completed: id === 1,
		})),
	);
	assert.deepEqual(
		usePlanStore.getState().tasksCategoryDetail.yearly.map((task) => task.id),
		[1, 2],
	);
});
test('a rejected change is distinguishable from a temporary server failure', async () => {
	const api = load('src/utils/api.ts');
	const { sendChange, RejectedChange } = load('src/utils/plans-api.ts');
	const original = api.requestApi;
	try {
		for (const status of [400, 401, 404, 413, 500]) {
			api.requestApi = async () => ({
				ok: false,
				status,
				json: async () => ({}),
			});
			await assert.rejects(
				sendChange('test', { path: '1' }),
				(error) => error instanceof RejectedChange === (status !== 500),
			);
		}
	} finally {
		api.requestApi = original;
	}
});

test('checklist edits can enable, pause and restore tracking without bypassing proof', () => {
	const store = usePlanStore.getState();
	store.addPlan(input(), 101);
	const task = () => usePlanStore.getState().tasksCategoryDetail.daily[0];
	const edit = (paused) =>
		store.updateChecklistPlan('daily', 101, '阅读', '2030-11-20', {
			target: 30,
			current: 0,
			unit: '页',
			paused,
		});
	const before = usePlanStore.getState();
	assert.equal(edit(false), null);
	const { planChanges } = load('src/utils/plans-api.ts');
	assert.equal(
		planChanges(usePlanStore.getState(), before)[0].payload.progress.target,
		30,
	);
	store.toggleTaskCompletion('daily', 101);
	assert.equal(task().completed, false);
	assert.equal(edit(true), null);
	store.toggleTaskCompletion('daily', 101);
	assert.equal(task().completed, true);
	assert.equal(edit(false), null);
	assert.equal(task().completed, false);
});

test('2027 holiday calendar marks exactly the supplied days, including cross-month workdays', () => {
	const { getHoliday } = load('src/constants/holidays.ts');
	const expected = new Map();
	for (const [name, month, start, end] of [
		['元旦', 1, 1, 3],
		['春节', 2, 5, 13],
		['清明节', 4, 3, 5],
		['劳动节', 5, 1, 5],
		['端午节', 6, 9, 9],
		['中秋节', 9, 15, 15],
		['国庆节', 10, 1, 7],
	]) {
		for (let d = start; d <= end; d++)
			expected.set(month * 100 + d, { mark: '休', label: name + '放假' });
	}
	for (const [code, name] of [
		[131, '春节'],
		[214, '春节'],
		[508, '劳动节'],
		[926, '国庆节'],
		[1009, '国庆节'],
	])
		expected.set(code, { mark: '班', label: name + '补班' });
	for (let i = 1; i <= 365; i++) {
		const d = new Date(2027, 0, i);
		const key = getDateKey(getCurrentDate(d));
		assert.deepEqual(
			getHoliday(key),
			expected.get((d.getMonth() + 1) * 100 + d.getDate()),
			key,
		);
	}
	assert.equal(getHoliday('2028-01-01'), undefined);
	assert.equal(getHoliday('2026-10-01'), undefined);
});
