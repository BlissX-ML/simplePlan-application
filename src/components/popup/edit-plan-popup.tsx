import { TrackingFields, useTracking } from './tracking';
import { DeletePlan } from './delete-plan';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { usePlanStore } from '@/stores/plan';
import type { Task } from '@/type/plan';
import { PlanDateInput } from './plan-date-input';
import { Popup } from './popup';
import { styles } from './styles';

export function EditPlanPopup({
	task,
	initialDate,
	onClose,
	onSave,
}: {
	task: Task;
	initialDate: string;
	onClose: () => void;
	onSave: (date?: string) => void;
}) {
	const update = usePlanStore((state) => state.updateChecklistPlan);
	const daily = task.category === 'daily';
	const draft = useTracking(task.progress);
	const [title, setTitle] = useState(task.title);
	const originalDate = task.startDate ?? initialDate;
	const [date, setDate] = useState(originalDate);
	const [error, setError] = useState<string | null>(null);

	return (
		<Popup
			title="编辑当前计划"
			onClose={onClose}
			autoHeight
			confirmText="保存"
			disabled={!title.trim() || !date}
			onConfirm={() => {
				if (draft.error) return setError(draft.error);
				const message = update(
					daily ? 'daily' : 'monthly',
					task.id,
					title,
					daily || date.slice(0, 7) !== originalDate.slice(0, 7)
						? date
						: undefined,
					draft.progress,
				);
				if (message) setError(message);
				else
					onSave(
						daily || date.slice(0, 7) !== originalDate.slice(0, 7)
							? date
							: undefined,
					);
			}}
		>
			<View style={styles.editPlanFields}>
				<View style={styles.field}>
					<Text style={styles.label}>{daily ? '日期' : '月份'} *</Text>
					<PlanDateInput
						category={daily ? 'daily' : 'monthly'}
						value={date}
						onChange={setDate}
					/>
				</View>
				<View style={styles.field}>
					<Text style={styles.label}>计划名称 *</Text>
					<TextInput
						accessibilityLabel="计划名称"
						value={title}
						onChangeText={setTitle}
						maxLength={200}
						style={[styles.input, styles.planNameInput]}
					/>
				</View>
				<TrackingFields draft={draft} />
				{error ? (
					<Text
						accessibilityRole="alert"
						style={styles.error}
					>
						{error}
					</Text>
				) : null}
			</View>
			<DeletePlan
				task={task}
				onClose={onClose}
			/>
		</Popup>
	);
}
