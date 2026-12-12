import { Pressable, Text, View } from 'react-native';
import type { PlanButtonsProps } from '@/type/plan';
import { styles } from './styles';

export function PlanButtons({ onAdd }: PlanButtonsProps) {
	return (
		<View style={styles.floatingActions}>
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
