import { colors } from '@/constants/colors';
import { ProgressArrow, TaskProgress } from './task-progress';
import { Icon } from '@/components/sky';
import { useState } from 'react';
import dayjs from 'dayjs';
import { Pressable, Text, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { Popup } from '@/components/popup/popup';
import { EditPlanTagPopup } from '@/components/popup/edit-plan-tag-popup';
import { EditGoalPopup } from '@/components/popup/edit-goal-popup';
import { planStatusLabels } from '@/constants/plan';
import { usePlanStore } from '@/stores/plan';
import type { PlanStatus, PlanTag, Task } from '@/type/plan';
import { styles } from './styles';

const statusOptions = (['pending', 'inProgress', 'completed'] as const).map(
	(value) => ({
		value,
		label: planStatusLabels[value],
	}),
);

const statusColors = {
	pending: styles.pendingChip,
	inProgress: styles.progressChip,
	completed: styles.completedChip,
};

type Props = {
	tasks: Task[];
	timeline: boolean;
	hideCompleted: boolean;
	onStatusChange: (taskId: number, status: PlanStatus) => void;
};

function MilestoneStatus({
	task,
	onChange,
}: {
	task: Task;
	onChange: (status: PlanStatus) => void;
}) {
	const status = task.status ?? (task.completed ? 'completed' : 'pending');

	return (
		<View style={styles.goalState}>
			<Dropdown
				data={statusOptions}
				labelField="label"
				valueField="value"
				value={status}
				onChange={(item) => onChange(item.value)}
				style={[styles.statusChip, statusColors[status]]}
				containerStyle={styles.menu}
				itemContainerStyle={styles.menuItem}
				selectedTextStyle={styles.statusChipText}
				renderRightIcon={() => null}
				renderItem={(item) => (
					<View style={styles.statusMenuOption}>
						<Text style={styles.chipText}>{item.label}</Text>
					</View>
				)}
				maxHeight={180}
				autoScroll={false}
				flatListProps={{ scrollEnabled: false }}
				accessibilityLabel={`${task.title}，${planStatusLabels[status]}，更改状态`}
			/>
		</View>
	);
}

export function PlanGoals({
	tasks,
	timeline,
	hideCompleted,
	onStatusChange,
}: Props) {
	const [expanded, setExpanded] = useState<Record<number, boolean>>({});
	const [detail, setDetail] = useState<{
		taskId: number;
		index: number;
		tag: PlanTag;
	} | null>(null);
	const [editing, setEditing] = useState(false);
	const [editingGoal, setEditingGoal] = useState<Task | null>(null);
	const updateGoalTag = usePlanStore((state) => state.updateGoalTag);
	const tag = detail?.tag;

	function closeTag() {
		setEditing(false);
		setDetail(null);
	}

	return (
		<View style={styles.goalList}>
			{!timeline && tasks.some((task) => task.tags?.length) ? (
				<View style={styles.tagLegend}>
					{statusOptions.map(({ value, label }) => (
						<View
							key={value}
							style={styles.tagLegendItem}
						>
							<View style={[styles.tagLegendColor, statusColors[value]]} />
							<Text style={styles.hint}>{label}</Text>
						</View>
					))}
				</View>
			) : null}
			{tasks.length === 0 ? (
				<View
					style={[
						styles.list,
						{ alignItems: 'center', paddingVertical: 36, gap: 10 },
					]}
				>
					<Icon
						name="flag"
						size={23}
						color={colors.accent}
					/>
					<Text style={styles.goalTitle}>
						{timeline ? '这一年想完成什么？' : '想实现什么长期目标？'}
					</Text>
					<Text style={styles.goalNotes}>点下方「添加计划」写下来</Text>
				</View>
			) : null}
			{tasks.map((task, index) => (
				<View
					key={task.id}
					style={styles.goalRow}
				>
					{timeline ? (
						<View style={styles.timelineRail}>
							{index > 0 ? (
								<View style={[styles.timelineLine, styles.timelineUpper]} />
							) : null}
							{index < tasks.length - 1 ? (
								<View style={[styles.timelineLine, styles.timelineLower]} />
							) : null}
							<Text style={styles.timelineNumber}>
								{String(index + 1).padStart(2, '0')}
							</Text>
						</View>
					) : null}
					<View style={styles.goalCard}>
						<View
							style={[
								styles.goalHeader,
								timeline && task.notes && styles.milestoneHeader,
							]}
						>
							<Pressable
								style={styles.goalTitleButton}
								onPress={() => setEditingGoal(task)}
								accessibilityRole="button"
								accessibilityLabel={`编辑${task.title}`}
							>
								<Text style={styles.goalTitle}>{task.title}</Text>
							</Pressable>
							<ProgressArrow
								task={task}
								expanded={!!expanded[task.id]}
								toggle={() =>
									setExpanded((v) => ({ ...v, [task.id]: !v[task.id] }))
								}
							/>
							{timeline && (!task.progress || task.progress.paused) ? (
								<MilestoneStatus
									task={task}
									onChange={(status) => onStatusChange(task.id, status)}
								/>
							) : null}
						</View>
						{expanded[task.id] && task.progress && !task.progress.paused && (
							<View style={{ marginTop: -15 }}>
								<TaskProgress task={task} />
							</View>
						)}
						{!timeline ? (
							<Text style={styles.goalYear}>
								预计达成 · {task.targetYear ? `${task.targetYear}年` : '待定'}
							</Text>
						) : null}

						{task.notes ? (
							<Text style={styles.goalNotes}>{task.notes}</Text>
						) : null}
						{timeline ? (
							<Pressable
								style={styles.milestoneDates}
								onPress={() => setEditingGoal(task)}
								accessibilityRole="button"
								accessibilityLabel="编辑年度计划日期"
							>
								<Icon
									name="calendar"
									size={16}
									color={colors.muted}
								/>
								<Text style={[styles.statusDate, { fontSize: 13 }]}>
									{[
										task.startedOn &&
											'开始于 ' + dayjs(task.startedOn).format('YYYY.MM.DD'),
										task.completed &&
											task.completedOn &&
											'完成于 ' + dayjs(task.completedOn).format('YYYY.MM.DD'),
									]
										.filter(Boolean)
										.join('  ·  ') || '设置日期'}
								</Text>
							</Pressable>
						) : null}
						{!timeline && (task.tags?.length ?? 0) < 50 ? (
							<Pressable
								accessibilityRole="button"
								onPress={() => {
									setDetail({
										taskId: task.id,
										index: task.tags?.length ?? 0,
										tag: { label: '', details: '' },
									});
									setEditing(true);
								}}
							>
								<Text style={styles.goalYear}>＋ 添加标签</Text>
							</Pressable>
						) : null}
						{!timeline && task.tags?.length ? (
							<View style={styles.tagRow}>
								{task.tags.map((tag, index) => {
									const status = tag.status ?? 'pending';
									if (hideCompleted && status === 'completed') return null;
									return (
										<Pressable
											key={index}
											onPress={() => setDetail({ taskId: task.id, index, tag })}
											style={[styles.tag, statusColors[status]]}
											accessibilityRole="button"
											accessibilityLabel={`${tag.label}，${planStatusLabels[status]}`}
										>
											<Text style={styles.chipText}>{tag.label}</Text>
										</Pressable>
									);
								})}
							</View>
						) : null}
					</View>
				</View>
			))}
			{detail && editing ? (
				<EditPlanTagPopup
					tag={detail.tag}
					onClose={() => (detail.tag.label ? setEditing(false) : closeTag())}
					onSave={(updated) => {
						updateGoalTag(detail.taskId, detail.index, updated);
						closeTag();
					}}
				/>
			) : tag ? (
				<Popup
					title={tag.label}
					autoHeight
					onClose={closeTag}
					onConfirm={() => setEditing(true)}
					confirmText="编辑"
				>
					<View style={styles.tagDetails}>
						{[
							{
								label: '当前状态',
								value: planStatusLabels[tag.status ?? 'pending'],
							},
							{ label: '描述', value: tag.details || '暂无描述' },
							{ label: '预计开始', value: tag.plannedStart },
							{ label: '预计完成', value: tag.targetDate },
						].map(({ label, value }) =>
							value ? (
								<View
									key={label}
									style={styles.tagDetailRow}
								>
									<Text style={styles.tagDetailLabel}>{label}</Text>
									<Text style={styles.tagDetailValue}>{value}</Text>
								</View>
							) : null,
						)}
					</View>
				</Popup>
			) : null}
			{editingGoal ? (
				<EditGoalPopup
					task={editingGoal}
					yearly={timeline}
					onClose={() => setEditingGoal(null)}
				/>
			) : null}
		</View>
	);
}
