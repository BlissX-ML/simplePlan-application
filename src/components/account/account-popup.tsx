import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Popup } from '@/components/popup/popup';
import { styles as popupStyles } from '@/components/popup/styles';
import { saveAccountProfile, type Profile } from '@/utils/account';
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
	const [draft, setDraft] = useState(profile);
	const [error, setError] = useState<string | null>(null);
	const [choosingImage, setChoosingImage] = useState(false);
	const [avatar, setAvatar] = useState<ImagePicker.ImagePickerAsset | null>(
		null,
	);
	const [saving, setSaving] = useState(false);

	async function chooseAvatar() {
		setChoosingImage(true);
		setError(null);
		try {
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ['images'],
				quality: 0.8,
			});
			if (!result.canceled && result.assets[0]) {
				setAvatar(result.assets[0]);
				const avatarUri = result.assets[0].uri;
				setDraft((current) => ({ ...current, avatarUri }));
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
			const updated = await saveAccountProfile(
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
			onSave(updated);
		} catch (cause) {
			setError(
				cause instanceof Error ? cause.message : '账户保存失败，请重试。',
			);
		} finally {
			setSaving(false);
		}
	}

	return (
		<Popup
			title="账户"
			onClose={onClose}
			onConfirm={save}
			confirmText={saving ? '保存中…' : '保存'}
			disabled={choosingImage || saving}
		>
			<Pressable
				onPress={chooseAvatar}
				disabled={choosingImage || saving}
				style={styles.avatarButton}
				accessibilityRole="button"
				accessibilityLabel="从相册更换头像"
			>
				<ProfileAvatar
					name={draft.nickname}
					uri={draft.avatarUri}
					size={64}
				/>
				<Text style={styles.avatarLink}>更换头像</Text>
			</Pressable>
			<View style={popupStyles.field}>
				<Text style={popupStyles.label}>昵称</Text>
				<TextInput
					accessibilityLabel="昵称"
					autoComplete="nickname"
					value={draft.nickname}
					maxLength={24}
					editable={!saving}
					onChangeText={(nickname) =>
						setDraft((current) => ({ ...current, nickname }))
					}
					style={popupStyles.input}
				/>
			</View>
			<View style={popupStyles.field}>
				<Text style={popupStyles.label}>手机号</Text>
				<TextInput
					accessibilityLabel="手机号"
					autoComplete="tel"
					keyboardType="phone-pad"
					value={draft.phone}
					placeholder="请输入手机号"
					maxLength={11}
					editable={!saving}
					onChangeText={(phone) =>
						setDraft((current) => ({ ...current, phone }))
					}
					style={popupStyles.input}
				/>
			</View>
			<View style={popupStyles.field}>
				<Text style={popupStyles.label}>邮箱</Text>
				<TextInput
					accessibilityLabel="邮箱"
					autoComplete="email"
					autoCapitalize="none"
					keyboardType="email-address"
					value={draft.email}
					placeholder="请输入邮箱"
					editable={!saving}
					onChangeText={(email) =>
						setDraft((current) => ({ ...current, email }))
					}
					style={popupStyles.input}
				/>
			</View>
			<Pressable
				disabled={saving || choosingImage}
				onPress={onChangePassword}
				accessibilityRole="button"
				style={styles.passwordButton}
			>
				<Text style={styles.avatarLink}>修改密码</Text>
			</Pressable>
			{error ? (
				<Text
					accessibilityRole="alert"
					style={popupStyles.error}
				>
					{error}
				</Text>
			) : null}
		</Popup>
	);
}

const styles = StyleSheet.create({
	avatarButton: { alignSelf: 'center', alignItems: 'center', gap: 8 },
	avatarLink: { fontSize: 14, color: '#354c6e' },
	passwordButton: { minHeight: 44, justifyContent: 'center' },
});
