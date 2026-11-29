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
		name.startsWith('@/') ? load(`src/${name.slice(2)}.ts`) : require(name);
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
	const tasksCategoryDetail = {};
	for (const category of listType) tasksCategoryDetail[category.value] = [];
	usePlanStore.setState({
		tasksCategoryDetail,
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
