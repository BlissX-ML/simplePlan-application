import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { usePlanStore } from '@/stores/plan';
import type { Task } from '@/type/plan';

export function DeletePlan({
	task,
	onClose,
}: {
	task: Task;
	onClose: () => void;
}) {
	const [confirm, setConfirm] = useState(false);
	return (
		<View style={{ flexDirection: 'row', gap: 20, marginTop: 12 }}>
			<Pressable
				accessibilityRole="button"
				hitSlop={6}
				onPress={() => {
					if (!confirm) return setConfirm(true);
					usePlanStore.getState().deletePlan(task);
					onClose();
				}}
			>
				<Text style={{ color: '#ac3434' }}>
					{confirm ? '确认永久删除？' : '删除计划'}
				</Text>
			</Pressable>
			{confirm ? (
				<Pressable
					accessibilityRole="button"
					hitSlop={6}
					onPress={() => setConfirm(false)}
				>
					<Text>取消</Text>
				</Pressable>
			) : null}
		</View>
	);
}
