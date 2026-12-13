import { planTabs } from '@/constants/plan';
import type { PlanInput, Task } from '@/type/plan';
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

async function requestPlans(accessToken: string, body?: string) {
	const response = await requestApi(
		'/v1/plans',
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
	if (!Array.isArray(data)) throw new Error('计划服务返回的资料不完整。');
	return data.map(readTask);
}

export async function saveNewPlan(
	accessToken: string,
	input: PlanInput,
	requestId: string,
) {
	return readTask(
		await requestPlans(accessToken, JSON.stringify({ ...input, requestId })),
	);
}
