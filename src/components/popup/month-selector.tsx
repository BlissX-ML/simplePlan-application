import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_YEAR, MAX_YEAR } from '@/constants/date';
import type { MonthSelectorMode, MonthSelectorProps } from '@/type/home';
import { Popup } from './popup';
import { monthStyles as styles } from './styles';

const months = Array.from({ length: 12 }, (_, index) => index + 1);

// 首页切换年月的弹窗：只改草稿，确认后再更新日历。
export function MonthSelector({
	year,
	month,
	onConfirm,
	onClose,
	yearOnly = false,
}: MonthSelectorProps & { yearOnly?: boolean }) {
	const [draftYear, setDraftYear] = useState(year);
	const [draftMonth, setDraftMonth] = useState(month);
	const [mode, setMode] = useState<MonthSelectorMode>(
		yearOnly ? 'year' : 'month',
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
		mode === 'month' ? draftYear <= MIN_YEAR : yearStart <= MIN_YEAR;
	const nextDisabled =
		mode === 'month' ? draftYear >= MAX_YEAR : yearStart + 12 > MAX_YEAR;

	// 月份模式切上一年/下一年，年份模式切上一组/下一组年份。
	function moveYear(direction: number) {
		if (mode === 'year') setYearStart(yearStart + direction * 12);
		else setDraftYear(draftYear + direction);
	}

	function showYears() {
		setYearStart(MIN_YEAR + Math.floor((draftYear - MIN_YEAR) / 12) * 12);
		setMode('year');
	}

	function selectValue(value: number) {
		if (mode === 'year') {
			setDraftYear(value);
			if (!yearOnly) setMode('month');
		} else setDraftMonth(value);
	}

	return (
		<Popup
			title={yearOnly ? '选择年份' : '选择年月'}
			onClose={onClose}
			onConfirm={() => onConfirm(draftYear, draftMonth)}
		>
			<View style={styles.header}>
				<Pressable
					onPress={() => moveYear(-1)}
					disabled={previousDisabled}
					accessibilityRole="button"
					accessibilityLabel={mode === 'year' ? '上一组年份' : '上一年'}
					style={[styles.arrowButton, previousDisabled && styles.disabled]}
				>
					<View style={styles.arrowLeft} />
				</Pressable>
				<Pressable
					onPress={showYears}
					disabled={yearOnly}
					accessibilityRole="button"
					accessibilityLabel="选择年份"
					style={styles.yearButton}
				>
					<Text style={styles.yearText}>
						{mode === 'year'
							? `${yearStart} — ${Math.min(yearStart + 11, MAX_YEAR)}`
							: `${draftYear}年`}
					</Text>
				</Pressable>
				<Pressable
					onPress={() => moveYear(1)}
					disabled={nextDisabled}
					accessibilityRole="button"
					accessibilityLabel={mode === 'year' ? '下一组年份' : '下一年'}
					style={[styles.arrowButton, nextDisabled && styles.disabled]}
				>
					<View style={styles.arrowRight} />
				</Pressable>
			</View>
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
										style={[styles.optionText, selected && styles.selectedText]}
									>
										{value}
										{mode === 'month' ? '月' : ''}
									</Text>
								</Pressable>
							);
						})}
					</View>
				))}
			</View>
		</Popup>
	);
}
