import { create } from 'zustand';
import type { PlanCategory, PlanInput, PlanStore, Task } from '@/type/plan';
import { listType } from '@/constants/plan';
import { getCurrentDate } from '@/utils/date';
import { createTaskGroups, reorderTasks, toggleTask } from '@/utils/plan';
import {
	getDateKey,
	getDateTasks,
	isTaskActiveOnDate,
	validatePlanInput,
} from '@/utils/plan-date';

let nextTaskId = Date.now();

// get() 读取共享数据，set(...) 更新共享数据。弹窗开关和表单草稿不放这里。
export const usePlanStore = create<PlanStore>((set, get) => {
	// 添加计划：先校验，放到未完成区，再切到它的生效日期。
	function addPlan(input: PlanInput) {
		const error = validatePlanInput(input);
		if (error) return error;

		const state = get();
		const tasks = state.tasksCategoryDetail[input.category];
		const newTask: Task = {
			...input,
			id: nextTaskId++,
			title: input.title.trim(),
			customCategoryName:
				input.category === 'custom' ? input.customCategoryName.trim() : '',
			startDate: input.category === 'life' ? null : input.startDate,
			endDate: input.category === 'life' ? null : input.endDate,
			completed: false,
		};
		const unfinishedTasks = tasks.filter((task) => !task.completed);
		const completedTasks = tasks.filter((task) => task.completed);
		let planDate = state.planDate;
		if (newTask.startDate) {
			planDate = getCurrentDate(new Date(newTask.startDate + 'T12:00:00'));
		}

		// 后续把 Node.js 保存接口接在这里，成功后再更新页面数据。
		set({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[input.category]: [...unfinishedTasks, newTask, ...completedTasks],
			},
			planDate,
		});
		return null;
	}

	// 勾选或取消完成，首页统计会跟着这份共享数据更新。
	function toggleTaskCompletion(category: PlanCategory, taskId: number) {
		const state = get();
		const tasks = state.tasksCategoryDetail[category];
		set({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[category]: toggleTask(tasks, taskId),
			},
		});
	}

	// 保存分类顺序，当前日期没有显示的分类仍保留在后面。
	function saveCategoryOrder(ids: string[]) {
		const state = get();
		const dateTasks = getDateTasks(
			state.tasksCategoryDetail,
			getDateKey(state.planDate),
		);
		const visibleCategories = state.tasksCategory.filter(
			(category) => dateTasks[category].length > 0,
		);
		if (ids.length !== visibleCategories.length) return;

		const sortedCategories: PlanCategory[] = [];
		for (const id of ids) {
			const category = visibleCategories.find((item) => item === id);
			if (!category || sortedCategories.includes(category)) return;
			sortedCategories.push(category);
		}
		const otherCategories = state.tasksCategory.filter(
			(category) => !visibleCategories.includes(category),
		);
		set({ tasksCategory: [...sortedCategories, ...otherCategories] });
	}

	// 保存当前日期的任务顺序，不改其他日期的任务，也不改已完成区的顺序。
	function saveTaskOrder(category: PlanCategory, ids: string[]) {
		const state = get();
		const dateKey = getDateKey(state.planDate);
		const tasks = state.tasksCategoryDetail[category];
		const visibleTasks = tasks.filter((task) =>
			isTaskActiveOnDate(task, dateKey),
		);
		const sortedTasks = reorderTasks(visibleTasks, ids);
		const savedTasks: Task[] = [];
		let index = 0;

		for (const task of tasks) {
			if (isTaskActiveOnDate(task, dateKey)) {
				savedTasks.push(sortedTasks[index]);
				index += 1;
			} else {
				savedTasks.push(task);
			}
		}
		set({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[category]: savedTasks,
			},
		});
	}

	return {
		selectedDate: getCurrentDate(), // 首页日历选中的日期。
		planDate: getCurrentDate(), // 计划页正在查看的日期。
		tasksCategory: listType.map((category) => category.value),
		tasksCategoryDetail: createTaskGroups(),
		setSelectedDate: (date) => set({ selectedDate: date }),
		setPlanDate: (date) => set({ planDate: date }),
		addPlan,
		toggleTaskCompletion,
		saveCategoryOrder,
		saveTaskOrder,
	};
});
