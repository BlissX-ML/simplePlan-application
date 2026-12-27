import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/components/sky';
import { styles } from './styles';
import type { TaskRowProps } from '@/type/plan';
export function TaskRow({ task, index, onToggle, onEdit }: TaskRowProps) {
	return (
		<View
			style={[
				styles.taskRow,
				index > 0 && { borderTopWidth: 0.7, borderTopColor: '#e8eef5' },
			]}
		>
			<Pressable
				onPress={onToggle}
				accessibilityRole="checkbox"
				accessibilityState={{ checked: task.completed }}
				accessibilityLabel={'完成状态：' + task.title}
				style={styles.taskStatusButton}
			>
				<View
					style={{
						width: 22,
						height: 22,
						borderRadius: 11,
						borderWidth: 1.6,
						borderColor: task.completed ? '#6e98ed' : '#91a9c9',
						backgroundColor: task.completed ? '#6e98ed' : 'white',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					{task.completed ? (
						<Icon
							name="check"
							color="white"
							size={17}
						/>
					) : null}
				</View>
			</Pressable>
			<Pressable
				onPress={onEdit}
				disabled={!onEdit}
				accessibilityRole={onEdit ? 'button' : undefined}
				accessibilityLabel={onEdit ? `编辑${task.title}` : undefined}
				style={({ pressed }) => [styles.taskContent, pressed && styles.pressed]}
			>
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
		</View>
	);
}
