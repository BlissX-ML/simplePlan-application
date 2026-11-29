import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Calendar } from '@/components/date/calendar';
import { usePlanStore } from '@/stores/plan';
import { styles } from '@/styles';

export default function HomeScreen() {
	const date = usePlanStore((state) => state.selectedDate);
	const setDate = usePlanStore((state) => state.setSelectedDate);

	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScrollView
				decelerationRate={0.9}
				bounces={false}
				overScrollMode="never"
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
			>
				{/* 当天日期与月份导航。 */}
				<Calendar
					date={date}
					onChange={setDate}
				/>
			</ScrollView>
		</SafeAreaView>
	);
}
