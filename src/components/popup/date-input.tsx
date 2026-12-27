import { useState } from 'react';
import dayjs from 'dayjs';
import { Keyboard, Pressable, Text } from 'react-native';
import { MonthSelector } from './month-selector';
import type { DateInputProps } from '@/type/popup';

import { styles } from './styles';

export function DateInput({ value, label, onChange }: DateInputProps) {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Pressable
				onPress={() => {
					Keyboard.dismiss();
					setOpen(true);
				}}
				style={styles.dateInput}
				accessibilityRole="button"
				accessibilityLabel={label}
			>
				<Text style={styles.dateText}>
					{dayjs(value).format('YYYY年M月D日')}
				</Text>
			</Pressable>
			{open ? (
				<DatePickerPopup
					value={value}
					title={label}
					onClose={() => setOpen(false)}
					onConfirm={(date) => {
						onChange(date);
						setOpen(false);
					}}
				/>
			) : null}
		</>
	);
}

export function DatePickerPopup({
	value,
	title,
	onClose,
	onConfirm,
}: {
	value: string;
	title: string;
	onClose: () => void;
	onConfirm: (date: string) => void;
}) {
	const date = dayjs(value);
	return (
		<MonthSelector
			title={title}
			year={date.year()}
			month={date.month() + 1}
			day={date.date()}
			onClose={onClose}
			onConfirm={(year, month, day) =>
				onConfirm(dayjs(new Date(year, month - 1, day)).format('YYYY-MM-DD'))
			}
		/>
	);
}
