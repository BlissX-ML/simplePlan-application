import { colors } from '@/constants/colors';
import { Icon } from '@/components/sky';
import { Pressable, Text, View } from 'react-native';

import { MAX_YEAR, MIN_YEAR } from '@/constants/date';
import type { CalendarToolbarProps } from '@/type/home';
import { toolbarStyles as styles } from './styles';

export function CalendarToolbar({
	date,
	shiftMonth,
	onToday,
	onPick,
}: CalendarToolbarProps & { onToday: () => void; onPick: () => void }) {
	const label = `${date.year} 年 ${date.month} 月`;
	return (
		<View style={styles.monthNavigation}>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="选择日期"
				onPress={onPick}
				style={{
					flexShrink: 1,
					flexDirection: 'row',
					gap: 5,
					alignItems: 'center',
					minHeight: 44,
				}}
			>
				<Text
					numberOfLines={1}
					adjustsFontSizeToFit
					style={[styles.yearMonthText, { flexShrink: 1 }]}
				>
					{label}
				</Text>
				<Icon
					name="down"
					size={15}
				/>
			</Pressable>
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
					accessibilityRole="button"
					onPress={onToday}
					hitSlop={5}
					style={{
						paddingVertical: 6,
						paddingHorizontal: 11,
					}}
				>
					<Text
						style={{ color: colors.accent, fontWeight: '700', fontSize: 14 }}
					>
						今天
					</Text>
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
