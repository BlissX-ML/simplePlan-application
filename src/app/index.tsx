import { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Calendar } from '@/components/date/calendar';
import { DatePickerPopup } from '@/components/popup/date-input';
import { ScreenMenu } from '@/components/screen-menu';
import { usePlanStore } from '@/stores/plan';
import { styles } from '@/styles';
import type { CalendarDate } from '@/type/home';
import { getCurrentDate } from '@/utils/date';
import { getDateKey } from '@/utils/plan-date';

export default function HomeScreen() {
	const date = usePlanStore((state) => state.selectedDate);
	const setDate = usePlanStore((state) => state.setSelectedDate);
	const setPlanDate = usePlanStore((state) => state.setPlanDate);
	const [datePickerOpen, setDatePickerOpen] = useState(false);

	function changeDate(value: CalendarDate) {
		setDate(value);
		setPlanDate(value);
	}

	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScreenMenu
				title={`${date.year}年${date.month}月${date.date}日`}
				onTitlePress={() => changeDate(getCurrentDate())}
				hint="点击顶部日期，可以回到今天。"
				right={[{ label: '选择日期', onPress: () => setDatePickerOpen(true) }]}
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
						onChange={changeDate}
					/>
				</ScrollView>
			</ScreenMenu>
			{datePickerOpen ? (
				<DatePickerPopup
					value={getDateKey(date)}
					title="选择日期"
					onClose={() => setDatePickerOpen(false)}
					onConfirm={(value) => {
						changeDate(getCurrentDate(new Date(`${value}T12:00:00`)));
						setDatePickerOpen(false);
					}}
				/>
			) : null}
		</SafeAreaView>
	);
}
