import { Pressable, Text, View } from 'react-native';

import type { CalendarGridProps } from '@/type/home';
import { gridStyles as styles } from './styles';
import { getCurrentDate, getMonthDays } from '@/utils/date';

const weekdayLabels = ['一', '二', '三', '四', '五', '六', '日'];

export function CalendarGrid({ date, onChange }: CalendarGridProps) {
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
										accessibilityLabel={`${date.year}年${date.month}月${day}日`}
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
