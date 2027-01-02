import { colors } from '@/constants/colors';
import { Icon } from '@/components/sky';
import { useState } from 'react';
import {
	ActivityIndicator,
	Pressable,
	ScrollView,
	Text,
	TextInput,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlanButtons } from '@/components/plan/plan-buttons';
import { PlanGoals } from '@/components/plan/plan-goals';
import { PlanList } from '@/components/plan/plan-list';
import { PlanWeek } from '@/components/plan/plan-week';
import { styles as planStyles } from '@/components/plan/styles';
import { AddPlanPopup } from '@/components/popup/add-plan-popup';
import { EditPlanPopup } from '@/components/popup/edit-plan-popup';
import { PlanDatePickerPopup } from '@/components/popup/plan-date-input';
import { Popup } from '@/components/popup/popup';
import { SortPopup } from '@/components/popup/sort-popup';
import { styles as popupStyles } from '@/components/popup/styles';
import { ScreenMenu } from '@/components/screen-menu';
import { planTabs } from '@/constants/plan';
import { useAccountStore } from '@/stores/account';
import { usePlanStore } from '@/stores/plan';
import { styles } from '@/styles';
import type { PlanTab, Task } from '@/type/plan';
import { getCurrentDate } from '@/utils/date';
import { getDateKey, getTasksInPeriod } from '@/utils/plan-date';

