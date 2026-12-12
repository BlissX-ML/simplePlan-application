import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import type { CalendarDate } from '@/type/home';
import { listType } from '@/constants/plan';
import type { PlanCategory, PlanInput, Task, TaskGroups } from '@/type/plan';

dayjs.extend(customParseFormat);

// 把日历里的年月日转成 YYYY-MM-DD，供查询和比较日期使用。
export function getDateKey(date: CalendarDate) {
	return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.date).padStart(2, '0')}`;
}

// 切换计划类别时，自动填一个合法的默认结束日期。
export function getDefaultPlanEnd(category: PlanCategory, startDate: string) {
	const start = dayjs(startDate);
	if (!start.isValid()) return startDate;
	if (category === 'weekly') return start.add(6, 'day').format('YYYY-MM-DD');
	if (category === 'monthly') return start.add(29, 'day').format('YYYY-MM-DD');
	if (category === 'quarterly')
		return start.add(3, 'month').subtract(1, 'day').format('YYYY-MM-DD');
	if (category === 'yearly')
		return start.add(12, 'month').subtract(1, 'day').format('YYYY-MM-DD');
	return startDate;
}

// 生效区间包含起止当天；人生计划始终有效。
export function isTaskActiveOnDate(task: Task, dateKey: string) {
	if (task.category === 'life') return true;
	return (
		task.startDate !== null &&
		task.endDate !== null &&
		task.startDate <= dateKey &&
		task.endDate >= dateKey
	);
}

// 先按日期筛好各类任务，页面就不需要在 JSX 里面反复 filter。
export function getDateTasks(tasks: TaskGroups, dateKey: string): TaskGroups {
	const dateTasks = { ...tasks };
	for (const category of listType) {
		dateTasks[category.value] = tasks[category.value].filter((task) =>
			isTaskActiveOnDate(task, dateKey),
		);
	}
	return dateTasks;
}

// 首页分别统计选中那天、那个月、那一年内生效的任务。
export function getTasksInPeriod(
	tasks: Task[],
	date: CalendarDate,
	period: 'day' | 'month' | 'year',
) {
	const selected = dayjs(getDateKey(date));
	const start = selected.startOf(period).format('YYYY-MM-DD');
	const end = selected.endOf(period).format('YYYY-MM-DD');
	return tasks.filter(
		(task) =>
			task.startDate !== null &&
			task.endDate !== null &&
			task.startDate <= end &&
			task.endDate >= start,
	);
}

// 保存前检查必填项、日期先后关系和各类计划允许的最长时间。
export function validatePlanInput(input: PlanInput): string | null {
	if (!input.title.trim()) return '请填写计划内容';
	if (input.title.trim().length > 200) return '计划内容不能超过200字';
	if (input.category === 'custom' && !input.customCategoryName.trim())
		return '请填写自定义分类名称';
	if (input.customCategoryName.trim().length > 20)
		return '自定义分类名称不能超过20字';
	if (input.category === 'life') {
		const year = input.targetYear;
		return year !== undefined &&
			(!Number.isInteger(year) || year < 1900 || year > 2100)
			? '请选择有效的预计达成年份'
			: null;
	}
	if (!input.startDate || !input.endDate) return '请选择生效时间';
	const start = dayjs(input.startDate, 'YYYY-MM-DD', true);
	const end = dayjs(input.endDate, 'YYYY-MM-DD', true);
	if (!start.isValid() || !end.isValid()) return '请选择有效日期';
	if (start.year() < 1900 || end.year() > 2100)
		return '日期须在1900年至2100年之间';
	if (end.isBefore(start, 'day')) return '结束日期不能早于开始日期';
	const days = end.diff(start, 'day') + 1;
	if (input.category === 'daily' && days !== 1) return '每日计划只能选择一天';
	if (input.category === 'weekly' && days > 7)
		return '每周计划不能超过7天（含起止当天）';
	if (
		input.category === 'monthly' &&
		days > 30 &&
		!(
			input.period === 'month' &&
			start.date() === 1 &&
			end.isSame(start.endOf('month'), 'day')
		)
	)
		return '每月计划不能超过30天（含起止当天）';
	if (
		input.category === 'quarterly' &&
		!end.isBefore(start.add(3, 'month'), 'day')
	)
		return '每季度计划不能超过3个月';
	if (
		input.category === 'yearly' &&
		!end.isBefore(start.add(12, 'month'), 'day')
	)
		return '每年计划不能超过12个月';
	return null;
}
