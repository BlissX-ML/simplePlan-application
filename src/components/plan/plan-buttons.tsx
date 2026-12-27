import { Icon } from '@/components/sky';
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
				<Icon
					name="add"
					size={20}
					color="white"
				/>
				<Text style={styles.addIcon}>添加计划</Text>
			</Pressable>
		</View>
	);
}
