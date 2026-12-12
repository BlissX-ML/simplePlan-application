import { useRef, useState, type ComponentRef } from 'react';
import dayjs from 'dayjs';
import {
	Keyboard,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { DateInputProps } from '@/type/popup';
import { Popup } from './popup';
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

const ROW_HEIGHT = 42;

function NumberWheel({
	from,
	to,
	value,
	unit,
	onChange,
}: {
	from: number;
	to: number;
	value: number;
	unit: string;
	onChange: (value: number) => void;
}) {
	const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
	const [initialOffset] = useState(() => ({
		x: 0,
		y: (value - from) * ROW_HEIGHT,
	}));
	const numbers = Array.from(
		{ length: to - from + 1 },
		(_, index) => from + index,
	);
	return (
		<View style={wheelStyles.column}>
			<View
				pointerEvents="none"
				style={wheelStyles.selection}
			/>
			<ScrollView
				ref={scroll}
				contentOffset={initialOffset}
				contentContainerStyle={wheelStyles.rows}
				snapToInterval={ROW_HEIGHT}
				decelerationRate="fast"
				showsVerticalScrollIndicator={false}
				nestedScrollEnabled
				scrollEventThrottle={32}
				onScroll={({ nativeEvent }) => {
					const number = Math.max(
						from,
						Math.min(
							to,
							from + Math.round(nativeEvent.contentOffset.y / ROW_HEIGHT),
						),
					);
					if (number !== value) onChange(number);
				}}
			>
				{numbers.map((number) => (
					<Pressable
						key={number}
						style={wheelStyles.row}
						accessibilityRole="button"
						accessibilityLabel={`${number}${unit}`}
						accessibilityState={{ selected: number === value }}
						onPress={() => {
							onChange(number);
							scroll.current?.scrollTo({
								y: (number - from) * ROW_HEIGHT,
								animated: false,
							});
						}}
					>
						<Text
							style={[
								wheelStyles.number,
								number === value && wheelStyles.selected,
							]}
						>
							{number}
							{unit}
						</Text>
					</Pressable>
				))}
			</ScrollView>
		</View>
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
	const [year, setYear] = useState(date.year());
	const [month, setMonth] = useState(date.month() + 1);
	const [day, setDay] = useState(date.date());
	const first = dayjs(`${year}-01-01`).month(month - 1);
	const days = first.daysInMonth();
	const selectedDay = Math.min(day, days);

	return (
		<Popup
			title={title}
			onClose={onClose}
			onConfirm={() => onConfirm(first.date(selectedDay).format('YYYY-MM-DD'))}
			autoHeight
			scroll={false}
		>
			<View style={wheelStyles.wheels}>
				<NumberWheel
					from={MIN_YEAR}
					to={MAX_YEAR}
					value={year}
					unit="年"
					onChange={setYear}
				/>
				<NumberWheel
					from={1}
					to={12}
					value={month}
					unit="月"
					onChange={setMonth}
				/>
				<NumberWheel
					key={days}
					from={1}
					to={days}
					value={selectedDay}
					unit="日"
					onChange={setDay}
				/>
			</View>
		</Popup>
	);
}

const wheelStyles = StyleSheet.create({
	wheels: { flexDirection: 'row', gap: 6, marginBottom: 14 },
	column: { flex: 1, height: ROW_HEIGHT * 5 },
	rows: { paddingVertical: ROW_HEIGHT * 2 },
	row: { height: ROW_HEIGHT, alignItems: 'center', justifyContent: 'center' },
	selection: {
		position: 'absolute',
		top: ROW_HEIGHT * 2,
		left: 0,
		right: 0,
		height: ROW_HEIGHT,
		backgroundColor: '#edf2f9',
		borderRadius: 6,
	},
	number: { fontSize: 15, color: '#687282' },
	selected: { fontWeight: '700', color: '#263e60' },
});
