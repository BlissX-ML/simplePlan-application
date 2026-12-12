import dayjs from 'dayjs';
import { Text, View } from 'react-native';

import { CalendarGrid } from '@/components/date/calendar-grid';
import { CalendarPlanSummary } from '@/components/date/calendar-plan-summary';
import { CalendarToolbar } from '@/components/date/calendar-toolbar';
import { changeDateMonth, getCurrentDate } from '@/utils/date';
import { getDateKey } from '@/utils/plan-date';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { CalendarProps } from '@/type/home';

import { calendarStyles as styles } from './styles';

export function Calendar({ date, onChange }: CalendarProps) {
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
					date={date}
					shiftMonth={shiftMonth}
				/>
				<CalendarGrid
					date={date}
					onChange={onChange}
				/>
			</View>
			<View style={styles.countdown}>
				<Text style={styles.countdownText}>{today.year()} 年</Text>
				<Text style={[styles.countdownText, styles.countdownRight]}>
					还剩 <Text style={styles.countdownValue}>{remainingDays}</Text> 天
				</Text>
			</View>
			<View style={styles.summaryCard}>
				<CalendarPlanSummary />
			</View>
		</View>
	);
}
