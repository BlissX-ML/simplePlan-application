import { Image, Pressable, Text, View } from 'react-native';
import { styles } from './styles';
import type { StatusIconProps, TaskRowProps } from '@/type/plan';

// 替换这两张 PNG 即可更换图标，无需改动列表逻辑。
const statusIcons = {
	unchecked: require('@/assets/icons/task-unchecked.png'),
	completed: require('@/assets/icons/task-completed.png'),
};

export function TaskStatusIcon({ completed, source }: StatusIconProps) {
	return (
		<Image
			source={
				source ?? (completed ? statusIcons.completed : statusIcons.unchecked)
			}
			style={styles.statusIcon}
		/>
	);
}

export function TaskRow({ task, index, onToggle, onEdit }: TaskRowProps) {
	return (
		<View style={styles.taskRow}>
			<Pressable
				onPress={onEdit}
				disabled={!onEdit}
				accessibilityRole={onEdit ? 'button' : undefined}
				accessibilityLabel={onEdit ? `编辑${task.title}` : undefined}
				style={({ pressed }) => [styles.taskContent, pressed && styles.pressed]}
			>
				<Text style={[styles.number, task.completed && styles.completedText]}>
					{index + 1}.
				</Text>
				<View style={styles.taskDetails}>
					<Text
						style={[styles.taskTitle, task.completed && styles.completedText]}
					>
						{task.title}
					</Text>
					{task.notes ? (
						<Text style={styles.listDescription}>{task.notes}</Text>
					) : null}
				</View>
			</Pressable>
			<Pressable
				onPress={onToggle}
				accessibilityRole="checkbox"
				accessibilityState={{ checked: task.completed }}
				accessibilityLabel={`完成状态：${task.title}`}
				style={styles.taskStatusButton}
			>
				<TaskStatusIcon completed={task.completed} />
			</Pressable>
		</View>
	);
}
