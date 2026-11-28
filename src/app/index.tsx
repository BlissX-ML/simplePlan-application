import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Calendar } from '@/components/date/calendar';
import { CurrentDateCard } from '@/components/date/current-date-card';
import { styles } from '@/components/home/home.styles';
import { getCurrentDate } from '@/utils/date';

export default function HomeScreen() {
	const [date, setDate] = useState(() => getCurrentDate());

	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScrollView
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
			>
				<CurrentDateCard />

				{/* 当天日期与月份导航。 */}
				<Calendar
					date={date}
					onChange={setDate}
				/>

				{/* 任务列表位置 */}
				<View />
				{/* 图标弹窗位置 */}
				<View />
			</ScrollView>
		</SafeAreaView>
	);
}
