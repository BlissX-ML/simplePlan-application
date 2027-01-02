import { getHoliday } from '@/constants/holidays';
import { colors } from '@/constants/colors';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { usePlanStore } from '@/stores/plan';
import { Icon } from '@/components/sky';
import { getTasksInPeriod, getDateKey } from '@/utils/plan-date';
import dayjs from 'dayjs';

import { CalendarGrid } from '@/components/date/calendar-grid';
import { CalendarPlanSummary } from '@/components/date/calendar-plan-summary';
import { CalendarToolbar } from '@/components/date/calendar-toolbar';
import { changeDateMonth, getCurrentDate } from '@/utils/date';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { CalendarProps } from '@/type/home';

import { calendarStyles as styles } from './styles';

export function Calendar({
	date,
	onChange,
	onPick,
}: CalendarProps & {
	onPick: () => void;
}) {
	const daily = usePlanStore((s) => s.tasksCategoryDetail.daily);
	const pending = getTasksInPeriod(daily, date, 'day').filter(
		(t) => !t.completed,
	);
	const holiday = getHoliday(getDateKey(date));
	const selectedToday = getDateKey(date) === getDateKey(getCurrentDate());
	const today = dayjs(getDateKey(getCurrentDate()));
	const remainingDays = today.endOf('year').diff(today, 'day');

	function changeMonth(year: number, month: number) {
		onChange(changeDateMonth(date, year, month));
	}

	function shiftMonth(offset: number) {
		const next = new Date(date.year, date.month - 1 + offset, 1);
		if (next.getFullYear() < MIN_YEAR || next.getFullYear() > MAX_YEAR) return;
		changeMonth(next.getFullYear(), next.getMonth() + 1);
	}

	return (
		<View style={styles.layout}>
			<View style={styles.calendar}>
				<CalendarToolbar
					onPick={onPick}
					onToday={() => onChange(getCurrentDate())}
					date={date}
					shiftMonth={shiftMonth}
				/>
				<CalendarGrid
					tasks={daily}
					date={date}
					onChange={onChange}
				/>
				<Pressable
					accessibilityRole="button"
					onPress={() => {
						const store = usePlanStore.getState();
						store.setPlanDate(date);
						store.setPlanTab('daily');
						router.navigate('/plan');
					}}
					style={{
						borderTopWidth: 1,
						borderColor: colors.line,
						marginTop: 5,
						paddingTop: 14,
						paddingBottom: 4,
						paddingHorizontal: 5,
						flexDirection: 'row',
						alignItems: 'center',
						gap: 10,
					}}
				>
					<Icon
						name="list"
						size={19}
						color={colors.accent}
					/>
					<View style={{ flex: 1, gap: 4 }}>
						<Text
							style={{ fontWeight: '700', color: colors.ink, fontSize: 15 }}
						>
							{selectedToday ? '今日' : date.month + '月' + date.date + '日'}
							待办
							{holiday && (
								<Text
									style={{
										fontSize: 13,
										fontWeight: '400',
										color: colors.secondary,
									}}
								>
									{' '}
									· {holiday.label}
								</Text>
							)}
						</Text>
						<Text
							numberOfLines={1}
							style={{ fontSize: 13, color: colors.muted }}
						>
							{pending.length
								? pending
										.slice(0, 3)
										.map((t) => t.title)
										.join('、')
								: '暂无待办，查看计划'}
						</Text>
					</View>
					<Text style={{ color: colors.accent, fontWeight: '600' }}>
						{pending.length} 项
					</Text>
					<Icon
						name="right"
						size={16}
						color={colors.accent}
					/>
				</Pressable>
			</View>
			<View style={styles.summaryCard}>
				<View style={styles.countdown}>
					<Text style={styles.countdownText}>计划进度</Text>
					<View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
						<Icon
							name="flag"
							color={colors.muted}
							size={16}
						/>
						<Text style={{ color: colors.secondary, fontSize: 13 }}>
							今年还剩 {remainingDays} 天
						</Text>
					</View>
				</View>
				<CalendarPlanSummary />
			</View>
		</View>
	);
}
