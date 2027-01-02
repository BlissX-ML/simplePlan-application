import { colors } from '@/constants/colors';
import { Icon } from '@/components/sky';
import { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import * as Picker from 'expo-image-picker';
import { Popup } from '../popup/popup';
import { styles } from '../popup/styles';
import { syncPlans, useAccountStore } from '@/stores/account';
import { usePlanStore } from '@/stores/plan';
import { requestApi } from '@/utils/api';
import type { Task } from '@/type/plan';

export function ProgressArrow({
	task,
	expanded,
	toggle,
}: {
	task: Task;
	expanded: boolean;
	toggle: () => void;
}) {
	if (!task.progress || task.progress.paused) return null;
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={(expanded ? '收起进度 ' : '展开进度 ') + task.title}
			accessibilityState={{ expanded }}
			onPress={toggle}
			style={{
				width: 44,
				height: 44,
				alignItems: 'center',
				justifyContent: 'center',
			}}
		>
			<Icon
				name={expanded ? 'down' : 'right'}
				size={18}
				color={colors.secondary}
			/>
		</Pressable>
	);
}

export function TaskProgress({ task }: { task: Task }) {
	const [open, setOpen] = useState(false);
	const p = task.progress;
	if (!p || p.paused) return null;
	const percent =
		p.current === p.target
			? 100
			: Math.min(99, Math.floor((p.current * 100) / p.target + 1e-9));
	const color =
		percent < 20
			? '#bd5844'
			: percent < 50
				? '#bd791e'
				: percent < 80
					? '#638342'
					: percent < 100
						? '#21846e'
						: '#126447';
	return (
		<View style={{ paddingRight: 12, paddingBottom: 15, gap: 6 }}>
			<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
				<Text
					style={{
						color: colors.secondary,
						fontSize: 13,
						flex: 1,
						fontVariant: ['tabular-nums'],
					}}
				>
					{p.current} / {p.target} {p.unit} ·{' '}
					<Text style={{ color, fontWeight: '600' }}>{percent}%</Text>
				</Text>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel={'更新进度 ' + task.title}
					hitSlop={{ top: 4, bottom: 10, left: 6, right: 6 }}
					onPress={() => setOpen(true)}
					style={{ paddingVertical: 3, paddingLeft: 12 }}
				>
					<Text
						style={{ color: colors.accent, fontSize: 13, fontWeight: '600' }}
					>
						更新
					</Text>
				</Pressable>
			</View>
			<View
				accessibilityRole="progressbar"
				accessibilityValue={{ min: 0, max: p.target, now: p.current }}
				style={{ height: 6, borderRadius: 3, backgroundColor: '#eeeef0' }}
			>
				<View
					style={{
						height: 6,
						borderRadius: 3,
						width: ((p.current / p.target) * 100 + '%') as `${number}%`,
						backgroundColor: color,
					}}
				/>
			</View>
			{open && (
				<UpdateProgress
					task={task}
					progress={p}
					close={() => setOpen(false)}
				/>
			)}
		</View>
	);
}

