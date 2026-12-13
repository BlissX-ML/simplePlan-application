import type { PlanStatus, PlanTab } from '@/type/plan';

export const planTabs = [
	{ value: 'daily', label: '每日计划' },
	{ value: 'monthly', label: '每月计划' },
	{ value: 'yearly', label: '年度计划' },
	{ value: 'life', label: '长期计划' },
] as const satisfies readonly { value: PlanTab; label: string }[];

export const planStatusLabels: Record<PlanStatus, string> = {
	pending: '未开始',
	inProgress: '进行中',
	completed: '已完成',
};

export const listType = [
	{ label: '每日计划', value: 'daily' },
	{ label: '每周计划', value: 'weekly' },
	{ label: '每月计划', value: 'monthly' },
	{ label: '每季度计划', value: 'quarterly' },
	{ label: '每年计划', value: 'yearly' },
	{ label: '人生计划', value: 'life' },
	{ label: '自定义计划', value: 'custom' },
] as const;
