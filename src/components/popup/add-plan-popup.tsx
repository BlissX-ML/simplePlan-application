import { colors } from '@/constants/colors';
import { TrackingFields, useTracking } from './tracking';
import { Icon } from '@/components/sky';
import { getCurrentDate } from '@/utils/date';
import { getDateKey, validatePlanInput } from '@/utils/plan-date';
import { useRef, useState } from 'react';
import dayjs from 'dayjs';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { planTabs } from '@/constants/plan';
import { useAccountStore } from '@/stores/account';
import { usePlanStore } from '@/stores/plan';
import type { PlanInput, PlanTab } from '@/type/plan';
import { saveNewPlan } from '@/utils/plans-api';
import { PlanDatePickerPopup } from './plan-date-input';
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
	const [typeOpen, setTypeOpen] = useState(false);
	const [dateOpen, setDateOpen] = useState(false);
	const [category, setCategory] = useState(initialCategory);
	const [date, setDate] = useState(initialDate);
	const draft = useTracking();
	const [title, setTitle] = useState('');
	const [notes, setNotes] = useState('');
	const [error, setError] = useState('');
	const [pending, setPending] = useState(false);
	const saving = useRef(false);
	const submission = useRef<{ body: string; id: string } | null>(null);
	const dateLabel = {
		daily: '日期',
		monthly: '月份',
		yearly: '年份',
		life: '预计达成年份',
	}[category];

	async function savePlan() {
		if (saving.current) return;
		const selected = dayjs(date);
		const period =
			category === 'monthly' ? 'month' : category === 'yearly' ? 'year' : 'day';
		const life = category === 'life';
		if (draft.error) return setError(draft.error);
		const input: PlanInput = {
			progress: draft.progress,
			category,
			customCategoryName: '',
			title: title.trim(),
			notes: notes.trim(),
			startDate: life ? null : selected.startOf(period).format('YYYY-MM-DD'),
			endDate: life ? null : selected.endOf(period).format('YYYY-MM-DD'),
			targetYear: life ? selected.year() : undefined,
			period: period === 'day' ? undefined : period,
		};
		const message = validatePlanInput(input);
		if (message) {
			setError(message);
			return;
		}

		const accessToken = useAccountStore.getState().session?.accessToken;
		if (!accessToken) {
			setError('请登录后再添加计划。');
			return;
		}

		const body = JSON.stringify(input);
		if (submission.current?.body !== body) {
			const random = () => Math.random().toString(36).slice(2);
			submission.current = {
				body,
				id: `${Date.now().toString(36)}-${random()}-${random()}`,
			};
		}
		const requestId = submission.current.id;
		saving.current = true;
		setPending(true);
		setError('');
		try {
			const saved = await saveNewPlan(accessToken, input, requestId);
			if (useAccountStore.getState().session?.accessToken !== accessToken)
				return;
			if (draft.enabled && !saved.progress)
				throw new Error('服务器尚未支持进度条，已保存为普通计划。请刷新列表。');
			const saveError = addPlan(saved, saved.id);
			if (saveError) throw new Error(saveError);
			onSave(category, date);
		} catch (error) {
			setError(
				error instanceof Error ? error.message : '保存计划失败，请重试。',
			);
		} finally {
			saving.current = false;
			setPending(false);
		}
	}

	return (
		<Popup
			title="添加计划"
			autoHeight
			onClose={() => {
				if (!saving.current) onClose();
			}}
			onConfirm={savePlan}
			confirmText={pending ? '保存中…' : '保存'}
			disabled={pending}
		>
			<View style={styles.field}>
				<Text style={styles.label}>计划标题</Text>
				<TextInput
					value={title}
					onChangeText={(value) => {
						setTitle(value);
						setError('');
					}}
					placeholderTextColor="#a1a9b5"
					placeholder="写下你想完成的事"
					maxLength={200}
					editable={!pending}
					style={[
						styles.input,
						{ fontSize: 16, minHeight: 54, borderColor: '#b7c5e3' },
					]}
					accessibilityLabel="计划标题"
				/>
			</View>
			<View style={styles.field}>
				<Text style={styles.label}>备注（选填）</Text>
				<TextInput
					value={notes}
					onChangeText={setNotes}
					placeholderTextColor="#a1a9b5"
					placeholder="补充细节、下一步或完成标准"
					multiline
					maxLength={1000}
					editable={!pending}
					style={[styles.input, styles.textarea]}
					accessibilityLabel="备注"
				/>
			</View>

			<Pressable
				accessibilityRole="button"
				accessibilityLabel="计划类型"
				accessibilityValue={{ text: planNames[category] }}
				disabled={pending}
				onPress={() => {
					Keyboard.dismiss();
					setTypeOpen(true);
				}}
				style={styles.optionLine}
			>
				<Icon
					name="type"
					size={21}
					color={colors.secondary}
				/>
				<Text style={styles.label}>计划类型</Text>
				<Text
					numberOfLines={1}
					style={{ flex: 1, textAlign: 'right', color: colors.accent }}
				>
					{planNames[category]}
				</Text>
				<Icon
					name="right"
					size={17}
					color={colors.secondary}
				/>
			</Pressable>
			{typeOpen ? (
				<Popup
					title="选择计划类型"
					autoHeight
					animationType="slide"
					onClose={() => setTypeOpen(false)}
				>
					<View style={{ gap: 4 }}>
						{planTabs.map(({ value }) => {
							const selected = value === category;
							return (
								<Pressable
									key={value}
									accessibilityRole="radio"
									accessibilityState={{ checked: selected }}
									onPress={() => {
										setCategory(value);
										setTypeOpen(false);
									}}
									style={({ pressed }) => [
										styles.optionLine,
										{
											minHeight: 52,
											paddingHorizontal: 16,
											borderRadius: 14,
											backgroundColor:
												selected || pressed ? colors.selection : 'transparent',
										},
									]}
								>
									<Text
										style={{
											flex: 1,
											fontSize: 16,
											color: selected ? colors.accent : colors.ink,
										}}
									>
										{planNames[value]}
									</Text>
									{selected ? (
										<Icon
											name="check"
											size={20}
											color={colors.accent}
										/>
									) : null}
								</Pressable>
							);
						})}
					</View>
				</Popup>
			) : null}

			<Pressable
				accessibilityRole="button"
				disabled={pending}
				onPress={() => {
					Keyboard.dismiss();
					setDateOpen(true);
				}}
				style={styles.optionLine}
			>
				<Icon
					name="calendar"
					size={21}
					color={colors.secondary}
				/>
				<Text style={styles.label}>{dateLabel}</Text>
				<Text style={{ flex: 1, textAlign: 'right', color: colors.accent }}>
					{category === 'daily' && date === getDateKey(getCurrentDate())
						? '今天 · ' + dayjs(date).format('MM.DD')
						: dayjs(date).format(
								category === 'daily'
									? 'YYYY.MM.DD'
									: category === 'monthly'
										? 'YYYY年M月'
										: 'YYYY年',
							)}
				</Text>
				<Icon
					name="right"
					size={17}
					color={colors.secondary}
				/>
			</Pressable>
			{dateOpen ? (
				<PlanDatePickerPopup
					category={category}
					value={date}
					onClose={() => setDateOpen(false)}
					onConfirm={(v) => {
						setDate(v);
						setDateOpen(false);
					}}
				/>
			) : null}
			<TrackingFields
				draft={draft}
				disabled={pending}
			/>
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
