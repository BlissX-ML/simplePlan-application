import { CalendarGrid } from '@/components/date/calendar-grid';
import { getCurrentDate } from '@/utils/date';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { MonthSelectorMode, MonthSelectorProps } from '@/type/home';
import { Popup } from './popup';
import { monthStyles as styles } from './styles';

const months = Array.from({ length: 12 }, (_, index) => index + 1);

const monthNames = '一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ');
export function MonthSelector({
	year,
	month,
	onConfirm,
	onClose,
	yearOnly = false,
	day,
	title,
}: MonthSelectorProps) {
	const [draftYear, setDraftYear] = useState(year);
	const [draftMonth, setDraftMonth] = useState(month);
	const [draftDay, setDraftDay] = useState(day ?? 1);
	const validDay = Math.min(
		draftDay,
		new Date(draftYear, draftMonth, 0).getDate(),
	);
	const [mode, setMode] = useState<MonthSelectorMode>(
		yearOnly ? 'year' : day ? 'day' : 'month',
	);
	const [yearStart, setYearStart] = useState(
		MIN_YEAR + Math.floor((year - MIN_YEAR) / 12) * 12,
	);
	const years = Array.from({ length: 12 }, (_, index) => yearStart + index);
	const values = mode === 'month' ? months : years;
	const rows = [
		values.slice(0, 3),
		values.slice(3, 6),
		values.slice(6, 9),
		values.slice(9, 12),
	];
	const previousDisabled =
		mode === 'day'
			? draftYear === MIN_YEAR && draftMonth === 1
			: mode === 'month'
				? draftYear <= MIN_YEAR
				: yearStart <= MIN_YEAR;
	const nextDisabled =
		mode === 'day'
			? draftYear === MAX_YEAR && draftMonth === 12
			: mode === 'month'
				? draftYear >= MAX_YEAR
				: yearStart + 12 > MAX_YEAR;

	function movePage(direction: number) {
		if (mode === 'year') setYearStart(yearStart + direction * 12);
		else if (mode === 'day') {
			const next = new Date(draftYear, draftMonth - 1 + direction, 1);
			setDraftMonth(next.getMonth() + 1);
			setDraftYear(next.getFullYear());
		} else setDraftYear(draftYear + direction);
	}

	function showYears() {
		setYearStart(MIN_YEAR + Math.floor((draftYear - MIN_YEAR) / 12) * 12);
		setMode('year');
	}

	function selectValue(value: number) {
		if (mode === 'year') {
			setDraftYear(value);
			if (!yearOnly) setMode('month');
		} else {
			setDraftMonth(value);
			if (day) setMode('day');
		}
	}

	return (
		<Popup
			autoHeight
			title={title ?? (yearOnly ? '选择年份' : '选择年月')}
			onClose={onClose}
			onConfirm={() => onConfirm(draftYear, draftMonth, validDay)}
		>
			<View style={styles.header}>
				<Pressable
					onPress={() => movePage(-1)}
					disabled={previousDisabled}
					accessibilityRole="button"
					accessibilityLabel={
						mode === 'year'
							? '上一组年份'
							: mode === 'day'
								? '上个月'
								: '上一年'
					}
					style={[styles.arrowButton, previousDisabled && styles.disabled]}
				>
					<View style={styles.arrowLeft} />
				</Pressable>
				<Pressable
					onPress={mode === 'day' ? () => setMode('month') : showYears}
					disabled={yearOnly}
					accessibilityRole="button"
					accessibilityLabel={mode === 'day' ? '选择月份' : '选择年份'}
					style={styles.yearButton}
				>
					<Text style={styles.yearText}>
						{mode === 'year'
							? `${yearStart} ～ ${Math.min(yearStart + 11, MAX_YEAR)}`
							: mode === 'day'
								? `${draftYear}年${draftMonth}月`
								: `${draftYear}年`}
					</Text>
				</Pressable>
				<Pressable
					onPress={() => movePage(1)}
					disabled={nextDisabled}
					accessibilityRole="button"
					accessibilityLabel={
						mode === 'year'
							? '下一组年份'
							: mode === 'day'
								? '下个月'
								: '下一年'
					}
					style={[styles.arrowButton, nextDisabled && styles.disabled]}
				>
					<View style={styles.arrowRight} />
				</Pressable>
			</View>
			{mode === 'day' ? (
				<CalendarGrid
					date={getCurrentDate(new Date(draftYear, draftMonth - 1, validDay))}
					onChange={(selected) => setDraftDay(selected.date)}
				/>
			) : (
				<View style={styles.grid}>
					{rows.map((row, index) => (
						<View
							key={index}
							style={styles.row}
						>
							{row.map((value) => {
								const selected =
									value === (mode === 'month' ? draftMonth : draftYear);
								const disabled = mode === 'year' && value > MAX_YEAR;
								return (
									<Pressable
										key={value}
										disabled={disabled}
										onPress={() => selectValue(value)}
										accessibilityRole="button"
										accessibilityState={{ selected, disabled }}
										style={[
											styles.option,
											selected && styles.selectedOption,
											disabled && styles.disabled,
										]}
									>
										<Text
											style={[
												styles.optionText,
												selected && styles.selectedText,
											]}
										>
											{mode === 'month' ? monthNames[value - 1] + '月' : value}
										</Text>
									</Pressable>
								);
							})}
						</View>
					))}
				</View>
			)}
		</Popup>
	);
}
