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
	monthly: [],
	quarterly: [
		{ id: 12, title: '完成一门 React Native 入门课程', completed: false },
		{ id: 13, title: '建立每周复盘的习惯', completed: true },
		{ id: 14, title: '为个人项目补齐数据保存功能', completed: false },
	],
	yearly: [
		{ id: 15, title: '发布一款自己开发的 App', completed: false },
		{ id: 16, title: '完成一次期待已久的旅行', completed: true },
		{ id: 17, title: '全年读完 12 本书', completed: false },
	],
	life: [
		{ id: 18, title: '做出一款能长期帮助自己的产品', completed: false },
		{ id: 19, title: '学会一项喜欢的乐器', completed: false },
		{ id: 20, title: '完成第一次独自旅行', completed: true },
	],
	custom: [
		{ id: 21, title: '收集喜欢的 App 界面作为设计参考', completed: true },
		{ id: 22, title: '给计划管理 App 想一个名字', completed: false },
		{ id: 23, title: '邀请朋友体验并记录改进建议', completed: false },
	],
};
