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
	const today = getCurrentDate();
	const hour = (new Date().getUTCHours() + 8) % 24;
	const hello =
		hour < 6
			? '夜深了'
			: hour < 11
				? '早上好'
				: hour < 14
					? '中午好'
					: hour < 18
						? '下午好'
						: '晚上好';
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
			edges={['left', 'right']}
		>
			<ScrollView
				decelerationRate={0.9}
				bounces={false}
				overScrollMode="never"
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
			>
				<SkyHeader
					title={nickname ? hello + '，' + nickname : hello}
					subtitle={
						today.month +
						' 月 ' +
						today.date +
						' 日   星期' +
						'一二三四五六日'[today.day]
					}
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
