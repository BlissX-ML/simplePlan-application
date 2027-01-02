import type { ImageSourcePropType } from 'react-native';
import type { CalendarDate } from '@/type/home';

// 分类值直接列出来，和 constants/plan.ts 里的 value 对应。
export type PlanCategory =
	'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'life' | 'custom';
export type PlanInput = {
	progress?: {
		target: number;
		unit: string;
		current: number;
		paused?: boolean;
		startedOn?: string;
		revision?: number;
		updatedOn?: string;
	};
	category: PlanCategory;
	customCategoryName: string;
	title: string;
	startDate: string | null;
	endDate: string | null;
	notes?: string;
	targetYear?: number;
	tags?: PlanTag[];
	period?: 'month' | 'year';
};
export type PlanTab = Extract<
	PlanCategory,
	'daily' | 'monthly' | 'yearly' | 'life'
>;
export type PlanStatus = 'pending' | 'inProgress' | 'completed';
export type PlanTag = {
	label: string;
	details: string;
	status?: PlanStatus;
	plannedStart?: string;
	startedOn?: string;
	targetDate?: string;
};
export type Task = PlanInput & {
	id: number;
	completed: boolean;
	status?: PlanStatus;
	startedOn?: string;
	completedOn?: string;
};
export type TaskGroups = Record<PlanCategory, Task[]>;
export type PlanPreferences = {
	categories?: PlanCategory[];
	names?: Partial<Record<PlanTab, string>>;
	order?: Partial<Record<PlanTab, number[]>>;
};
export type PlanStore = {
	selectedDate: CalendarDate;
	planDate: CalendarDate;
	planTab: PlanTab;
	planNames: Record<PlanTab, string>;
	setPlanTab: (tab: PlanTab) => void;
	setPlanName: (tab: PlanTab, name: string) => void;
	tasksCategory: PlanCategory[];
	tasksCategoryDetail: TaskGroups;
	setSelectedDate: (date: CalendarDate) => void;
	setPlanDate: (date: CalendarDate) => void;
	addPlan: (input: PlanInput, savedId?: number) => string | null;
	deletePlan: (task: Task) => void;
	mergeSavedPlans: (tasks: Task[], preferences?: PlanPreferences) => void;
	achievement?: { title: string; amount: string };
	loadingPlans: boolean;
	plansError: string | null;
	updateChecklistPlan: (
		category: 'daily' | 'monthly',
		id: number,
		title: string,
		date?: string,
		progress?: Task['progress'],
	) => string | null;
	updateGoalTag: (taskId: number, tagIndex: number, tag: PlanTag) => void;
	updateGoalDetails: (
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
	) => string | null;
	toggleTaskCompletion: (category: PlanCategory, taskId: number) => void;
	setTaskStatus: (
		category: PlanTab,
		taskId: number,
		status: PlanStatus,
	) => void;
	saveCategoryOrder: (ids: string[]) => void;
	saveTaskOrder: (category: PlanCategory, ids: string[]) => void;
};
export type PlanButtonsProps = { onAdd: () => void };
export type TaskRowProps = {
	task: Task;
	index: number;
	onToggle: () => void;
	onEdit?: () => void;
};
export type StatusIconProps = {
	completed: boolean;
	source?: ImageSourcePropType;
};

export type PlanIconProps = {
	name: 'sort' | 'grip' | 'up' | 'down';
	color?: string;
};
