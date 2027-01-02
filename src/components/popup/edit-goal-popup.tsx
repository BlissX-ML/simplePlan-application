import { TrackingFields, useTracking } from './tracking';
import { DeletePlan } from './delete-plan';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { planStatusLabels } from '@/constants/plan';
import { usePlanStore } from '@/stores/plan';
import type { PlanStatus, Task } from '@/type/plan';
import { getCurrentDate } from '@/utils/date';
import { getDateKey } from '@/utils/plan-date';
import { DatePickerPopup } from './date-input';
import { PlanDateInput } from './plan-date-input';
import { Popup } from './popup';
import { styles } from './styles';

const statuses = (['pending', 'inProgress', 'completed'] as const).map(
	(value) => ({ value, label: planStatusLabels[value] }),
);
const dates = [
	{ key: 'startedOn', label: '开始日期' },
	{ key: 'completedOn', label: '完成日期' },
] as const;

export function EditGoalPopup({
	task,
	yearly,
	onClose,
}: {
	task: Task;
	yearly: boolean;
	onClose: () => void;
}) {
	const save = usePlanStore((state) => state.updateGoalDetails);
	const draft = useTracking(task.progress);
	const [title, setTitle] = useState(task.title);
	const [notes, setNotes] = useState(task.notes ?? '');
	const [status, setStatus] = useState<PlanStatus>(
		task.status ?? (task.completed ? 'completed' : 'pending'),
	);
	const [targetYear, setTargetYear] = useState(task.targetYear);
	const [datesDraft, setDatesDraft] = useState({
		startedOn: task.startedOn,
		completedOn: task.completedOn,
	});
	const [dateField, setDateField] = useState<(typeof dates)[number] | null>(
		null,
	);
	const [error, setError] = useState<string | null>(null);
	const today = getCurrentDate();

	return (
		<Popup
			title="编辑当前计划"
			onClose={onClose}
			confirmText="保存"
			disabled={!title.trim()}
			onConfirm={() => {
				if (draft.error) return setError(draft.error);
				const result = save(yearly ? 'yearly' : 'life', task.id, {
					title,
					progress: draft.progress,
					notes,
					...(yearly
						? draft.enabled
							? {}
							: { status, ...datesDraft }
						: { targetYear }),
				});
				if (result) setError(result);
				else onClose();
			}}
		>
			<View style={styles.field}>
				<Text style={styles.label}>计划名称 *</Text>
				<TextInput
					style={styles.input}
					accessibilityLabel="计划名称"
					value={title}
					onChangeText={setTitle}
					maxLength={200}
				/>
			</View>
			<View style={styles.field}>
				<Text style={styles.label}>说明</Text>
				<TextInput
					style={[styles.input, styles.textarea]}
					accessibilityLabel="说明"
					maxLength={1000}
					value={notes}
					onChangeText={setNotes}
					multiline
				/>
			</View>
			{yearly ? (
				draft.enabled ? (
					<Text style={styles.label}>状态随进度自动更新</Text>
				) : (
					<>
						<View style={styles.field}>
							<Text style={styles.label}>当前状态</Text>
							<Dropdown
								data={statuses}
								labelField="label"
								valueField="value"
								value={status}
								onChange={(item) => setStatus(item.value)}
								style={styles.dropdown}
								containerStyle={styles.dropdownList}
								selectedTextStyle={styles.dropdownText}
								itemTextStyle={styles.dropdownText}
								accessibilityLabel="当前状态"
							/>
						</View>
						{dates.map((field) => (
							<View
								key={field.key}
								style={styles.field}
							>
								<Text style={styles.label}>{field.label}</Text>
								<Pressable
									style={styles.dateInput}
									accessibilityRole="button"
									accessibilityLabel={field.label}
									onPress={() => setDateField(field)}
								>
									<Text
										style={[
											styles.dateText,
											!datesDraft[field.key] && styles.placeholder,
										]}
									>
										{datesDraft[field.key] ?? '选择日期'}
									</Text>
								</Pressable>
							</View>
						))}
					</>
				)
			) : (
				<View style={styles.field}>
					<Text style={styles.label}>预计达成年份</Text>
					<PlanDateInput
						category="life"
						value={`${targetYear ?? today.year}-01-01`}
						placeholder={targetYear ? undefined : '选择年份'}
						onChange={(value) => setTargetYear(Number(value.slice(0, 4)))}
					/>
					{targetYear ? (
						<Pressable
							onPress={() => setTargetYear(undefined)}
							accessibilityRole="button"
						>
							<Text style={styles.hint}>清除预计达成年份</Text>
						</Pressable>
					) : null}
				</View>
			)}
			{dateField ? (
				<DatePickerPopup
					title={dateField.label}
					value={datesDraft[dateField.key] ?? getDateKey(today)}
					onClose={() => setDateField(null)}
					onConfirm={(value) => {
						setDatesDraft((current) => ({
							...current,
							[dateField.key]: value,
						}));
						setDateField(null);
					}}
				/>
			) : null}
			<TrackingFields draft={draft} />
			{error ? (
				<Text
					accessibilityRole="alert"
					style={styles.error}
				>
					{error}
				</Text>
			) : null}
			<DeletePlan
				task={task}
				onClose={onClose}
			/>
		</Popup>
	);
}
