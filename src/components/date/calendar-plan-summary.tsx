import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { usePlanStore } from '@/stores/plan';
import { getTasksInPeriod } from '@/utils/plan-date';
import { getCurrentDate } from '@/utils/date';
import { calendarPlanSummaryStyles as styles } from './styles';

export function CalendarPlanSummary() {
	const date = getCurrentDate();
	const tasksCategoryDetail = usePlanStore(
		(state) => state.tasksCategoryDetail,
	);
	const setPlanDate = usePlanStore((state) => state.setPlanDate);
	const setPlanTab = usePlanStore((state) => state.setPlanTab);
	// 各类计划独立统计，读取与计划页相同的数据，勾选后自动更新。
	const planSummaryRows = [
		{
			category: 'daily',
			label: '今日',
			tasks: getTasksInPeriod(tasksCategoryDetail.daily, date, 'day'),
		},
		{
			category: 'monthly',
			label: '本月',
			tasks: getTasksInPeriod(tasksCategoryDetail.monthly, date, 'month'),
		},
		{
			category: 'yearly',
			label: '今年',
			tasks: getTasksInPeriod(tasksCategoryDetail.yearly, date, 'year'),
		},
	] as const;

	return (
		<View>
			{planSummaryRows.map((summary) => {
				const taskCount = summary.tasks.length;
				const completedCount = summary.tasks.filter(
					(task) => task.completed,
				).length;
				const completedPercent =
					taskCount > 0
						? Number(((completedCount / taskCount) * 100).toFixed(2))
						: 0;

				return (
					<View
						key={summary.label}
						style={styles.summary}
					>
						<Text style={styles.date}>
							{summary.label}
							<Text style={styles.progress}>
								{taskCount > 0 ? ` · 已完成 ${completedPercent}%` : ' · 无任务'}
							</Text>
						</Text>
						<Link
							href="/plan"
							onPress={() => {
								setPlanDate(date);
								setPlanTab(summary.category);
							}}
							asChild
						>
							<Pressable style={styles.link}>
								<Text style={styles.linkText}>查看计划</Text>
								<View style={styles.arrow} />
							</Pressable>
						</Link>
					</View>
				);
			})}
		</View>
	);
}
