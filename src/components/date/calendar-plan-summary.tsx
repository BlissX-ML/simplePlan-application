import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { usePlanStore } from '@/stores/plan';
import { getTasksInPeriod } from '@/utils/plan-date';
import { getCurrentDate } from '@/utils/date';
import { Icon } from '@/components/sky';
const colors = [
	['#2866e8', '#e3edff'],
	['#1fa99d', '#dff4f1'],
	['#fc9951', '#ffefde'],
];
function Ring({ fraction, index }: { fraction: number; index: number }) {
	const [color, track] = colors[index];
	return (
		<View
			style={{
				width: 72,
				height: 72,
				position: 'absolute',
				borderRadius: 36,
				borderWidth: 6,
				borderColor: track,
			}}
		>
			{[0, 1].map((i) => {
				const amount = Math.max(0, Math.min(1, fraction * 2 - i));
				if (!amount) return null;
				return (
					<View
						key={i}
						style={{
							position: 'absolute',
							overflow: 'hidden',
							top: -6,
							left: i ? -6 : 30,
							height: 72,
							width: 36,
						}}
					>
						<View
							style={{
								width: 72,
								height: 72,
								left: i ? 0 : -36,
								borderRadius: 36,
								borderWidth: 6,
								borderColor: 'transparent',
								borderLeftColor: color,
								borderTopColor: color,
								transform: [{ rotate: amount * 180 - 45 + i * 180 + 'deg' }],
							}}
						/>
					</View>
				);
			})}
		</View>
	);
}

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
		<View style={{ flexDirection: 'row', paddingTop: 9 }}>
			{planSummaryRows.map(({ category, label, tasks }, index) => {
				const count = tasks.filter((t) => t.completed).length;
				return (
					<Link
						key={category}
						href="/plan"
						asChild
						onPress={() => {
							setPlanDate(date);
							setPlanTab(category);
						}}
					>
						<Pressable
							accessibilityLabel={
								label + '计划，共' + tasks.length + '项，已完成' + count + '项'
							}
							style={{ flex: 1, alignItems: 'center', gap: 14 }}
						>
							<View
								style={{
									height: 72,
									width: 72,
									alignItems: 'center',
									justifyContent: 'center',
								}}
							>
								<Ring
									fraction={tasks.length ? count / tasks.length : 0}
									index={index}
								/>
								<Text
									adjustsFontSizeToFit
									numberOfLines={1}
									style={{ maxWidth: 54, fontSize: 13, color: '#51647d' }}
								>
									{tasks.length ? (
										<>
											<Text
												style={{
													fontSize: 20,
													fontWeight: '700',
													color: '#172943',
												}}
											>
												{count}
											</Text>{' '}
											/ {tasks.length}
										</>
									) : (
										'暂无'
									)}
								</Text>
							</View>
							<View
								style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
							>
								<Text style={{ color: '#172943' }}>{label}</Text>
								<Icon
									name="right"
									size={13}
									color="#63758c"
								/>
							</View>
						</Pressable>
					</Link>
				);
			})}
		</View>
	);
}
