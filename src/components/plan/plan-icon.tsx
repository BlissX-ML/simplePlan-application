import { Image } from 'react-native';
import type { PlanIconProps } from '@/type/plan';
import { styles } from './styles';

// SVG 原文件与透明 PNG 都在 assets/icons，按名称替换即可。
const icons = {
	sort: require('@/assets/icons/plan-sort.png'),
	grip: require('@/assets/icons/plan-grip.png'),
	up: require('@/assets/icons/plan-up.png'),
	down: require('@/assets/icons/plan-down.png'),
};

export function PlanIcon({ name, color = '#687d98' }: PlanIconProps) {
	return (
		<Image
			source={icons[name]}
			tintColor={color}
			style={styles.actionIcon}
			accessible={false}
		/>
	);
}
