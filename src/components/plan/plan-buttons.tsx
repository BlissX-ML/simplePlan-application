import { Pressable, Text, View } from 'react-native';
import { usePlanStore } from '@/stores/plan';
import { getCurrentDate } from '@/utils/date';
import { getDateKey } from '@/utils/plan-date';
import type { PlanButtonsProps } from '@/type/plan';
import { styles } from './styles';

// 计划页右下角的两个按钮：添加计划、回到今天。
export function PlanButtons({ onAdd }: PlanButtonsProps) {
	const store = usePlanStore();
	const isToday = getDateKey(store.planDate) === getDateKey(getCurrentDate());
	return (
		<View style={styles.floatingActions}>
			{!isToday ? (
				<Pressable
					onPress={() => store.setPlanDate(getCurrentDate())}
					style={styles.backTodayButton}
					accessibilityRole="button"
				>
					<Text style={styles.backTodayText}>回到今天</Text>
				</Pressable>
			) : null}
			<Pressable
				onPress={onAdd}
				style={styles.addButton}
				accessibilityRole="button"
				accessibilityLabel="添加计划"
			>
				<Text style={styles.addIcon}>＋</Text>
			</Pressable>
		</View>
	);
}
