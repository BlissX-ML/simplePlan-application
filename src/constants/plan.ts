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

export const mockList = {
	daily: [
		{ id: 1, title: '整理今天的待办事项', completed: true },
		{ id: 2, title: '学习 React Native 30 分钟', completed: false },
		{ id: 3, title: '出门散步 20 分钟', completed: false },
		{ id: 4, title: '睡前阅读 10 页书', completed: false },
	],
	weekly: [
		{ id: 5, title: '完成日历页面的基础交互', completed: true },
		{ id: 6, title: '整理本周的学习笔记', completed: false },
		{ id: 7, title: '安排三次运动', completed: false },
		{ id: 8, title: '周末整理房间', completed: true },
	],
	monthly: [
		{
			id: 9,
			title: '整理本月支出',
			notes: '核对账单并按类别汇总。',
			completed: false,
		},
		{ id: 10, title: '选一本下个月要读的书', completed: false },
		{ id: 11, title: '备份学习笔记', completed: true },
	],
	quarterly: [
		{ id: 12, title: '完成一门 React Native 入门课程', completed: false },
		{ id: 13, title: '建立每周复盘的习惯', completed: true },
		{ id: 14, title: '为个人项目补齐数据保存功能', completed: false },
	],
	yearly: [
		{
			id: 15,
			title: '发布一款自己开发的 App',
			notes: '先完成 Android 体验版，再收集一轮使用反馈。',
			status: 'inProgress' as const,
			completed: false,
		},
		{ id: 16, title: '完成一次期待已久的旅行', completed: true },
		{ id: 17, title: '全年读完 12 本书', completed: false },
	],
	life: [
		{
			id: 24,
			title: '用数据分析回答实际问题',
			notes: '选一个自己关心的问题，从整理数据做到完成一份分析报告。',
			targetYear: 2029,
			tags: [
				{
					label: 'Excel',
					details: '用数据透视表汇总每月支出，并画出各类别的变化趋势。',
					status: 'completed' as const,
					targetDate: '2026-12-31',
				},
				{
					label: 'SQL',
					details: '练习分组统计和多表连接，用查询回答三个具体问题。',
					status: 'inProgress' as const,
					plannedStart: '2026-12-01',
					targetDate: '2027-03-31',
				},
				{
					label: '实战项目',
					details: '记录分析问题、数据来源、分析方法和结论，并整理成一份报告。',
					plannedStart: '2028-01-01',
					targetDate: '2029-06-30',
				},
			],
			completed: false,
		},
		{ id: 18, title: '做出一款能长期帮助自己的产品', completed: false },
		{ id: 19, title: '学会一项喜欢的乐器', completed: false },
		{ id: 20, title: '完成第一次独自旅行', completed: false },
	],
	custom: [
		{ id: 21, title: '收集喜欢的 App 界面作为设计参考', completed: true },
		{ id: 22, title: '给计划管理 App 想一个名字', completed: false },
		{ id: 23, title: '邀请朋友体验并记录改进建议', completed: false },
	],
};
