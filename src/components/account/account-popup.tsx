import { colors } from '@/constants/colors';
import {
	parseProfileTags,
	MAX_TAGS,
	MAX_TAG_CHARS,
} from '../../../server/src/profile-tags.mjs';
import { useCover, saveCover } from '@/stores/cover';
import { InsidePopup, Popup } from '@/components/popup/popup';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import dayjs from 'dayjs';
import { AvatarCrop } from './avatar-crop';
import { DatePickerPopup } from '@/components/popup/date-input';
import {
	Image,
	Platform,
	Modal,
	KeyboardAvoidingView,
	ScrollView,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles as popupStyles } from '@/components/popup/styles';
import { maskPhone, saveAccountProfile, type Profile } from '@/utils/account';
import { ProfileAvatar } from './profile-avatar';

export function AccountPopup({
	profile,
	accessToken,
	onClose,
	onSave,
	onChangePassword,
}: {
	profile: Profile;
	accessToken: string | null;
	onClose: () => void;
	onSave: (profile: Profile) => void;
	onChangePassword: () => void;
}) {
	const savedCover = useCover();
	const [cover, setCover] = useState<
		ImagePicker.ImagePickerAsset | null | undefined
	>();
	const preview = cover === undefined ? savedCover : cover?.uri;
	async function chooseCover() {
		setChoosingImage(true);
		setError(null);
		try {
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ['images'],
				quality: 0.8,
				allowsEditing: false,
			});
			if (!result.canceled) setCover(result.assets[0]);
		} catch {
			setError('无法读取背景图，请重试。');
		} finally {
			setChoosingImage(false);
		}
	}
	const [draft, setDraft] = useState(profile);
	const [error, setError] = useState<string | null>(null);
	const [choosingImage, setChoosingImage] = useState(false);
	const [avatar, setAvatar] = useState<ImagePicker.ImagePickerAsset | null>(
		null,
	);
	const [saving, setSaving] = useState(false);

	const [crop, setCrop] = useState<ImagePicker.ImagePickerAsset | null>(null);
	const [field, setField] = useState<Field | null>(null);
	const [text, setText] = useState('');
	const tagInput = parseProfileTags(field === 'tags' ? text : '');
	const busy = choosingImage || saving;
	function applyAvatar(asset: ImagePicker.ImagePickerAsset) {
		setAvatar(asset);
		setDraft((current) => ({ ...current, avatarUri: asset.uri }));
		setCrop(null);
	}
	async function chooseAvatar() {
		setChoosingImage(true);
		setError(null);
		try {
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ['images'],
				allowsEditing: Platform.OS !== 'web',
				aspect: [1, 1],
				quality: 0.45,
			});
			if (!result.canceled && result.assets[0]) {
				if (Platform.OS === 'web') {
					const asset = result.assets[0];
					if (asset.file && asset.uri.startsWith('blob:'))
						URL.revokeObjectURL(asset.uri);
					setCrop(asset);
				} else applyAvatar(result.assets[0]);
			}
		} catch {
			setError('无法打开相册，请重试。');
		} finally {
			setChoosingImage(false);
		}
	}

	async function save() {
		if (saving || choosingImage) return;
		setSaving(true);
		setError(null);
		try {
			const onlyCover = cover !== undefined && draft === profile && !avatar;
			const updated = onlyCover
				? profile
				: await saveAccountProfile(
						draft,
						accessToken,
						avatar
							? {
									uri: avatar.uri,
									name: avatar.fileName ?? 'avatar',
									type: avatar.mimeType ?? 'application/octet-stream',
									file: avatar.file,
								}
							: undefined,
					);
			if (cover !== undefined) await saveCover(profile.phone, cover);
			onSave(updated);
		} catch (cause) {
			setError(
				cause instanceof Error ? cause.message : '账户保存失败，请重试。',
			);
		} finally {
			setSaving(false);
		}
	}

	function update(key: Field, value: string) {
		setDraft((current) => ({ ...current, [key]: value.trim() }));
		setError(null);
		setField(null);
	}
	function row(key: Field) {
		const value = draft[key];
		return (
			<Pressable
				disabled={busy}
				accessibilityRole="button"
				onPress={() => {
					setText(value ?? '');
					setField(key);
					setError(null);
				}}
				style={styles.row}
			>
				<Text style={styles.label}>{labels[key]}</Text>
				<Text
					numberOfLines={key === 'bio' ? 3 : 1}
					style={[styles.value, !value && styles.placeholder]}
				>
					{value || '未填写'}
				</Text>
				<Text style={styles.arrow}>›</Text>
			</Pressable>
		);
	}
	const editing =
		field && field !== 'birthday' && field !== 'gender' ? field : null;
	return (
		<Modal
			animationType="slide"
			onRequestClose={() => {
				if (field) setField(null);
				else if (!busy) onClose();
			}}
		>
			<SafeAreaView style={styles.page}>
				<KeyboardAvoidingView
					style={styles.container}
					behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				>
					<View style={styles.bar}>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="返回"
							disabled={busy}
							onPress={onClose}
							style={styles.back}
						>
							<Text style={styles.backIcon}>‹</Text>
						</Pressable>
						<Text style={styles.title}>编辑资料</Text>
					</View>
					<ScrollView
						keyboardShouldPersistTaps="handled"
						contentContainerStyle={styles.content}
					>
						<Pressable
							onPress={chooseAvatar}
							disabled={busy}
							style={styles.avatar}
							accessibilityRole="button"
							accessibilityLabel="从相册更换头像"
						>
							<ProfileAvatar
								name={draft.nickname}
								uri={draft.avatarUri}
								size={92}
							/>
							<View style={styles.badge}>
								<View style={styles.camera}>
									<View style={styles.lens} />
								</View>
								<View style={styles.top} />
							</View>
						</Pressable>
						{avatar ? (
							<Pressable
								disabled={busy}
								onPress={() => {
									setAvatar(null);
									setDraft((d) => ({ ...d, avatarUri: profile.avatarUri }));
									setError(null);
								}}
							>
								<Text style={styles.undo}>撤销头像更改</Text>
							</Pressable>
						) : null}
						<View style={[styles.group, { paddingVertical: 14, gap: 9 }]}>
							<View
								style={{
									flexDirection: 'row',
									alignItems: 'center',
									justifyContent: 'space-between',
								}}
							>
								<Text style={styles.label}>页面背景图</Text>
								{preview ? (
									<Pressable
										disabled={busy}
										accessibilityRole="button"
										hitSlop={8}
										onPress={() => setCover(null)}
									>
										<Text style={{ color: colors.secondary }}>恢复默认</Text>
									</Pressable>
								) : null}
							</View>
							<Pressable
								accessibilityRole="button"
								accessibilityLabel="从相册更换背景图"
								disabled={busy}
								onPress={chooseCover}
							>
								<Image
									source={
										preview
											? { uri: preview }
											: require('@/assets/images/winter.jpg')
									}
									resizeMode="cover"
									style={{ width: '100%', height: 128, borderRadius: 14 }}
								/>
								<View
									style={{
										position: 'absolute',
										bottom: 10,
										right: 10,
										borderRadius: 16,
										paddingVertical: 7,
										paddingHorizontal: 13,
										backgroundColor: 'rgba(18,39,70,.76)',
									}}
								>
									<Text style={{ color: 'white', fontSize: 13 }}>
										更换背景图
									</Text>
								</View>
							</Pressable>
							<Text style={{ color: colors.muted, fontSize: 12 }}>
								用于本机的首页和「我的」，建议选择横图
							</Text>
						</View>
						<View style={styles.group}>
							{row('nickname')}
							<View style={styles.row}>
								<Text style={styles.label}>登录手机号</Text>
								<Text style={styles.value}>{maskPhone(draft.phone)}</Text>
							</View>
							{row('email')}
						</View>
						<View style={styles.group}>
							{row('bio')}
							{row('tags')}
						</View>
						<View style={styles.group}>
							{row('gender')}
							{row('birthday')}
						</View>
						<Pressable
							style={styles.group}
							disabled={busy}
							onPress={onChangePassword}
							accessibilityRole="button"
						>
							<View style={styles.row}>
								<Text style={styles.value}>修改密码</Text>
								<Text style={styles.arrow}>›</Text>
							</View>
						</Pressable>
					</ScrollView>
					<View style={styles.footer}>
						{error ? (
							<Text
								accessibilityRole="alert"
								style={popupStyles.error}
							>
								{error}
							</Text>
						) : null}
						<Pressable
							accessibilityRole="button"
							disabled={busy}
							style={[popupStyles.confirmButton, busy && popupStyles.disabled]}
							onPress={save}
						>
							<Text style={popupStyles.confirmText}>
								{saving ? '保存中…' : '保存'}
							</Text>
						</Pressable>
					</View>
				</KeyboardAvoidingView>
				<InsidePopup.Provider value>
					{editing ? (
						<Popup
							autoHeight
							title={'编辑' + labels[editing]}
							disabled={
								(editing === 'nickname' && !text.trim()) ||
								(editing === 'tags'
									? !!tagInput.error
									: Array.from(text.trim()).length > limits[editing])
							}
							onClose={() => setField(null)}
							onConfirm={() => {
								if (!tagInput.error)
									update(
										editing,
										editing === 'tags' ? tagInput.tags.join(' ') : text,
									);
							}}
						>
							<TextInput
								autoFocus
								value={text}
								accessibilityLabel={labels[editing]}
								onChangeText={(value) =>
									setText(
										editing === 'nickname'
											? Array.from(value).slice(0, limits.nickname).join('')
											: value,
									)
								}
								autoCapitalize="none"
								keyboardType={editing === 'email' ? 'email-address' : 'default'}
								multiline={editing === 'bio' || editing === 'tags'}
								placeholder={
									editing === 'tags'
										? '用空格或逗号分隔，如 阅读 摄影'
										: '请输入' + labels[editing]
								}
								placeholderTextColor="#a1a9b5"
								style={[popupStyles.input, editing === 'bio' && styles.bio]}
							/>
							{editing === 'tags' ? (
								<View style={{ gap: 7 }}>
									<Text style={popupStyles.hint}>
										用空格或逗号分隔，重复标签自动合并
									</Text>
									<Text style={popupStyles.hint}>
										标签 {tagInput.tags.length} / {MAX_TAGS} 个　共{' '}
										{tagInput.length} / {MAX_TAG_CHARS} 字
									</Text>
									{tagInput.error ? (
										<Text
											accessibilityRole="alert"
											style={popupStyles.error}
										>
											{tagInput.error}
										</Text>
									) : null}
								</View>
							) : (
								<Text style={popupStyles.hint}>
									{Array.from(text.trim()).length} / {limits[editing]}
								</Text>
							)}
						</Popup>
					) : null}
					{field === 'gender' ? (
						<Popup
							autoHeight
							title="性别"
							onClose={() => setField(null)}
							onConfirm={() => update('gender', text)}
						>
							{['男', '女', '保密', ''].map((item) => (
								<Pressable
									accessibilityRole="radio"
									accessibilityState={{ checked: text === item }}
									key={item}
									onPress={() => setText(item)}
									style={styles.row}
								>
									<Text style={styles.value}>{item || '未填写'}</Text>
									<Text style={styles.check}>{text === item ? '✓' : ''}</Text>
								</Pressable>
							))}
						</Popup>
					) : null}
					{field === 'birthday' ? (
						<DatePickerPopup
							title="生日"
							value={draft.birthday || dayjs().format('YYYY-MM-DD')}
							onClose={() => setField(null)}
							onConfirm={(date) => {
								if (date > dayjs().format('YYYY-MM-DD')) {
									setField(null);
									setError('生日不能晚于今天。');
									return;
								}
								update('birthday', date);
							}}
						/>
					) : null}
				</InsidePopup.Provider>
				{crop ? (
					<AvatarCrop
						asset={crop}
						onClose={() => setCrop(null)}
						onConfirm={applyAvatar}
					/>
				) : null}
			</SafeAreaView>
		</Modal>
	);
}

