import { colors } from '@/constants/colors';
import { useState } from 'react';
import { ProgressArrow, TaskProgress } from './task-progress';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/components/sky';
import { styles } from './styles';
import type { TaskRowProps } from '@/type/plan';
export function TaskRow({ task, index, onToggle, onEdit }: TaskRowProps) {
	const [expanded, setExpanded] = useState(false);
	const tracked = !!task.progress && !task.progress.paused;
	return (
		<View
			style={[
				index > 0 && { borderTopWidth: 0.7, borderTopColor: colors.line },
			]}
		>
			<View style={styles.taskRow}>
				<Pressable
					onPress={tracked ? () => setExpanded((v) => !v) : onToggle}
					accessibilityRole={tracked ? 'button' : 'checkbox'}
					accessibilityState={{ checked: task.completed }}
					accessibilityLabel={
						(tracked ? '切换进度详情 ' : '完成状态：') + task.title
					}
					style={styles.taskStatusButton}
				>
					<View
						style={{
							width: 22,
							height: 22,
							borderRadius: 11,
							borderWidth: 1.6,
							borderColor: task.completed ? colors.accent : '#adb4c0',
							backgroundColor: task.completed ? colors.accent : 'white',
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
				<View style={{ flex: 1 }}>
					<Pressable
						onPress={onEdit}
						disabled={!onEdit}
						accessibilityRole={onEdit ? 'button' : undefined}
						accessibilityLabel={onEdit ? `编辑${task.title}` : undefined}
						style={({ pressed }) => [
							styles.taskContent,

							pressed && styles.pressed,
						]}
					>
						<View style={styles.taskDetails}>
							<Text
								style={[
									styles.taskTitle,
									task.completed && styles.completedText,
								]}
							>
								{task.title}
							</Text>
							{task.notes ? (
								<Text style={styles.listDescription}>{task.notes}</Text>
							) : null}
						</View>
					</Pressable>
				</View>
				<ProgressArrow
					task={task}
					expanded={expanded}
					toggle={() => setExpanded((v) => !v)}
				/>
			</View>
			{tracked && expanded && (
				<View style={{ marginLeft: 47, marginTop: -10 }}>
					<TaskProgress task={task} />
				</View>
			)}
		</View>
	);
}
