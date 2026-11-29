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

export function TaskRow({ task, index, onToggle }: TaskRowProps) {
	return (
		<Pressable
			onPress={onToggle}
			accessibilityRole="checkbox"
			accessibilityState={{ checked: task.completed }}
			accessibilityLabel={task.title}
			style={({ pressed }) => [styles.taskRow, pressed && styles.pressed]}
		>
			<View style={styles.taskContent}>
				<Text style={[styles.number, task.completed && styles.completedText]}>
					{index + 1}.
				</Text>
				<Text
					style={[styles.taskTitle, task.completed && styles.completedText]}
				>
					{task.customCategoryName ? `「${task.customCategoryName}」` : ''}
					{task.title}
				</Text>
			</View>
			<TaskStatusIcon completed={task.completed} />
		</Pressable>
	);
}
