import { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Calendar } from '@/components/date/calendar';
import { DatePickerPopup } from '@/components/popup/date-input';
import { SkyHeader } from '@/components/sky';
import { useAccountStore } from '@/stores/account';
import { usePlanStore } from '@/stores/plan';
import { styles } from '@/styles';
import type { CalendarDate } from '@/type/home';
import { getCurrentDate } from '@/utils/date';
import { getDateKey } from '@/utils/plan-date';

export default function HomeScreen() {
	const nickname = useAccountStore((s) => s.session?.profile.nickname);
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
			<ScrollView
				decelerationRate={0.9}
				bounces={false}
				overScrollMode="never"
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
			>
				<SkyHeader
					home
					nickname={nickname}
				/>
				<Calendar
					onPick={() => setDatePickerOpen(true)}
					date={date}
					onChange={changeDate}
				/>
			</ScrollView>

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
