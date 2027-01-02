import { create } from 'zustand';
import dayjs from 'dayjs';
import type {
	PlanCategory,
	PlanInput,
	PlanPreferences,
	PlanStatus,
	PlanTag,
	PlanStore,
	PlanTab,
	Task,
} from '@/type/plan';
import { listType, planTabs } from '@/constants/plan';
import { getCurrentDate } from '@/utils/date';
import { createTaskGroups, reorderTasks, toggleTask } from '@/utils/plan';
import {
	getDateKey,
	getDateTasks,
	getTasksInPeriod,
	isTaskActiveOnDate,
	validatePlanInput,
} from '@/utils/plan-date';

let nextTaskId = Date.now();

// get() 读取共享数据，set(...) 更新共享数据。弹窗开关和表单草稿不放这里。
export const usePlanStore = create<PlanStore>((set, get) => {
	// 添加计划：先校验，放到未完成区，再切到它的生效日期。
	function addPlan(input: PlanInput, savedId?: number) {
		const error = validatePlanInput(input);
		if (error) return error;

		const state = get();
		const tasks = state.tasksCategoryDetail[input.category];
		const id = savedId ?? nextTaskId++;
		if (tasks.some((task) => task.id === id)) return null;
		const newTask: Task = {
			...input,
			notes: input.notes?.trim(),
			id,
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

		set({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[input.category]: [...unfinishedTasks, newTask, ...completedTasks],
			},
			planDate,
		});
		return null;
	}

	function mergeSavedPlans(tasks: Task[], preferences: PlanPreferences = {}) {
		const groups = createTaskGroups();
		for (const task of tasks) groups[task.category].push(task);
		for (const value of ['daily', 'monthly'] as const) {
			const ranks = new Map(
				preferences.order?.[value]?.map((id, i) => [id, i]),
			);
			groups[value].sort(
				(a, b) =>
					Number(a.completed) - Number(b.completed) ||
					(ranks.get(a.id) ?? Infinity) - (ranks.get(b.id) ?? Infinity),
			);
		}
		const defaults = usePlanStore.getInitialState();
		set({
			tasksCategoryDetail: groups,
			tasksCategory: preferences.categories ?? defaults.tasksCategory,
			planNames: { ...defaults.planNames, ...preferences.names },
		});
	}

	function setTaskStatus(
		category: PlanTab,
		taskId: number,
		status: PlanStatus,
	) {
		const changedOn = getDateKey(getCurrentDate());
		set((state) => ({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[category]: state.tasksCategoryDetail[category].map((task) =>
					task.id === taskId && (!task.progress || task.progress.paused)
						? {
								...task,
								status,
								completed: status === 'completed',
								startedOn:
									status === 'inProgress'
										? (task.startedOn ?? changedOn)
										: task.startedOn,
								completedOn:
									status === 'completed' &&
									(!task.completed || !task.completedOn)
										? changedOn
										: task.completedOn,
							}
						: task,
				),
			},
		}));
	}

	function trackingState(task: Task, progress = task.progress): Partial<Task> {
		if (!progress) return {};
		if (progress.paused) return { progress };
		const completed = progress.current === progress.target;
		return {
			progress,
			completed,
			status: completed
				? 'completed'
				: progress.current
					? 'inProgress'
					: 'pending',
			startedOn: progress.startedOn,
			completedOn: completed ? progress.updatedOn : undefined,
		};
	}
	function updateChecklistPlan(
		category: 'daily' | 'monthly',
		id: number,
		title: string,
		date?: string,
		progress?: Task['progress'],
	) {
		const state = get();
		const tasks = state.tasksCategoryDetail[category];
		const task = tasks.find((item) => item.id === id);
		if (!task) return '找不到这项计划';
		const month =
			category === 'monthly' && date ? dayjs(date, 'YYYY-MM-DD', true) : null;
		const updated = {
			...task,
			...trackingState(task, progress),
			title: title.trim(),
			...(category === 'daily' && {
				startDate: date ?? null,
				endDate: date ?? null,
			}),
			...(month && {
				startDate: month.startOf('month').format('YYYY-MM-DD'),
				endDate: month.endOf('month').format('YYYY-MM-DD'),
				period: 'month' as const,
			}),
		};
		const error = validatePlanInput(updated);
		if (error) return error;
		set({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[category]: tasks.map((item) => (item.id === id ? updated : item)),
			},
		});
		return null;
	}

	function updateGoalTag(taskId: number, tagIndex: number, tag: PlanTag) {
		const label = tag.label.trim();
		if (!label) return;
		set((state) => ({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				life: state.tasksCategoryDetail.life.map((task) =>
					task.id === taskId &&
					tagIndex >= 0 &&
					tagIndex <= (task.tags?.length ?? 0)
						? {
								...task,
								tags: [
									...(task.tags ?? []).slice(0, tagIndex),
									{ ...tag, label, details: tag.details.trim() },
									...(task.tags ?? []).slice(tagIndex + 1),
								],
							}
						: task,
				),
			},
		}));
	}

	function updateGoalDetails(
		category: 'yearly' | 'life',
		taskId: number,
		details: Pick<
			Task,
			| 'progress'
			| 'title'
			| 'notes'
			| 'targetYear'
			| 'status'
			| 'startedOn'
			| 'completedOn'
		>,
	) {
		const tasks = get().tasksCategoryDetail[category];
		const task = tasks.find((item) => item.id === taskId);
		if (!task) return '找不到这项计划';
		const today = getDateKey(getCurrentDate());
		const status = details.status;
		const previouslyCompleted = task.completed;
		const updated = {
			...task,
			...details,
			...trackingState(task, details.progress),
			title: details.title.trim(),
			notes: details.notes?.trim(),
			...(category === 'yearly' &&
				status && {
					completed: status === 'completed',
					startedOn:
						details.startedOn ??
						(status === 'inProgress' ? today : task.startedOn),
					completedOn:
						status === 'completed' &&
						!previouslyCompleted &&
						details.completedOn === task.completedOn
							? today
							: (details.completedOn ??
								(status === 'completed' ? today : task.completedOn)),
				}),
		};
		const error = validatePlanInput(updated);
		if (error) return error;
		if (
			updated.completed &&
			updated.startedOn &&
			updated.completedOn &&
			updated.completedOn < updated.startedOn
		)
			return '完成日期不能早于开始日期';
		set((state) => ({
			tasksCategoryDetail: {
				...state.tasksCategoryDetail,
				[category]: tasks.map((item) => (item.id === taskId ? updated : item)),
			},
		}));
		return null;
	}

	// 勾选或取消完成，首页统计会跟着这份共享数据更新。
	function toggleTaskCompletion(category: PlanCategory, taskId: number) {
		const state = get();
		const tasks = state.tasksCategoryDetail[category];
		const progress = tasks.find((t) => t.id === taskId)?.progress;
		if (progress && !progress.paused) return;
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
		const visibleCategories =
			ids.length === planTabs.length &&
			planTabs.every((tab) => ids.includes(tab.value))
				? planTabs.map((tab) => tab.value)
				: state.tasksCategory.filter(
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
		const visibleTasks =
			category === 'monthly'
				? getTasksInPeriod(tasks, state.planDate, 'month')
				: tasks.filter((task) => isTaskActiveOnDate(task, dateKey));
		const visibleIds = new Set(visibleTasks.map((task) => task.id));
		const sortedTasks = reorderTasks(visibleTasks, ids);
		const savedTasks: Task[] = [];
		let index = 0;

		for (const task of tasks) {
			if (visibleIds.has(task.id)) {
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
		planTab: 'daily',
		planNames: Object.fromEntries(
			planTabs.map(({ value, label }) => [value, label]),
		) as Record<PlanTab, string>,
		setPlanTab: (planTab) => set({ planTab }),
		setPlanName: (tab, name) => {
			const planName = name.trim();
			if (planName)
				set((state) => ({
					planNames: { ...state.planNames, [tab]: planName },
				}));
		},
		tasksCategoryDetail: createTaskGroups(),
		loadingPlans: false,
		plansError: null,
		mergeSavedPlans,
		deletePlan: ({ id, category }) =>
			set(({ tasksCategoryDetail: groups }) => ({
				tasksCategoryDetail: {
					...groups,
					[category]: groups[category].filter((task) => task.id !== id),
				},
			})),
		setSelectedDate: (date) => set({ selectedDate: date }),
		setPlanDate: (date) => set({ planDate: date }),
		addPlan,
		updateChecklistPlan,
		updateGoalTag,
		updateGoalDetails,
		toggleTaskCompletion,
		setTaskStatus,
		saveCategoryOrder,
		saveTaskOrder,
	};
});
