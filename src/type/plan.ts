import type { ImageSourcePropType } from 'react-native';
import type { CalendarDate } from '@/type/home';

// 分类值直接列出来，和 constants/plan.ts 里的 value 对应。
export type PlanCategory =
	'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'life' | 'custom';
export type PlanInput = {
	category: PlanCategory;
	customCategoryName: string;
	title: string;
	startDate: string | null;
	endDate: string | null;
};
export type Task = PlanInput & { id: number; completed: boolean };
export type TaskGroups = Record<PlanCategory, Task[]>;
export type PlanStore = {
	selectedDate: CalendarDate;
	planDate: CalendarDate;
	tasksCategory: PlanCategory[];
	tasksCategoryDetail: TaskGroups;
	setSelectedDate: (date: CalendarDate) => void;
	setPlanDate: (date: CalendarDate) => void;
	addPlan: (input: PlanInput) => string | null;
	toggleTaskCompletion: (category: PlanCategory, taskId: number) => void;
	saveCategoryOrder: (ids: string[]) => void;
	saveTaskOrder: (category: PlanCategory, ids: string[]) => void;
};
export type PlanButtonsProps = { onAdd: () => void };
export type TaskRowProps = {
	task: Task;
	index: number;
	onToggle: () => void;
};
export type StatusIconProps = {
	completed: boolean;
	source?: ImageSourcePropType;
};

export type PlanIconProps = {
	name: 'sort' | 'grip' | 'up' | 'down';
	color?: string;
};
