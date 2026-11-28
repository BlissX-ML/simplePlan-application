import { Text, View } from 'react-native';

import { currentDateStyles as styles } from './styles';
import { displayCurrentDate } from '@/utils/date';

export function CurrentDateCard() {
	return (
		<View style={styles.card}>
			<Text style={styles.title}>{displayCurrentDate()}</Text>
		</View>
	);
}
