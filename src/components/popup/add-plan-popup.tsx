import { useState } from 'react';
import { Dropdown } from 'react-native-element-dropdown';
import { Keyboard, Text, TextInput, View } from 'react-native';
import { listType } from '@/constants/plan';
import { usePlanStore } from '@/stores/plan';
import { getDateKey, getDefaultPlanEnd } from '@/utils/plan-date';
import type { PlanCategory } from '@/type/plan';
import type { AddPlanPopupProps } from '@/type/popup';
import { DateInput } from './date-input';
import { Popup } from './popup';
import { styles } from './styles';

export function AddPlanPopup({ onClose }: AddPlanPopupProps) {
	const store = usePlanStore();
	const [category, setCategory] = useState<PlanCategory>('daily');
	const [customName, setCustomName] = useState('');
	const [title, setTitle] = useState('');
	const [startDate, setStartDate] = useState(() => getDateKey(store.planDate));
	const [endDate, setEndDate] = useState(() => getDateKey(store.planDate));
	const [error, setError] = useState('');

	// 换分类时，给结束日期一个符合该分类的默认值。
	function changeCategory(value: PlanCategory) {
		setCategory(value);
		setEndDate(getDefaultPlanEnd(value, startDate));
		setError('');
	}

	// 每日计划的起止日期相同；其他分类不能让结束日期早于开始日期。
	function changeStartDate(value: string) {
		setStartDate(value);
		if (category === 'daily' || endDate < value) setEndDate(value);
		setError('');
	}

	// 收集表单交给 store 校验和保存，有错误就显示在表单下面。
	function savePlan() {
		const message = store.addPlan({
			category,
			customCategoryName: customName,
			title,
			startDate: category === 'life' ? null : startDate,
			endDate: category === 'life' ? null : endDate,
		});
		if (message) setError(message);
		else onClose();
	}

	return (
		<Popup
			title="添加计划"
			onClose={onClose}
			onConfirm={savePlan}
			topGap={150}
		>
			<View style={styles.field}>
				<Text style={styles.label}>计划类别</Text>
				<Dropdown
					data={[...listType]}
					labelField="label"
					valueField="value"
					value={category}
					onChange={(item) => changeCategory(item.value)}
					onFocus={Keyboard.dismiss}
					mode="default"
					dropdownPosition="bottom"
					maxHeight={240}
					style={styles.dropdown}
					containerStyle={styles.dropdownList}
					selectedTextStyle={styles.dropdownText}
					itemTextStyle={styles.dropdownText}
					itemContainerStyle={styles.dropdownItem}
					activeColor="#edf2f9"
					accessibilityLabel="计划类别"
				/>
			</View>
			{category === 'custom' ? (
				<View style={styles.field}>
					<Text style={styles.label}>自定义分类名称</Text>
					<TextInput
						value={customName}
						onChangeText={setCustomName}
						placeholder="例如：旅行计划"
						maxLength={20}
						style={styles.input}
						accessibilityLabel="自定义分类名称"
					/>
				</View>
			) : null}
			<View style={styles.field}>
				<Text style={styles.label}>计划内容</Text>
				<TextInput
					value={title}
					onChangeText={setTitle}
					placeholder="写下你想完成的事"
					multiline
					maxLength={200}
					style={[styles.input, styles.textarea]}
					accessibilityLabel="计划内容"
				/>
			</View>
			<View style={styles.field}>
				<Text style={styles.label}>生效时间</Text>
				{category === 'life' ? (
					<View style={styles.life}>
						<Text style={styles.infinity}>∞</Text>
						<Text style={styles.hint}>人生不限期</Text>
					</View>
				) : (
					<View style={styles.dateRow}>
						<View style={styles.dateColumn}>
							{category !== 'daily' ? (
								<Text style={styles.hint}>开始日期</Text>
							) : null}
							<DateInput
								value={startDate}
								label="选择开始日期"
								onChange={changeStartDate}
							/>
						</View>
						{category !== 'daily' ? (
							<View style={styles.dateColumn}>
								<Text style={styles.hint}>结束日期</Text>
								<DateInput
									value={endDate}
									label="选择结束日期"
									onChange={setEndDate}
								/>
							</View>
						) : null}
					</View>
				)}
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
