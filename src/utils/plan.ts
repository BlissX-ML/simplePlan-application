import dayjs from 'dayjs';
import { listType, mockList } from '@/constants/plan';
import type { Task, TaskGroups } from '@/type/plan';
import { getCurrentDate } from '@/utils/date';
import { getDateKey, getDefaultPlanEnd } from '@/utils/plan-date';

// 初始化每个分类的任务，未完成的在前，已完成的在后。
export function createTaskGroups(): TaskGroups {
	const startDate = getDateKey(getCurrentDate());
	const tasksCategoryDetail: TaskGroups = {
		daily: [],
		weekly: [],
		monthly: [],
		quarterly: [],
		yearly: [],
		life: [],
		custom: [],
	};
	for (const category of listType) {
		const period =
			category.value === 'monthly'
				? 'month'
				: category.value === 'yearly'
					? 'year'
					: undefined;
		const start = period
			? dayjs(startDate).startOf(period).format('YYYY-MM-DD')
			: startDate;
		const end = period
			? dayjs(startDate).endOf(period).format('YYYY-MM-DD')
			: getDefaultPlanEnd(category.value, start);
		const tasks: Task[] = mockList[category.value].map((task) => ({
			...task,
			category: category.value,
			customCategoryName: category.value === 'custom' ? '个人计划' : '',
			startDate: category.value === 'life' ? null : start,
			endDate: category.value === 'life' ? null : end,
			period,
			...(category.value === 'yearly' &&
				('status' in task && task.status === 'inProgress'
					? { startedOn: startDate }
					: {})),
			...(category.value === 'yearly' && task.completed
				? { completedOn: startDate }
				: {}),
		}));
		const unfinishedTasks = tasks.filter((task) => !task.completed);
		const completedTasks = tasks.filter((task) => task.completed);
		tasksCategoryDetail[category.value] = [
			...unfinishedTasks,
			...completedTasks,
		];
	}
	return tasksCategoryDetail;
}

// 切换完成状态，同时把任务放到对应区域的末尾。
export function toggleTask(tasks: Task[], taskId: number): Task[] {
	const task = tasks.find((item) => item.id === taskId);
	if (!task) return tasks;
	const updatedTask = { ...task, completed: !task.completed };
	const remainingTasks = tasks.filter((item) => item.id !== taskId);
	if (updatedTask.completed) return [...remainingTasks, updatedTask];

	const unfinishedTasks = remainingTasks.filter((item) => !item.completed);
	const completedTasks = remainingTasks.filter((item) => item.completed);
	return [...unfinishedTasks, updatedTask, ...completedTasks];
}

// 点击上下箭头时，把数组中的一项移到新位置。
export function moveItem<T>(items: T[], from: number, to: number): T[] {
	if (
		from === to ||
		from < 0 ||
		to < 0 ||
		from >= items.length ||
		to >= items.length
	)
		return items;
	const result = [...items];
	const [item] = result.splice(from, 1);
	result.splice(to, 0, item);
	return result;
}

// 根据弹窗返回的 ID 顺序，保存未完成任务的新顺序。
export function reorderTasks(tasks: Task[], sortedTaskIds: string[]): Task[] {
	const unfinishedTasks = tasks.filter((task) => !task.completed);
	const completedTasks = tasks.filter((task) => task.completed);
	const reorderedTasks: Task[] = [];
	for (const taskId of sortedTaskIds) {
		const task = unfinishedTasks.find((item) => String(item.id) === taskId);
		if (!task) continue;
		// 重复或缺少任务时，保留原列表，避免保存错误的顺序。
		if (reorderedTasks.some((item) => item.id === task.id)) return tasks;
		reorderedTasks.push(task);
	}
	if (reorderedTasks.length !== unfinishedTasks.length) return tasks;
	// 已完成区始终保留原有顺序，不使用弹窗传来的排列。
	return [...reorderedTasks, ...completedTasks];
}
