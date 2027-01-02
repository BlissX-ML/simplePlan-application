import { colors } from '@/constants/colors';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { Task } from '@/type/plan';
import { styles } from './styles';

export function useTracking(original?: Task['progress']) {
	const [enabled, setEnabled] = useState(!!original && !original.paused);
	const [target, setTarget] = useState(original ? String(original.target) : '');
	const [unit, setUnit] = useState(original?.unit ?? '');
	const amount = Number(target);
	const current = original?.current ?? 0;
	const error = !enabled
		? ''
		: !/^\d{1,9}(?:\.\d{1,2})?$/.test(target.trim()) ||
			  amount <= 0 ||
			  amount > 999999999 ||
			  !unit.trim()
			? '请填写正数目标（最多两位小数）和单位。'
			: amount !== original?.target && amount <= current
				? '新目标需要大于已完成量。'
				: '';
	const progress = enabled
		? { ...original, target: amount, current, unit: unit.trim(), paused: false }
		: original
			? { ...original, paused: true }
			: undefined;
	return {
		enabled,
		setEnabled,
		target,
		setTarget,
		unit,
		setUnit,
		error,
		progress,
	};
}
export function TrackingFields({
	draft,
	disabled = false,
}: {
	draft: ReturnType<typeof useTracking>;
	disabled?: boolean;
}) {
	const { enabled, setEnabled, target, setTarget, unit, setUnit, progress } =
		draft;
	return (
		<View style={{ gap: 8 }}>
			<View style={styles.optionLine}>
				<Text style={[styles.label, { flex: 1 }]}>进度追踪</Text>
				<Pressable
					accessibilityRole="switch"
					accessibilityLabel="进度追踪"
					accessibilityState={{ checked: enabled, disabled }}
					onPress={() => setEnabled(!enabled)}
					disabled={disabled}
					hitSlop={8}
					style={({ pressed }) => ({
						width: 48,
						height: 28,
						padding: 3,
						borderRadius: 14,
						backgroundColor: enabled ? colors.accent : '#c9cdd5',
						alignItems: enabled ? 'flex-end' : 'flex-start',
						opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
					})}
				>
					<View
						style={{
							height: 22,
							width: 22,
							borderRadius: 11,
							backgroundColor: 'white',
						}}
					/>
				</Pressable>
			</View>
			{enabled ? (
				<>
					<View style={{ flexDirection: 'row', gap: 12 }}>
						<View style={{ flex: 1, gap: 6 }}>
							<Text style={styles.label}>目标值</Text>
							<TextInput
								accessibilityLabel="目标值"
								placeholder="如 100"
								keyboardType="decimal-pad"
								value={target}
								onChangeText={setTarget}
								editable={!disabled}
								style={styles.input}
								maxLength={12}
							/>
						</View>
						<View style={{ flex: 1, gap: 6 }}>
							<Text style={styles.label}>
								{progress?.current ? '单位' : '单位（自填）'}
							</Text>
							<TextInput
								accessibilityLabel="单位"
								placeholder="如 公里、页、组"
								value={unit}
								onChangeText={setUnit}
								editable={!disabled && !progress?.current}
								maxLength={10}
								style={styles.input}
							/>
						</View>
					</View>
					<Text style={styles.hint}>
						{progress?.current
							? '已记录 ' + progress.current + ' ' + unit + '，单位已锁定。'
							: '从 0 开始，更新时需附照片或截图，达标后自动完成。'}
					</Text>
				</>
			) : progress ? (
				<Text style={styles.hint}>关闭后保留进度和凭证，可随时重新开启。</Text>
			) : null}
		</View>
	);
}
