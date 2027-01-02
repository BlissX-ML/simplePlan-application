import { getHoliday } from '@/constants/holidays';
import { HolidayMark } from '@/components/date/holiday-mark';
import { colors } from '@/constants/colors';
import type { Task } from '@/type/plan';
import { getDateKey, isTaskActiveOnDate } from '@/utils/plan-date';
import { Pressable, Text, View } from 'react-native';

import type { CalendarGridProps } from '@/type/home';
import { gridStyles as styles } from './styles';
import { getCurrentDate, getMonthDays } from '@/utils/date';

const weekdayLabels = ['一', '二', '三', '四', '五', '六', '日'];

export function CalendarGrid({
	date,
	onChange,
	tasks,
}: CalendarGridProps & { tasks?: Task[] }) {
	const today = getCurrentDate();
	const days = getMonthDays(date.year, date.month);
	const rows = Array.from({ length: days.length / 7 }, (_, i) =>
		days.slice(i * 7, i * 7 + 7),
	);

	return (
		<View>
			<View style={styles.row}>
				{weekdayLabels.map((week) => (
					<View
						key={week}
						style={styles.cell}
					>
						<Text style={styles.weekLabel}>{week}</Text>
					</View>
				))}
			</View>
			{rows.map((row, rowIndex) => (
				<View
					key={rowIndex}
					style={styles.row}
				>
					{row.map((day, columnIndex) => {
						const key = day ? getDateKey({ ...date, date: day }) : null;
						const holiday = key ? getHoliday(key) : undefined;
						const selected = date.date === day;
						return (
							<View
								key={columnIndex}
								style={styles.cell}
							>
								{day !== null ? (
									<Pressable
										onPress={() =>
											onChange(
												getCurrentDate(
													new Date(date.year, date.month - 1, day),
												),
											)
										}
										accessibilityRole="button"
										accessibilityLabel={`${date.year}年${date.month}月${day}日${holiday ? '，' + holiday.label : ''}`}
										accessibilityState={{ selected }}
										style={[
											styles.dayButton,
											date.year === today.year &&
												date.month === today.month &&
												day === today.date &&
												styles.todayButton,
											selected && styles.selectedDay,
										]}
									>
										<Text
											style={[
												styles.dayText,
												selected && styles.selectedDayText,
											]}
										>
											{day}
										</Text>
										{holiday && <HolidayMark holiday={holiday} />}
										{!selected &&
										key &&
										tasks?.some((t) => isTaskActiveOnDate(t, key)) ? (
											<View
												style={{
													position: 'absolute',
													bottom: 2,
													width: 4,
													height: 4,
													borderRadius: 2,
													backgroundColor: colors.accent,
												}}
											/>
										) : null}
									</Pressable>
								) : null}
							</View>
						);
					})}
				</View>
			))}
		</View>
	);
}
