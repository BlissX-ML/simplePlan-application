import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from '@/styles/month-selector';


export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;
const months = Array.from({ length: 12 }, (_, index) => index + 1);

type Props = {
	year: number;
	month: number;
	onConfirm: (year: number, month: number) => void;
	onClose: () => void;
};

// 仅打开时挂载，先修改草稿，点确认才更新日历。
export function MonthSelector({ year, month, onConfirm, onClose }: Props) {
	const [draftYear, setDraftYear] = useState(year);
	const [draftMonth, setDraftMonth] = useState(month);
	const [mode, setMode] = useState<'year' | 'month'>('month');
	const [yearStart, setYearStart] = useState(MIN_YEAR + Math.floor((year - MIN_YEAR) / 12) * 12);
	const insets = useSafeAreaInsets();
	const years = Array.from({ length: 12 }, (_, index) => yearStart + index);
	const values = mode === 'month' ? months : years;
	const rows = Array.from({ length: 4 }, (_, index) => values.slice(index * 3, index * 3 + 3));
	const previousDisabled = mode === 'month' ? draftYear <= MIN_YEAR : yearStart <= MIN_YEAR;
	const nextDisabled = mode === 'month' ? draftYear >= MAX_YEAR : yearStart + 12 > MAX_YEAR;

	function shift(direction: number) {
		if (mode === 'year') {
			setYearStart((start) => start + direction * 12);
		} else {
			setDraftYear((value) => value + direction);
		}
	}

	function showYears() {
		setYearStart(MIN_YEAR + Math.floor((draftYear - MIN_YEAR) / 12) * 12);
		setMode('year');
	}

	return (
		<Modal
			transparent
			statusBarTranslucent
			animationType="fade"
			onRequestClose={onClose}
		>
			<View style={styles.overlay}>
				<Pressable
					style={styles.backdrop}
					onPress={onClose}
					accessibilityRole="button"
					accessibilityLabel="关闭年月选择"
				/>
				<View
					style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 20) }]}
					accessibilityViewIsModal
				>
					<View style={styles.handle} />
					<View style={styles.header}>
						<Text style={styles.title}>选择年月</Text>
						<Pressable
							onPress={onClose}
							accessibilityRole="button"
							style={styles.cancelButton}
						>
							<Text style={styles.secondaryText}>取消</Text>
						</Pressable>
					</View>
					<View style={styles.header}>
						<Pressable
							onPress={() => shift(-1)}
							disabled={previousDisabled}
							accessibilityRole="button"
							accessibilityLabel={mode === 'year' ? '上一组年份' : '上一年'}
							style={[styles.arrowButton, previousDisabled && styles.disabled]}
						>
							<View style={styles.arrowLeft} />
						</Pressable>
						<Pressable
							onPress={showYears}
							accessibilityRole="button"
							accessibilityLabel="选择年份"
							style={styles.yearButton}
						>
							<Text style={styles.yearText}>{mode === 'year' ? `${yearStart} — ${Math.min(yearStart + 11, MAX_YEAR)}` : `${draftYear}年 ▾`}</Text>
						</Pressable>
						<Pressable
							onPress={() => shift(1)}
							disabled={nextDisabled}
							accessibilityRole="button"
							accessibilityLabel={mode === 'year' ? '下一组年份' : '下一年'}
							style={[styles.arrowButton, nextDisabled && styles.disabled]}
						>
							<View style={styles.arrowRight} />
						</Pressable>
					</View>
					<View style={styles.grid}>
						{rows.map((row, rowIndex) => (
							<View
								key={rowIndex}
								style={styles.row}
							>
								{row.map((value) => {
									const selected = value === (mode === 'month' ? draftMonth : draftYear);
									const disabled = mode === 'year' && value > MAX_YEAR;
									return (
										<Pressable
											key={value}
											disabled={disabled}
											onPress={() => {
												if (mode === 'year') {
													setDraftYear(value);
													setMode('month');
												} else {
													setDraftMonth(value);
												}
											}}
											accessibilityRole="button"
											accessibilityLabel={`${value}${mode === 'month' ? '月' : '年'}`}
											accessibilityState={{ selected, disabled }}
											style={[styles.option, selected && styles.selectedOption, disabled && styles.disabled]}
										>
											<Text style={[styles.optionText, selected && styles.selectedText]}>{value}{mode === 'month' ? '月' : ''}</Text>
										</Pressable>
									);
								})}
							</View>
						))}
					</View>
					<Pressable
						onPress={() => onConfirm(draftYear, draftMonth)}
						accessibilityRole="button"
						style={styles.confirmButton}
					>
						<Text style={styles.confirmText}>确定</Text>
					</Pressable>
				</View>
			</View>
		</Modal>
	);
}
