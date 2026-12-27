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
	const today = getCurrentDate();
	const yearTasks = getTasksInPeriod(
		store.tasksCategoryDetail.yearly,
		today,
		'year',
	);
	const completion = yearTasks.length
		? Math.round(
				(yearTasks.filter((task) => task.completed).length * 100) /
					yearTasks.length,
			)
		: 0;
	const date = store.planDate;
	const dateKey = getDateKey(date);
	const categoryTasks = store.tasksCategoryDetail[category];
	const period =
		category === 'daily' ? 'day' : category === 'monthly' ? 'month' : 'year';
	const tasks =
		category === 'life'
			? categoryTasks
			: getTasksInPeriod(categoryTasks, date, period);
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
	const left = orderedTabs.map(({ value }) => ({
		label: store.planNames[value],
		icon: { daily: '▦', monthly: '▤', yearly: '◇', life: '☆' }[value],
		selected: category === value,
		onPress: () => store.setPlanTab(value),
	}));
	const right = [
		{ label: '调整分类顺序', onPress: () => setDialog('categories') },
		{ label: '刷新计划', onPress: () => void loadPlans() },
		{
			label: '编辑',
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
				title={store.planNames[category]}
				subtitle={subtitle}
				left={left}
				right={right}
				onTitlePress={
					category === 'daily'
						? () => store.setPlanDate(getCurrentDate())
						: undefined
				}
				hint={
					category === 'daily'
						? '点击顶部的计划名称，可以回到今天。'
						: undefined
				}
				drawerHeader={
					<View
						style={planStyles.drawerProgress}
						accessibilityRole="progressbar"
						accessibilityLabel="年度计划完成率"
						accessibilityValue={{ min: 0, max: 100, now: completion }}
					>
						<View style={planStyles.drawerProgressHeader}>
							<Text style={planStyles.drawerProgressText}>年度计划完成率</Text>
							<Text style={planStyles.drawerProgressText}>{completion}%</Text>
						</View>
						<View style={planStyles.drawerProgressTrack}>
							<View
								style={[
									planStyles.drawerProgressFill,
									{ width: `${completion}%` },
								]}
							/>
						</View>
					</View>
				}
			>
				<ScrollView
					key={category}
					contentContainerStyle={[styles.content, planStyles.scrollContent]}
					keyboardShouldPersistTaps="handled"
				>
					{category === 'daily' ? (
						<PlanWeek
							date={date}
							onChange={store.setPlanDate}
						/>
					) : null}
					{loadingFeedback}
					{loadingFeedback && !tasks.length ? null : visibleTasks.length ===
							0 &&
					  hasCompleted &&
					  hideCompleted ? (
						<View style={planStyles.list}>
							<Text style={planStyles.hint}>已隐藏已完成的计划</Text>
						</View>
					) : isChecklist ? (
						<PlanList
							tasks={visibleTasks}
							onToggle={(id) => store.toggleTaskCompletion(category, id)}
							onEdit={setEditingTask}
						/>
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
