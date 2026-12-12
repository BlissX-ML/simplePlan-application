import { Pressable, Text, View } from 'react-native';

import { MAX_YEAR, MIN_YEAR } from '@/constants/date';
import type { CalendarToolbarProps } from '@/type/home';
import { toolbarStyles as styles } from './styles';

export function CalendarToolbar({ date, shiftMonth }: CalendarToolbarProps) {
	const label = `${date.year}年${date.month}月`;
	return (
		<View style={styles.monthNavigation}>
			<Text style={styles.yearMonthText}>{label}</Text>
			<View style={styles.monthArrows}>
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
		</View>
	);
}
