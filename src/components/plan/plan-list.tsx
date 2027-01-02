import { colors } from '@/constants/colors';
import { Icon } from '@/components/sky';
import { Pressable, Text, View } from 'react-native';
import type { Task } from '@/type/plan';
import { TaskRow } from './task-row';
import { styles } from './styles';

type Props = {
	tasks: Task[];
	hidden: boolean;
	onExpand: () => void;
	onSort?: () => void;
	onToggle: (taskId: number) => void;
	onEdit?: (task: Task) => void;
};

export function PlanList({
	tasks,
	hidden,
	onExpand,
	onSort,
	onToggle,
	onEdit,
}: Props) {
	const pending = tasks.filter((t) => !t.completed),
		done = tasks.filter((t) => t.completed);
	const rows = (items: Task[]) => (
		<View style={[styles.list, styles.checklist]}>
			{items.map((task, index) => (
				<TaskRow
					key={task.id}
					task={task}
					index={index}
					onToggle={() => onToggle(task.id)}
					onEdit={() => onEdit?.(task)}
				/>
			))}
		</View>
	);
	return (
		<View style={{ gap: 8 }}>
			<View
				style={{
					flexDirection: 'row',
					alignItems: 'center',
					justifyContent: 'space-between',
					paddingHorizontal: 7,
					minHeight: 36,
				}}
			>
				<Text style={styles.goalTitle}>
					待办 <Text style={{ color: colors.accent }}>{pending.length}</Text>
				</Text>
				{onSort ? (
					<Pressable
						onPress={onSort}
						accessibilityRole="button"
						hitSlop={6}
						style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
					>
						<Icon
							name="sort"
							size={17}
							color={colors.secondary}
						/>
						<Text style={{ color: colors.secondary }}>排序</Text>
					</Pressable>
				) : null}
			</View>
			{pending.length ? (
				rows(pending)
			) : (
				<View style={styles.list}>
					<Text style={styles.hint}>
						{done.length ? '全部完成了' : '暂无计划，点击下方添加计划'}
					</Text>
				</View>
			)}
			{done.length ? (
				<>
					<Pressable
						onPress={onExpand}
						accessibilityRole="button"
						accessibilityState={{ expanded: !hidden }}
						style={{
							flexDirection: 'row',
							gap: 8,
							alignItems: 'center',
							paddingLeft: 7,
							minHeight: 44,
						}}
					>
						<Text
							style={{
								color: colors.secondary,
								fontSize: 16,
								fontWeight: '600',
							}}
						>
							已完成 {done.length}
						</Text>
						<Icon
							name={hidden ? 'right' : 'down'}
							size={15}
							color={colors.secondary}
						/>
					</Pressable>
					{hidden ? null : rows(done)}
				</>
			) : null}
		</View>
	);
}
