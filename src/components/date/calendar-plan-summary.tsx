import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { usePlanStore } from '@/stores/plan';
import { getTasksInPeriod } from '@/utils/plan-date';
import type { CalendarPlanSummaryProps } from '@/type/home';
import { calendarPlanSummaryStyles as styles } from './styles';

export function CalendarPlanSummary({ date }: CalendarPlanSummaryProps) {
	const tasksCategoryDetail = usePlanStore(
		(state) => state.tasksCategoryDetail,
	);
	const setPlanDate = usePlanStore((state) => state.setPlanDate);
	// 各类计划独立统计，读取与计划页相同的数据，勾选后自动更新。
	const planSummaryRows = [
		{
			label: `${date.month}月${date.date}日`,
			tasks: getTasksInPeriod(tasksCategoryDetail.daily, date, 'day'),
		},
		{
			label: `${date.month}月`,
			tasks: getTasksInPeriod(tasksCategoryDetail.monthly, date, 'month'),
		},
		{
			label: `${date.year}年`,
			tasks: getTasksInPeriod(tasksCategoryDetail.yearly, date, 'year'),
		},
	];

	return (
		<View>
			{planSummaryRows.map((summary) => {
				const taskCount = summary.tasks.length;
				const completedCount = summary.tasks.filter(
					(task) => task.completed,
				).length;
				const completedPercent =
					taskCount > 0
						? ((completedCount / taskCount) * 100).toFixed(2)
						: '0.00';

				return (
					<View
						key={summary.label}
						style={styles.summary}
					>
						<Text style={styles.date}>
							{summary.label}
							<Text style={styles.progress}>
								{taskCount > 0
									? ` · 已完成 ${completedPercent} %`
									: ' · 无任务'}
							</Text>
						</Text>
						<Link
							href="/plan"
							onPress={() => setPlanDate(date)}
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
