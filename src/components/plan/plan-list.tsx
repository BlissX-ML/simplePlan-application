import { Text, View } from 'react-native';
import type { Task } from '@/type/plan';
import { TaskRow } from './task-row';
import { styles } from './styles';

type Props = {
	tasks: Task[];
	onToggle: (taskId: number) => void;
	onEdit?: (task: Task) => void;
};

export function PlanList({ tasks, onToggle, onEdit }: Props) {
	return (
		<View style={[styles.list, styles.checklist]}>
			{tasks.length === 0 ? (
				<Text style={styles.hint}>暂无计划，点击右下角＋添加</Text>
			) : null}
			{tasks.map((task, index) => (
				<TaskRow
					key={task.id}
					task={task}
					index={index}
					onToggle={() => onToggle(task.id)}
					onEdit={onEdit ? () => onEdit(task) : undefined}
				/>
			))}
		</View>
	);
}
