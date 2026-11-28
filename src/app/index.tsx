import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from '@/styles/home';

import { MAX_YEAR, MIN_YEAR, MonthSelector } from '@/components/date/month-selector';
import { displayCurrentDate, changeDateMonth, getCurrentDate, getMonthDays, weeks } from '@/utils/date';

export default function HomeScreen() {
	const [date, setDate] = useState(() => getCurrentDate());
	const [selectorOpen, setSelectorOpen] = useState(false);
	
	const today = getCurrentDate();
	const days = getMonthDays(date.year, date.month);
	const rows = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));

	function changeMonth(year: number, month: number) {
		setDate((current) => changeDateMonth(current, year, month));
	}

	function shiftMonth(offset: number) {
		const next = new Date(date.year, date.month - 1 + offset, 1);
		if (next.getFullYear() < MIN_YEAR || next.getFullYear() > MAX_YEAR) return;
		changeMonth(next.getFullYear(), next.getMonth() + 1);
	}

	function backToToday() {
		setDate(getCurrentDate());
	}

	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScrollView
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
			>
				<View style={styles.card}>
					<Text style={styles.title}>{displayCurrentDate()}</Text>
				</View>
					
				{/* 当天日期与月份导航。 */}
				<View style={styles.calendar}>
					<View style={styles.monthNavigation}>
						<Pressable
							onPress={() => shiftMonth(-1)}
							disabled={date.year === MIN_YEAR && date.month === 1}
							accessibilityRole="button"
							accessibilityLabel="上一个月"
							style={[styles.arrowButton, date.year === MIN_YEAR && date.month === 1 && styles.disabled]}
						>
							<View style={styles.arrowLeft} />
						</Pressable>
						<View style={styles.monthEdit}>
							<Pressable
								style={styles.button}
								onPress={backToToday}
								accessibilityRole="button"
							>
								<Text style={styles.buttonText}>回到今天</Text>
							</Pressable>
							<Pressable
								onPress={() => setSelectorOpen(true)}
								accessibilityRole="button"
								accessibilityLabel="选择年月"
								style={styles.button}
							>
								<Text style={styles.buttonText}>
									{date.year}年{date.month}月
								</Text>
							</Pressable>
						</View>
						<Pressable
							onPress={() => shiftMonth(1)}
							disabled={date.year === MAX_YEAR && date.month === 12}
							accessibilityRole="button"
							accessibilityLabel="下一个月"
							style={[styles.arrowButton, date.year === MAX_YEAR && date.month === 12 && styles.disabled]}
						>
							<View style={styles.arrowRight} />
						</Pressable>
					</View>
					<View>
						<View style={styles.row}>
							{weeks.map((week) => (
								<View
									key={week}
									style={styles.cell}
								>
									<Text style={styles.weekLabel}>{week}</Text>
								</View>
							))}
						</View>
						{rows.map((row, rowIndex) => (
							<View
								key={rowIndex}
								style={styles.row}
							>
								{row.map((day, columnIndex) => (
									<View
										key={columnIndex}
										style={styles.cell}
									>
										{day !== null ? (
											<Pressable
												onPress={() => setDate(getCurrentDate(new Date(date.year, date.month - 1, day)))}
												accessibilityRole="button"
												accessibilityLabel={`${date.year}年${date.month}月${day}日`}
												accessibilityState={{ selected: date.date === day }}
												style={[
													styles.dayButton,
													date.year === today.year && date.month === today.month && day === today.date && styles.todayButton,
													date.date === day && styles.selectedDay,
												]}
											>
												<Text style={[styles.dayText, date.date === day && styles.selectedDayText]}>{day}</Text>
											</Pressable>
										) : null}
									</View>
								))}
							</View>
						))}
					</View>
				</View>

				{/* 任务列表位置 */}
				<View />
				{/* 图标弹窗位置 */}
				<View />
			</ScrollView>
			{selectorOpen ? (
				<MonthSelector
					year={date.year}
					month={date.month}
					onClose={() => setSelectorOpen(false)}
					onConfirm={(year, month) => {
						changeMonth(year, month);
						setSelectorOpen(false);
					}}
				/>
			) : null}
		</SafeAreaView>
	);
}
