import { Pressable, Text, View } from 'react-native';

import { MAX_YEAR, MIN_YEAR } from '@/constants/date';
import type { CalendarToolbarProps } from '@/type/home';
import { toolbarStyles as styles } from './styles';

export function CalendarToolbar({
	date,
	onOpenSelector,
	backToToday,
	shiftMonth,
}: CalendarToolbarProps) {
	return (
		<View style={styles.monthNavigation}>
			<View style={styles.monthEdit}>
				<Pressable
					onPress={onOpenSelector}
					accessibilityRole="button"
					accessibilityLabel={`当前${date.year}年${date.month}月，选择年月`}
					style={[styles.button, styles.yearMonthButton]}
				>
					<Text style={styles.yearMonthText}>
						{date.year}-{String(date.month).padStart(2, '0')}
					</Text>
					<View style={styles.arrowDown} />
				</Pressable>
				<Pressable
					style={styles.button}
					onPress={backToToday}
					accessibilityRole="button"
				>
					<Text style={styles.buttonText}>回到今天</Text>
				</Pressable>
			</View>
			<Pressable
				onPress={() => shiftMonth(-1)}
				disabled={date.year === MIN_YEAR && date.month === 1}
				accessibilityRole="button"
				accessibilityLabel="上一个月"
				style={[
					styles.arrowButton,
					date.year === MIN_YEAR && date.month === 1 && styles.disabled,
				]}
			>
				<View style={styles.arrowLeft} />
			</Pressable>
			<Pressable
				onPress={() => shiftMonth(1)}
				disabled={date.year === MAX_YEAR && date.month === 12}
				accessibilityRole="button"
				accessibilityLabel="下一个月"
				style={[
					styles.arrowButton,
					date.year === MAX_YEAR && date.month === 12 && styles.disabled,
				]}
			>
				<View style={styles.arrowRight} />
			</Pressable>
		</View>
	);
}
