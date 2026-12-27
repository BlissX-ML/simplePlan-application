import { useState, type ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { planStatusLabels } from '@/constants/plan';
import type { PlanStatus, PlanTag } from '@/type/plan';
import { getCurrentDate } from '@/utils/date';
import { getDateKey } from '@/utils/plan-date';
import { DatePickerPopup } from './date-input';
import { Popup } from './popup';
import { styles } from './styles';

const dateFields = [
	{ key: 'plannedStart', label: '预计开始' },
	{ key: 'targetDate', label: '预计完成' },
] as const;
const statuses: PlanStatus[] = ['pending', 'inProgress', 'completed'];

function ClearableField({
	label,
	required,
	filled,
	onClear,
	children,
}: {
	label: string;
	required?: boolean;
	filled: boolean;
	onClear: () => void;
	children: ReactNode;
}) {
	return (
		<View style={styles.field}>
			<Text style={styles.label}>
				{label}
				{required ? ' *' : ''}
			</Text>
			<View style={styles.compactFieldRow}>
				<View style={styles.fieldControl}>{children}</View>
				<Pressable
					style={styles.fieldClear}
					accessibilityRole="button"
					accessibilityLabel={`清空${label}`}
					disabled={!filled}
					onPress={onClear}
				>
					{filled ? <Text style={styles.fieldClearText}>×</Text> : null}
				</Pressable>
			</View>
		</View>
	);
}

export function EditPlanTagPopup({
	tag,
	onClose,
	onSave,
}: {
	tag: PlanTag;
	onClose: () => void;
	onSave: (tag: PlanTag) => void;
}) {
	const [draft, setDraft] = useState<PlanTag>(() => ({
		...tag,
		status: tag.status ?? 'pending',
	}));
	const [dateField, setDateField] = useState<
		(typeof dateFields)[number] | null
	>(null);
	return (
		<Popup
			title="编辑标签"
			onClose={onClose}
			onConfirm={() => onSave(draft)}
			confirmText="保存"
			disabled={!draft.label.trim() || !draft.status}
		>
			<View style={styles.tagFields}>
				<ClearableField
					label="标题"
					required
					filled={!!draft.label}
					onClear={() => setDraft((current) => ({ ...current, label: '' }))}
				>
					<TextInput
						accessibilityLabel="标题"
						style={[styles.input, styles.compactControl]}
						value={draft.label}
						maxLength={30}
						onChangeText={(label) =>
							setDraft((current) => ({ ...current, label }))
						}
					/>
				</ClearableField>
				<ClearableField
					label="当前状态"
					required
					filled={!!draft.status}
					onClear={() =>
						setDraft((current) => ({ ...current, status: undefined }))
					}
				>
					<Dropdown
						data={statuses.map((value) => ({
							value,
							label: planStatusLabels[value],
						}))}
						labelField="label"
						valueField="value"
						value={draft.status}
						placeholder="选择状态"
						onChange={(item) =>
							setDraft((current) => ({ ...current, status: item.value }))
						}
						style={[styles.dropdown, styles.compactControl]}
						containerStyle={styles.dropdownList}
						selectedTextStyle={styles.dropdownText}
						itemTextStyle={styles.dropdownText}
						placeholderStyle={[styles.hint, styles.placeholder]}
						accessibilityLabel="当前状态"
					/>
				</ClearableField>
				<ClearableField
					label="描述"
					filled={!!draft.details}
					onClear={() => setDraft((current) => ({ ...current, details: '' }))}
				>
					<TextInput
						accessibilityLabel="描述"
						style={[
							styles.input,
							styles.compactControl,
							styles.compactTextarea,
						]}
						value={draft.details}
						maxLength={1000}
						multiline
						onChangeText={(details) =>
							setDraft((current) => ({ ...current, details }))
						}
					/>
				</ClearableField>
				{dateFields.map((field) => (
					<ClearableField
						key={field.key}
						label={field.label}
						filled={!!draft[field.key]}
						onClear={() =>
							setDraft((current) => ({ ...current, [field.key]: undefined }))
						}
					>
						<Pressable
							style={[styles.dateInput, styles.compactControl]}
							onPress={() => setDateField(field)}
							accessibilityRole="button"
							accessibilityLabel={field.label}
						>
							<Text
								style={
									draft[field.key]
										? styles.dateText
										: [styles.hint, styles.placeholder]
								}
							>
								{draft[field.key] ?? '选择日期'}
							</Text>
						</Pressable>
					</ClearableField>
				))}
			</View>
			{dateField ? (
				<DatePickerPopup
					title={dateField.label}
					value={draft[dateField.key] ?? getDateKey(getCurrentDate())}
					onClose={() => setDateField(null)}
					onConfirm={(value) => {
						setDraft((current) => ({ ...current, [dateField.key]: value }));
						setDateField(null);
					}}
				/>
			) : null}
		</Popup>
	);
}
