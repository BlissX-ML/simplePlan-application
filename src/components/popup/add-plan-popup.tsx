import { useState } from 'react';
import dayjs from 'dayjs';
import { Dropdown } from 'react-native-element-dropdown';
import { Keyboard, Text, TextInput, View } from 'react-native';
import { planTabs } from '@/constants/plan';
import { usePlanStore } from '@/stores/plan';
import type { PlanTab } from '@/type/plan';
import { PlanDateInput } from './plan-date-input';
import { Popup } from './popup';
import { styles } from './styles';

type Props = {
	initialCategory: PlanTab;
	initialDate: string;
	onSave: (category: PlanTab, date: string) => void;
	onClose: () => void;
};

export function AddPlanPopup({
	initialCategory,
	initialDate,
	onSave,
	onClose,
}: Props) {
	const addPlan = usePlanStore((state) => state.addPlan);
	const planNames = usePlanStore((state) => state.planNames);
	const [category, setCategory] = useState(initialCategory);
	const [date, setDate] = useState(initialDate);
	const [title, setTitle] = useState('');
	const [notes, setNotes] = useState('');
	const [error, setError] = useState('');
	const dateLabel = {
		daily: '日期',
		monthly: '月份',
		yearly: '年份',
		life: '预计达成年份',
	}[category];

	function savePlan() {
		const selected = dayjs(date);
		const period =
			category === 'monthly' ? 'month' : category === 'yearly' ? 'year' : 'day';
		const life = category === 'life';
		const message = addPlan({
			category,
			customCategoryName: '',
			title,
			notes,
			startDate: life ? null : selected.startOf(period).format('YYYY-MM-DD'),
			endDate: life ? null : selected.endOf(period).format('YYYY-MM-DD'),
			targetYear: life ? selected.year() : undefined,
			period: period === 'day' ? undefined : period,
		});
		if (message) setError(message);
		else onSave(category, date);
	}

	return (
		<Popup
			title="添加计划"
			onClose={onClose}
			onConfirm={savePlan}
			confirmText="保存"
		>
			<View style={styles.field}>
				<Text style={styles.label}>计划类型 *</Text>
				<Dropdown
					data={planTabs.map(({ value }) => ({
						value,
						label: planNames[value],
					}))}
					labelField="label"
					valueField="value"
					value={category}
					onChange={(item) => setCategory(item.value)}
					onFocus={Keyboard.dismiss}
					dropdownPosition="bottom"
					maxHeight={240}
					style={styles.dropdown}
					containerStyle={styles.dropdownList}
					selectedTextStyle={styles.dropdownText}
					itemTextStyle={styles.dropdownText}
					itemContainerStyle={styles.dropdownItem}
					activeColor="#edf2f9"
					accessibilityLabel="计划类型"
				/>
			</View>
			<View style={styles.field}>
				<Text style={styles.label}>{dateLabel} *</Text>
				<PlanDateInput
					category={category}
					value={date}
					onChange={setDate}
				/>
			</View>
			<View style={styles.field}>
				<Text style={styles.label}>计划标题 *</Text>
				<TextInput
					value={title}
					onChangeText={(value) => {
						setTitle(value);
						setError('');
					}}
					placeholder="写下你想完成的事"
					maxLength={200}
					style={styles.input}
					accessibilityLabel="计划标题"
				/>
			</View>
			<View style={styles.field}>
				<Text style={styles.label}>备注（选填）</Text>
				<TextInput
					value={notes}
					onChangeText={setNotes}
					placeholder="补充细节、下一步或完成标准"
					multiline
					maxLength={1000}
					style={[styles.input, styles.textarea]}
					accessibilityLabel="备注"
				/>
			</View>
			{error ? (
				<Text
					accessibilityRole="alert"
					style={styles.error}
				>
					{error}
				</Text>
			) : null}
		</Popup>
	);
}