function UpdateProgress({
	task,
	progress: p,
	close,
}: {
	task: Task;
	progress: NonNullable<Task['progress']>;
	close: () => void;
}) {
	const [value, setValue] = useState('');
	const [asset, setAsset] = useState<Picker.ImagePickerAsset>();
	const [previous, setPrevious] = useState('');
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);
	const current = Number(value);
	const valid =
		/^\d{1,9}(?:\.\d{1,2})?$/.test(value.trim()) &&
		current > 0 &&
		current <= p.target;
	async function run(action: 'pick' | 'save' | 'view') {
		if (busy) return;
		setBusy(true);
		setError('');
		try {
			if (action === 'pick') {
				const result = await Picker.launchImageLibraryAsync({
					mediaTypes: ['images'],
					quality: 0.75,
				});
				if (result.canceled) return;
				const file = result.assets[0];
				if ((file.fileSize ?? 0) > 5 * 1024 * 1024)
					throw new Error('请选择不超过 5 MB 的图片。');
				setAsset(file);
				setPrevious('');
				return;
			}
			const token = useAccountStore.getState().session?.accessToken;
			if (!token) throw new Error('请先登录。');
			const headers = { Authorization: 'Bearer ' + token };
			const path = '/v1/plans/' + task.id;
			if (action === 'view') {
				const res = await requestApi(path + '/proof', { headers }, '计划');
				if (!res.ok) throw new Error('暂时无法查看凭证。');
				const data = await res.json();
				if (useAccountStore.getState().session?.accessToken === token)
					setPrevious(data.uri);
				return;
			}
			if (!valid || !asset) return;
			const body = new FormData();
			body.append('current', String(current));
			body.append('revision', String(p.revision ?? 0));
			body.append(
				'proof',
				asset.file ??
					({
						uri: asset.uri,
						name: asset.fileName ?? 'proof.jpg',
						type: asset.mimeType ?? 'image/jpeg',
					} as unknown as Blob),
			);
			await syncPlans(token);
			const res = await requestApi(
				path + '/progress',
				{ method: 'POST', headers, body },
				'计划',
			);
			if (res.status === 409) throw new Error('进度已变化，请刷新计划后重试。');
			if (res.status === 413) throw new Error('图片过大，请换一张更小的图片。');
			if (res.status === 400) throw new Error('请选择 JPG、PNG 或 WebP 图片。');
			if (!res.ok) throw new Error('上传失败，请稍后重试。');
			const saved = await res.json();
			if (useAccountStore.getState().session?.accessToken !== token) return;
			const { category, id } = task;
			usePlanStore.setState(({ tasksCategoryDetail: groups }) => ({
				...(saved.completed &&
					!task.completed && {
						achievement: { title: task.title, amount: p.target + ' ' + p.unit },
					}),
				tasksCategoryDetail: {
					...groups,
					[category]: groups[category].map((t) =>
						t.id === id
							? {
									...t,
									progress: saved.progress,
									completed: saved.completed,
									status: saved.status,
									startedOn: saved.startedOn,
									completedOn: saved.completedOn,
								}
							: t,
					),
				},
			}));
			close();
		} catch (e) {
			setError(e instanceof Error ? e.message : '更新失败，请重试。');
		} finally {
			setBusy(false);
		}
	}
	return (
		<Popup
			title="更新进度"
			autoHeight
			onClose={() => {
				if (!busy) close();
			}}
			confirmText={busy ? '处理中…' : '保存进度'}
			disabled={busy || !valid || !asset}
			onConfirm={() => run('save')}
		>
			<View style={{ gap: 12 }}>
				<Text style={styles.label}>
					{task.title} · {p.current} / {p.target} {p.unit}
				</Text>
				<TextInput
					style={styles.input}
					accessibilityLabel="累计完成量"
					placeholder={'累计完成量（' + p.unit + '）'}
					keyboardType="decimal-pad"
					maxLength={12}
					value={value}
					editable={!busy}
					onChangeText={setValue}
				/>
				<Text style={{ color: colors.muted }}>
					{value && !valid
						? '请输入大于 0 且不超过目标的数值，最多两位小数。'
						: current === p.target
							? '保存后将自动标记为已完成。'
							: valid && current < p.current
								? '保存后将下调进度。'
								: '填写截至目前的总量，包含上次已完成的部分。'}
				</Text>
				{p.current > 0 && !asset && (
					<Pressable
						disabled={busy}
						onPress={() => run('view')}
					>
						<Text style={{ color: colors.accent, paddingVertical: 6 }}>
							查看上次凭证 · {p.updatedOn}
						</Text>
					</Pressable>
				)}
				{asset || previous ? (
					<Image
						source={{ uri: asset?.uri ?? previous }}
						resizeMode="contain"
						style={{ height: 164, width: '100%' }}
					/>
				) : null}
				<Pressable
					accessibilityRole="button"
					disabled={busy}
					onPress={() => run('pick')}
					style={{
						backgroundColor: colors.selection,
						padding: 15,
						borderRadius: 12,
					}}
				>
					<Text style={{ color: colors.accent, textAlign: 'center' }}>
						{asset ? '更换图片' : '＋ 选择照片或截图（必填）'}
					</Text>
				</Pressable>
				<Text style={{ color: colors.muted, fontSize: 13 }}>
					最多 5 MB。仅保留最新凭证，请遮挡个人敏感信息。
				</Text>
				{error ? <Text style={styles.error}>{error}</Text> : null}
			</View>
		</Popup>
	);
}
