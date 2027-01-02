import { planTabs } from '@/constants/plan';
import type { PlanInput, Task, PlanPreferences, PlanStore } from '@/type/plan';
import { requestApi } from './api';

function readTask(value: unknown): Task {
	const plan = value as Partial<Task> | null;
	if (
		!plan ||
		typeof plan.id !== 'number' ||
		!Number.isSafeInteger(plan.id) ||
		plan.id < 1 ||
		!planTabs.some(({ value }) => value === plan.category) ||
		typeof plan.title !== 'string' ||
		typeof plan.completed !== 'boolean'
	) {
		throw new Error('计划服务返回的资料不完整。');
	}
	return plan as Task;
}

async function requestPlans(
	accessToken: string,
	body?: string,
	tracked = false,
) {
	const response = await requestApi(
		body === undefined
			? '/v1/plans?sync=1'
			: tracked
				? '/v1/plans/tracked'
				: '/v1/plans',
		{
			method: body === undefined ? 'GET' : 'POST',
			headers: {
				Authorization: `Bearer ${accessToken}`,
				...(body !== undefined && { 'Content-Type': 'application/json' }),
			},
			body,
		},
		'计划',
	);
	const data = await response.json().catch(() => null);
	if (response.status === 401) throw new Error('登录已失效，请重新登录。');
	if (tracked && response.status === 404)
		throw new Error('服务器尚未启用进度条，请升级服务后重试。');
	if (response.status === 404) throw new Error('后端尚未启用计划接口。');
	if (!response.ok)
		throw new Error(
			typeof data?.message === 'string'
				? data.message
				: '计划请求失败，请重试。',
		);
	return data;
}

export async function fetchPlans(accessToken: string) {
	const data = await requestPlans(accessToken);
	if (!Array.isArray(data?.tasks))
		throw new Error('计划服务返回的资料不完整。');
	return {
		tasks: data.tasks.map(readTask) as Task[],
		preferences: data.preferences as PlanPreferences,
	};
}

export async function saveNewPlan(
	accessToken: string,
	input: PlanInput,
	requestId: string,
) {
	return readTask(
		await requestPlans(
			accessToken,
			JSON.stringify({ ...input, requestId }),
			!!input.progress,
		),
	);
}

export function planChanges(state: PlanStore, previous: PlanStore) {
	const changes: { path: string; payload?: Task | PlanPreferences }[] = [];
	const preferences: PlanPreferences = {};
	if (state.tasksCategory !== previous.tasksCategory)
		preferences.categories = state.tasksCategory;
	for (const { value } of planTabs) {
		if (state.planNames[value] !== previous.planNames[value]) {
			(preferences.names ??= {})[value] = state.planNames[value];
		}
		const tasks = state.tasksCategoryDetail[value],
			before = previous.tasksCategoryDetail[value];
		if (tasks === before) continue;
		const current = new Map(tasks.map((task) => [task.id, task]));
		let edited = false;
		for (const old of before) {
			const task = current.get(old.id);
			if (task === old) continue;
			// The dedicated upload already persisted this change.
			if (task?.progress && task.progress.revision !== old.progress?.revision)
				continue;
			changes.push({ path: String(old.id), payload: task });
			edited = true;
		}
		// New tasks have already been inserted by POST. Persist explicit reordering.
		if (
			tasks.length === before.length &&
			tasks.some((task, i) => task.id !== before[i].id) &&
			(!edited || value === 'daily' || value === 'monthly')
		) {
			(preferences.order ??= {})[value] = tasks.map((task) => task.id);
		}
	}
	if (Object.keys(preferences).length)
		changes.push({ path: 'preferences', payload: preferences });
	return changes;
}
export class RejectedChange extends Error {}
export async function sendChange(
	token: string,
	change: ReturnType<typeof planChanges>[number],
) {
	const response = await requestApi(
		'/v1/plans/' + change.path,
		{
			method: change.payload ? 'PATCH' : 'DELETE',
			headers: {
				Authorization: 'Bearer ' + token,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(change.payload),
		},
		'计划',
	);
	if (response.status === 401)
		throw new RejectedChange('登录已失效，请重新登录。');
	if ([400, 404, 413, 422].includes(response.status)) {
		throw new RejectedChange(
			(await response.json().catch(() => null))?.message ??
				'服务器未接受此修改，请刷新计划。',
		);
	}
	if (!response.ok) throw new Error('计划同步失败。');
}
