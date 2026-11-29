import { useState } from 'react';
import { View } from 'react-native';

import { CalendarGrid } from '@/components/date/calendar-grid';
import { CalendarPlanSummary } from '@/components/date/calendar-plan-summary';
import { CalendarToolbar } from '@/components/date/calendar-toolbar';
import { MonthSelector } from '@/components/popup/month-selector';
import { changeDateMonth, getCurrentDate } from '@/utils/date';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { CalendarProps } from '@/type/home';

import { calendarStyles as styles } from './styles';

export function Calendar({ date, onChange }: CalendarProps) {
	const [selectorOpen, setSelectorOpen] = useState(false);

	function changeMonth(year: number, month: number) {
		onChange(changeDateMonth(date, year, month));
	}

	function shiftMonth(offset: number) {
		const next = new Date(date.year, date.month - 1 + offset, 1);
		if (next.getFullYear() < MIN_YEAR || next.getFullYear() > MAX_YEAR) return;
		changeMonth(next.getFullYear(), next.getMonth() + 1);
	}

	return (
		<View style={styles.calendar}>
			<CalendarToolbar
				date={date}
				onOpenSelector={() => setSelectorOpen(true)}
				backToToday={() => onChange(getCurrentDate())}
				shiftMonth={shiftMonth}
			/>
			<CalendarGrid
				date={date}
				onChange={onChange}
			/>
			<CalendarPlanSummary date={date} />
			{selectorOpen ? (
				<MonthSelector
					year={date.year}
					month={date.month}
					onClose={() => setSelectorOpen(false)}
					onConfirm={(year, month) => {
						changeMonth(year, month);
						setSelectorOpen(false);
					}}
				/>
			) : null}
		</View>
	);
}
