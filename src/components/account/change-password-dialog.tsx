import { colors } from '@/constants/colors';
import { useState } from 'react';
import {
	KeyboardAvoidingView,
	Modal,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import { changeAccountPassword } from '@/utils/login';
import {
	PASSWORD_MAX_LENGTH,
	PASSWORD_RULE,
	validNewPassword,
} from '../../../server/src/password-policy.mjs';

export function ChangePasswordDialog({
	accessToken,
	onClose,
}: {
	accessToken: string;
	onClose: () => void;
}) {
	const [oldPassword, setOldPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [confirmation, setConfirmation] = useState('');
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const [saved, setSaved] = useState(false);
	const fields = [
		{
			label: '旧密码',
			value: oldPassword,
			update: setOldPassword,
			autoComplete: 'current-password' as const,
		},
		{
			label: '新密码',
			value: newPassword,
			update: setNewPassword,
			autoComplete: 'new-password' as const,
		},
		{
			label: '确认新密码',
			value: confirmation,
			update: setConfirmation,
			autoComplete: 'new-password' as const,
		},
	];

	async function save() {
		if (saving) return;
		if (!validNewPassword(newPassword)) {
			setMessage(PASSWORD_RULE);
			return;
		}
		if (newPassword === oldPassword) {
			setMessage('新密码须与旧密码不同。');
			return;
		}
		if (newPassword !== confirmation) {
			setMessage('两次输入的新密码不一致。');
			return;
		}
		setSaving(true);
		setMessage(null);
		try {
			await changeAccountPassword(accessToken, oldPassword, newPassword);
			setOldPassword('');
			setNewPassword('');
			setConfirmation('');
			setSaved(true);
		} catch (error) {
			setMessage(error instanceof Error ? error.message : '密码更新失败。');
		} finally {
			setSaving(false);
		}
	}

	function close() {
		if (!saving) onClose();
	}

	return (
		<Modal
			transparent
			animationType="fade"
			onRequestClose={close}
		>
			<KeyboardAvoidingView
				style={styles.overlay}
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
			>
				<Pressable
					style={StyleSheet.absoluteFill}
					accessibilityRole="button"
					accessibilityLabel="关闭修改密码"
					onPress={close}
				/>
				<View
					style={styles.card}
					accessibilityViewIsModal
				>
					<Text
						accessibilityRole="header"
						style={styles.title}
					>
						{saved ? '密码已更新' : '修改密码'}
					</Text>
					{saved ? null : (
						<ScrollView
							style={styles.body}
							keyboardShouldPersistTaps="handled"
							contentContainerStyle={styles.fields}
						>
							{fields.map((field) => (
								<View
									key={field.label}
									style={styles.field}
								>
									<Text style={styles.label}>{field.label}</Text>
									<TextInput
										style={styles.input}
										accessibilityLabel={field.label}
										autoComplete={field.autoComplete}
										autoCapitalize="none"
										autoCorrect={false}
										secureTextEntry
										editable={!saving}
										maxLength={
											field.autoComplete === 'current-password'
												? 128
												: PASSWORD_MAX_LENGTH
										}
										value={field.value}
										onChangeText={field.update}
									/>
								</View>
							))}
							{message ? (
								<Text
									accessibilityRole="alert"
									style={styles.error}
								>
									{message}
								</Text>
							) : null}
						</ScrollView>
					)}
					<View style={styles.actions}>
						{!saved ? (
							<Pressable
								onPress={close}
								disabled={saving}
								style={styles.button}
								accessibilityRole="button"
							>
								<Text style={styles.label}>取消</Text>
							</Pressable>
						) : null}
						<Pressable
							onPress={saved ? close : save}
							disabled={
								saving ||
								(!saved && (!oldPassword || !newPassword || !confirmation))
							}
							style={({ pressed }) => [
								styles.button,
								pressed && styles.pressed,
							]}
							accessibilityRole="button"
						>
							<Text style={styles.confirm}>
								{saved ? '确定' : saving ? '保存中…' : '保存'}
							</Text>
						</Pressable>
					</View>
				</View>
			</KeyboardAvoidingView>
		</Modal>
	);
}

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(34,43,56,0.36)',
		padding: 20,
	},
	card: {
		width: '100%',
		maxWidth: 380,
		maxHeight: '100%',
		borderRadius: 12,
		padding: 18,
		gap: 12,
		backgroundColor: '#ffffff',
	},
	title: {
		textAlign: 'center',
		fontSize: 18,
		fontWeight: '600',
		color: colors.ink,
	},
	fields: { gap: 12, paddingVertical: 4 },
	body: { flexGrow: 0, flexShrink: 1 },
	field: { gap: 4 },
	label: { color: colors.ink, fontSize: 14 },
	input: {
		minHeight: 44,
		paddingHorizontal: 10,
		borderWidth: 1,
		borderColor: colors.line,
		borderRadius: 5,
		color: colors.ink,
	},
	actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
	button: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
	confirm: { color: colors.accent, fontSize: 14, fontWeight: '700' },
	pressed: { backgroundColor: colors.selection },
	error: { color: '#b23e46', fontSize: 13 },
});
