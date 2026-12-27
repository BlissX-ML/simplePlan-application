import { useState } from 'react';
import dayjs from 'dayjs';
import { Keyboard, Pressable, Text } from 'react-native';
import type { PlanTab } from '@/type/plan';
import { DateInput, DatePickerPopup } from './date-input';
import { MonthSelector } from './month-selector';
import { styles } from './styles';

type Props = {
	category: PlanTab;
	value: string;
	placeholder?: string;
	onChange: (value: string) => void;
};

export function PlanDateInput({
	category,
	value,
	placeholder,
	onChange,
}: Props) {
	const [open, setOpen] = useState(false);
	const date = dayjs(value);
	if (category === 'daily') {
		return (
			<DateInput
				value={value}
				label="选择日期"
				onChange={onChange}
			/>
		);
	}

	const monthly = category === 'monthly';
	const label = monthly ? '选择月份' : '选择年份';
	return (
		<>
			<Pressable
				onPress={() => {
					Keyboard.dismiss();
					setOpen(true);
				}}
				style={styles.dateInput}
				accessibilityRole="button"
				accessibilityHint={label}
			>
				<Text style={[styles.dateText, !!placeholder && styles.placeholder]}>
					{placeholder ?? date.format(monthly ? 'YYYY年M月' : 'YYYY年')}
				</Text>
			</Pressable>
			{open ? (
				<PlanDatePickerPopup
					category={category}
					value={value}
					onClose={() => setOpen(false)}
					onConfirm={(selected) => {
						onChange(selected);
						setOpen(false);
					}}
				/>
			) : null}
		</>
	);
}

export function PlanDatePickerPopup({
	category,
	value,
	onClose,
	onConfirm,
}: {
	category: PlanTab;
	value: string;
	onClose: () => void;
	onConfirm: (date: string) => void;
}) {
	if (category === 'daily') {
		return (
			<DatePickerPopup
				title="选择日期"
				value={value}
				onClose={onClose}
				onConfirm={onConfirm}
			/>
		);
	}

	const date = dayjs(value);
	const monthly = category === 'monthly';
	return (
		<MonthSelector
			year={date.year()}
			month={date.month() + 1}
			yearOnly={!monthly}
			onClose={onClose}
			onConfirm={(year, month) => {
				onConfirm(
					dayjs(`${year}-01-01`)
						.month(monthly ? month - 1 : 0)
						.format('YYYY-MM-DD'),
				);
			}}
		/>
	);
}
