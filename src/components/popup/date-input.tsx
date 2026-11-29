import { useState } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import DateTimePicker, { useDefaultStyles } from 'react-native-ui-datepicker';
import { Keyboard, Pressable, Text } from 'react-native';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { DateInputProps } from '@/type/popup';
import { Popup } from './popup';
import { styles } from './styles';

// 三端使用同一个现成日期组件，中文不再取决于手机或浏览器语言。
export function DateInput({ value, label, onChange }: DateInputProps) {
	const [showDate, setShowDate] = useState(false);
	const [draftDate, setDraftDate] = useState(value);
	const calendarStyles = useDefaultStyles();

	// 打开时复制当前值，取消选择不会改变表单。
	function openDate() {
		Keyboard.dismiss();
		setDraftDate(value);
		setShowDate(true);
	}

	function saveDate() {
		onChange(draftDate);
		setShowDate(false);
	}

	return (
		<>
			<Pressable
				onPress={openDate}
				style={styles.dateInput}
				accessibilityRole="button"
				accessibilityLabel={label}
			>
				<Text style={styles.dateText}>
					{dayjs(value).format('YYYY年M月D日')}
				</Text>
			</Pressable>
			{showDate ? (
				<Popup
					title={label}
					onClose={() => setShowDate(false)}
					onConfirm={saveDate}
					autoHeight
				>
					<DateTimePicker
						mode="single"
						locale="zh-cn"
						firstDayOfWeek={1}
						weekdaysFormat="short"
						date={draftDate}
						minDate={`${MIN_YEAR}-01-01`}
						maxDate={`${MAX_YEAR}-12-31`}
						onChange={({ date }) => {
							if (date) setDraftDate(dayjs(date).format('YYYY-MM-DD'));
						}}
						styles={{
							...calendarStyles,
							selected: styles.selectedDay,
							selected_label: styles.selectedDayText,
							today: styles.today,
						}}
					/>
				</Popup>
			) : null}
		</>
	);
}