export default function Plan() {
	const [dialog, setDialog] = useState<
		'add' | 'categories' | 'sort' | 'edit' | 'date' | null
	>(null);
	const [draftName, setDraftName] = useState('');
	const [editingTask, setEditingTask] = useState<Task | null>(null);
	const [hiddenCompleted, setHiddenCompleted] = useState<
		Record<string, boolean>
	>({});
	const store = usePlanStore();
	const loadPlans = useAccountStore((state) => state.loadPlans);
	const category = store.planTab;

	const date = store.planDate;
	const dateKey = getDateKey(date);
	const categoryTasks = store.tasksCategoryDetail[category];
	const period =
		category === 'daily' ? 'day' : category === 'monthly' ? 'month' : 'year';
	const tasks =
		category === 'life'
			? categoryTasks
			: getTasksInPeriod(categoryTasks, date, period);
	const completion = tasks.length
		? Math.round((tasks.filter((t) => t.completed).length * 100) / tasks.length)
		: 0;
	const pageKey = `${category}:${category === 'daily' ? dateKey : category === 'monthly' ? dateKey.slice(0, 7) : category === 'yearly' ? date.year : ''}`;
	const hideCompleted = hiddenCompleted[pageKey] ?? false;
	const visibleTasks =
		hideCompleted && category !== 'life'
			? tasks.filter((task) => !task.completed)
			: tasks;
	const hasCompleted = tasks.some((task) =>
		category === 'life'
			? task.tags?.some((tag) => tag.status === 'completed')
			: task.completed,
	);
	const loadingFeedback = store.plansError ? (
		<Pressable
			accessibilityRole="button"
			onPress={() => void loadPlans()}
		>
			<Text style={planStyles.hint}>{store.plansError} 点击重试</Text>
		</Pressable>
	) : store.loadingPlans ? (
		<ActivityIndicator accessibilityLabel="正在读取计划" />
	) : null;
	const isChecklist = category === 'daily' || category === 'monthly';
	const canSort =
		isChecklist && tasks.filter((task) => !task.completed).length > 1;
	const subtitle = {
		daily: '',
		monthly: `${date.year}年${date.month}月`,
		yearly: `${date.year}年`,
		life: '',
	}[category];
	const dateLabel = {
		daily: '选择日期',
		monthly: '选择月份',
		yearly: '选择年份',
		life: '',
	}[category];
	const orderedTabs = [...planTabs].sort(
		(a, b) =>
			store.tasksCategory.indexOf(a.value) -
			store.tasksCategory.indexOf(b.value),
	);
	const tabs = orderedTabs.map(({ value, label }) => ({
		label:
			store.planNames[value] === label
				? label.slice(0, 2)
				: store.planNames[value],
		selected: category === value,
		onPress: () => store.setPlanTab(value),
	}));
	const right = [
		{ label: '调整分类顺序', onPress: () => setDialog('categories') },
		{ label: '刷新计划', onPress: () => void loadPlans() },
		{
			label: '编辑分类名称',
			onPress: () => {
				setDraftName(store.planNames[category]);
				setDialog('edit');
			},
		},
		...(dateLabel
			? [{ label: dateLabel, onPress: () => setDialog('date') }]
			: []),
		...(canSort
			? [{ label: '调整顺序', onPress: () => setDialog('sort') }]
			: []),
		...(hasCompleted
			? [
					{
						label: hideCompleted ? '显示已完成' : '隐藏已完成',
						onPress: () =>
							setHiddenCompleted((current) => ({
								...current,
								[pageKey]: !hideCompleted,
							})),
					},
				]
			: []),
	];

	function dismissAchievement() {
		usePlanStore.setState({ achievement: undefined });
	}
	function closeDialog() {
		setDialog(null);
	}

	function changeDate(value: string) {
		store.setPlanDate(getCurrentDate(new Date(`${value}T12:00:00`)));
	}

	function finishAdd(nextCategory: PlanTab, value: string) {
		if (nextCategory !== 'life') changeDate(value);
		store.setPlanTab(nextCategory);
		closeDialog();
	}

	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScreenMenu
				tabs={tabs}
				right={right}
				dateAction={
					dateLabel
						? { label: dateLabel, onPress: () => setDialog('date') }
						: undefined
				}
			>
				<ScrollView
					key={category}
					style={{ backgroundColor: colors.paper }}
					contentContainerStyle={[styles.content, planStyles.scrollContent]}
					keyboardShouldPersistTaps="handled"
				>
					{subtitle ? (
						<Pressable
							accessibilityRole="button"
							onPress={() => setDialog('date')}
							style={{
								backgroundColor: 'white',
								padding: 18,
								borderRadius: 20,
								gap: 12,
							}}
						>
							<View
								style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}
							>
								<Text
									style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}
								>
									{subtitle}
								</Text>
								<Icon
									name="down"
									size={16}
									color={colors.secondary}
								/>
							</View>
							{category === 'yearly' ? (
								<View style={{ gap: 8 }}>
									<Text style={planStyles.drawerProgressText}>
										年度计划完成率 {completion}%
									</Text>
									<View style={planStyles.drawerProgressTrack}>
										<View
											style={[
												planStyles.drawerProgressFill,
												{ width: `${completion}%` },
											]}
										/>
									</View>
								</View>
							) : null}
						</Pressable>
					) : null}
					{category === 'daily' ? (
						<PlanWeek
							date={date}
							onChange={store.setPlanDate}
						/>
					) : null}
					{loadingFeedback}
					{loadingFeedback && !tasks.length ? null : isChecklist ? (
						<PlanList
							hidden={hideCompleted}
							onExpand={() =>
								setHiddenCompleted((current) => ({
									...current,
									[pageKey]: !hideCompleted,
								}))
							}
							onSort={canSort ? () => setDialog('sort') : undefined}
							tasks={tasks}
							onToggle={(id) => store.toggleTaskCompletion(category, id)}
							onEdit={setEditingTask}
						/>
					) : hideCompleted && hasCompleted && !visibleTasks.length ? (
						<Text style={planStyles.hint}>已隐藏已完成的计划</Text>
					) : (
						<PlanGoals
							tasks={visibleTasks}
							timeline={category === 'yearly'}
							hideCompleted={hideCompleted}
							onStatusChange={(id, status) =>
								store.setTaskStatus(category, id, status)
							}
						/>
					)}
				</ScrollView>
				<PlanButtons onAdd={() => setDialog('add')} />
			</ScreenMenu>
			{store.achievement && (
				<Popup
					title="恭喜你，目标达成！"
					autoHeight
					onClose={dismissAchievement}
					onConfirm={dismissAchievement}
					confirmText="完成"
				>
					<View style={{ alignItems: 'center', gap: 12, paddingBottom: 20 }}>
						<Text style={{ fontSize: 52, fontWeight: '700', color: '#126447' }}>
							100%
						</Text>
						<Text
							style={{
								fontSize: 18,
								color: colors.ink,
								fontWeight: '600',
								textAlign: 'center',
							}}
						>
							{store.achievement.title}
						</Text>
						<Text style={{ color: colors.secondary }}>
							已完成 {store.achievement.amount}，计划已标记为完成
						</Text>
					</View>
				</Popup>
			)}
			{editingTask ? (
				<EditPlanPopup
					task={editingTask}
					initialDate={dateKey}
					onClose={() => setEditingTask(null)}
					onSave={(value) => {
						if (value) changeDate(value);
						setEditingTask(null);
					}}
				/>
			) : null}
			{dialog === 'date' ? (
				<PlanDatePickerPopup
					category={category}
					value={dateKey}
					onClose={closeDialog}
					onConfirm={(value) => {
						changeDate(value);
						closeDialog();
					}}
				/>
			) : null}
			{dialog === 'add' ? (
				<AddPlanPopup
					initialCategory={category}
					initialDate={dateKey}
					onSave={finishAdd}
					onClose={closeDialog}
				/>
			) : null}
			{dialog === 'categories' ? (
				<SortPopup
					title="调整分类顺序"
					items={orderedTabs.map(({ value }) => ({
						id: value,
						label: store.planNames[value],
						locked: false,
					}))}
					onClose={closeDialog}
					onConfirm={(ids) => {
						store.saveCategoryOrder(ids);
						closeDialog();
					}}
				/>
			) : null}
			{dialog === 'sort' ? (
				<SortPopup
					title="调整计划顺序"
					items={tasks.map((task) => ({
						id: String(task.id),
						label: task.title,
						locked: task.completed,
					}))}
					onClose={closeDialog}
					onConfirm={(ids) => {
						store.saveTaskOrder(category, ids);
						closeDialog();
					}}
				/>
			) : null}
			{dialog === 'edit' ? (
				<Popup
					title="编辑计划名称"
					autoHeight
					confirmText="保存"
					disabled={!draftName.trim()}
					onClose={closeDialog}
					onConfirm={() => {
						store.setPlanName(category, draftName);
						closeDialog();
					}}
				>
					<TextInput
						accessibilityLabel="计划名称"
						value={draftName}
						onChangeText={setDraftName}
						maxLength={20}
						selectTextOnFocus
						style={popupStyles.input}
					/>
				</Popup>
			) : null}
		</SafeAreaView>
	);
}