const labels = {
	nickname: '名字',
	email: '邮箱',
	bio: '简介',
	tags: '标签',
	gender: '性别',
	birthday: '生日',
};
type Field = keyof typeof labels;
const limits = { nickname: 10, email: 254, bio: 160 };
const styles = StyleSheet.create({
	page: { flex: 1, backgroundColor: colors.field },
	container: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
	bar: { height: 54, alignItems: 'center', justifyContent: 'center' },
	back: {
		position: 'absolute',
		left: 4,
		width: 46,
		height: 46,
		alignItems: 'center',
		justifyContent: 'center',
	},
	backIcon: { fontSize: 34, lineHeight: 38, color: '#303948' },
	title: { fontSize: 18, fontWeight: '600', color: '#273345' },
	content: { paddingHorizontal: 16, gap: 14, paddingBottom: 18 },
	avatar: { alignSelf: 'center', marginVertical: 12 },
	badge: {
		position: 'absolute',
		bottom: 0,
		right: 0,
		width: 26,
		height: 26,
		borderRadius: 13,
		backgroundColor: '#364153',
		alignItems: 'center',
		justifyContent: 'center',
	},
	camera: {
		width: 16,
		height: 12,
		borderRadius: 3,
		borderWidth: 1.5,
		borderColor: 'white',
		alignItems: 'center',
		justifyContent: 'center',
	},
	lens: {
		width: 6,
		height: 6,
		borderRadius: 3,
		borderWidth: 1.5,
		borderColor: 'white',
	},
	top: {
		position: 'absolute',
		width: 7,
		height: 3,
		top: 5,
		backgroundColor: 'white',
		borderRadius: 1,
	},
	undo: { color: '#63738c', textAlign: 'center', marginBottom: 6 },
	group: {
		backgroundColor: '#fff',
		borderRadius: 15,
		paddingHorizontal: 16,
		overflow: 'hidden',
	},
	row: {
		minHeight: 54,
		paddingVertical: 12,
		flexDirection: 'row',
		alignItems: 'center',
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: '#eef0f3',
		gap: 8,
	},
	label: { width: 96, color: '#77808c', fontSize: 15 },
	value: { flex: 1, color: '#2c3543', fontSize: 16, lineHeight: 23 },
	placeholder: { color: '#a1a9b5' },
	arrow: { fontSize: 23, color: '#bec5cf' },
	footer: { padding: 16, gap: 10 },
	check: { color: colors.accent, fontSize: 18 },
	bio: { minHeight: 100, textAlignVertical: 'top' },
});
