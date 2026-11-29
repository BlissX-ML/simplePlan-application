import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { listType } from '@/constants/plan';
import { usePlanStore } from '@/stores/plan';
import { getCurrentDate } from '@/utils/date';
import { getDateKey, getDateTasks } from '@/utils/plan-date';
import type { PlanCategory } from '@/type/plan';
import type { SortItem } from '@/type/popup';
import { SortPopup } from '@/components/popup/sort-popup';
import { PlanIcon } from './plan-icon';
import { TaskRow } from './task-row';
import { styles } from './styles';

function getCategoryLabel(category: PlanCategory) {
	return listType.find((item) => item.value === category)?.label ?? category;
}

export function PlanList() {
	const store = usePlanStore();
	const date = store.planDate;
	const dateKey = getDateKey(date);
	// 先筛选这一天的任务，再隐藏没有任务的分类。
	const dateTasks = getDateTasks(store.tasksCategoryDetail, dateKey);
	const tasksCategory = store.tasksCategory.filter(
		(category) => dateTasks[category].length > 0,
	);
	const dateLabel =
		dateKey === getDateKey(getCurrentDate())
			? '今日'
			: `${date.year}年${date.month}月${date.date}日`;

	const [showSort, setShowSort] = useState(false); // 分类排序弹窗。
	const [showDetailSort, setShowDetailSort] = useState(false); // 具体任务排序弹窗。
	const [detailSortCategory, setDetailSortCategory] =
		useState<PlanCategory>('daily'); // 排哪个分类。

	// 排序弹窗只需要 ID 和显示文字，不需要整条任务数据。
	const categorySortItems: SortItem[] = tasksCategory.map((category) => ({
		id: category,
		label: getCategoryLabel(category),
	}));
	const taskSortItems: SortItem[] = dateTasks[detailSortCategory].map(
		(task) => ({
			id: String(task.id),
			label: task.title,
			locked: task.completed,
		}),
	);

	// 先记录分类，再打开它的具体任务排序弹窗。
	function openDetailSort(category: PlanCategory) {
		setDetailSortCategory(category);
		setShowDetailSort(true);
	}

	function saveCategoryOrder(ids: string[]) {
		store.saveCategoryOrder(ids);
		setShowSort(false);
	}

	function saveTaskOrder(ids: string[]) {
		store.saveTaskOrder(detailSortCategory, ids);
		setShowDetailSort(false);
	}

	return (
		<View style={styles.list}>
			<View style={styles.listHeader}>
				<View style={styles.listHeading}>
					<Text style={styles.listTitle}>具体计划（{dateLabel}）</Text>
					<Text style={styles.listDescription}>各类计划独立，不自动汇总</Text>
				</View>
				<Pressable
					onPress={() => setShowSort(true)}
					accessibilityRole="button"
					style={styles.sortButton}
				>
					<Text style={styles.sortLink}>排序调整</Text>
				</Pressable>
			</View>
			{tasksCategory.length === 0 ? (
				<Text style={styles.hint}>这一天还没有计划，点击右下角＋添加</Text>
			) : null}
			{/* 外层画分类，内层画这个分类里的任务。日期筛选已经在上面完成。 */}
			{tasksCategory.map((category) => (
				<View
					key={category}
					style={styles.section}
				>
					<View style={styles.sectionHeader}>
						<Text style={styles.sectionTitle}>
							{getCategoryLabel(category)}
						</Text>
						<Pressable
							onPress={() => openDetailSort(category)}
							accessibilityRole="button"
							accessibilityLabel={`调整${getCategoryLabel(category)}顺序`}
							style={styles.sectionSortButton}
						>
							<PlanIcon
								name="sort"
								color="#ffffff"
							/>
						</Pressable>
					</View>
					<View style={styles.tasks}>
						{dateTasks[category].map((task, index) => (
							<TaskRow
								key={task.id}
								task={task}
								index={index}
								onToggle={() => store.toggleTaskCompletion(category, task.id)}
							/>
						))}
					</View>
				</View>
			))}
			{showSort ? (
				<SortPopup
					title="调整分类顺序"
					items={categorySortItems}
					onClose={() => setShowSort(false)}
					onConfirm={saveCategoryOrder}
				/>
			) : null}
			{showDetailSort ? (
				<SortPopup
					title={`${getCategoryLabel(detailSortCategory)}排序`}
					items={taskSortItems}
					onClose={() => setShowDetailSort(false)}
					onConfirm={saveTaskOrder}
				/>
			) : null}
		</View>
	);
}
