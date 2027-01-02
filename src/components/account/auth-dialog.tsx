import { colors } from '@/constants/colors';
import { PasswordInput } from '@/components/account/password-input';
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
import { registerAccount } from '@/utils/login';
import {
	PASSWORD_MAX_LENGTH,
	PASSWORD_RULE,
	validNewPassword,
} from '../../../server/src/password-policy.mjs';

export function AuthDialog({
	mode,
	initialPhone,
	onClose,
	onRegistered,
}: {
	mode: 'register' | 'recover';
	initialPhone: string;
	onClose: () => void;
	onRegistered: (phone: string) => void;
}) {
	const [phone, setPhone] = useState(initialPhone);
	const [password, setPassword] = useState('');
	const [confirmation, setConfirmation] = useState('');
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const registering = mode === 'register';

	function close() {
		if (!pending) onClose();
	}

	async function register() {
		if (pending) return;
		if (!/^1\d{10}$/.test(phone)) {
			setMessage('请输入 11 位中国大陆手机号。');
			return;
		}
		if (!validNewPassword(password)) {
			setMessage(PASSWORD_RULE);
			return;
		}
		if (confirmation !== password) {
			setMessage('两次输入的密码不一致。');
			return;
		}
		setPending(true);
		setMessage(null);
		try {
			await registerAccount(phone, password);
			onRegistered(phone);
		} catch (error) {
			setMessage(error instanceof Error ? error.message : '注册失败，请重试。');
		} finally {
			setPending(false);
		}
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
					onPress={close}
					accessibilityRole="button"
					accessibilityLabel="关闭弹窗"
				/>
				<View
					style={styles.card}
					accessibilityViewIsModal
				>
					<Text
						style={styles.title}
						accessibilityRole="header"
					>
						{registering ? '注册账户' : '找回密码'}
					</Text>
					{registering ? (
						<ScrollView
							style={styles.body}
							contentContainerStyle={styles.fields}
							keyboardShouldPersistTaps="handled"
						>
							<View style={styles.field}>
								<Text
									style={styles.label}
									accessible={false}
								>
									手机号：
								</Text>
								<TextInput
									value={phone}
									onChangeText={(value) =>
										setPhone(value.replace(/\D/g, '').slice(0, 11))
									}
									placeholderTextColor="#a1a9b5"
									placeholder="请输入手机号"
									accessibilityLabel="手机号"
									keyboardType="phone-pad"
									autoComplete="tel-national"
									maxLength={11}
									editable={!pending}
									style={[styles.input, styles.fieldControl]}
								/>
							</View>
							<View style={styles.field}>
								<Text
									style={styles.label}
									accessible={false}
								>
									密码：
								</Text>
								<PasswordInput
									containerStyle={styles.fieldControl}
									value={password}
									onChangeText={setPassword}
									placeholderTextColor="#a1a9b5"
									placeholder="请输入密码"
									accessibilityLabel="密码"
									autoComplete="new-password"
									autoCapitalize="none"
									autoCorrect={false}
									maxLength={PASSWORD_MAX_LENGTH}
									editable={!pending}
									style={styles.input}
								/>
							</View>
							<Text style={styles.hint}>{PASSWORD_RULE}</Text>
							<View style={styles.field}>
								<Text
									style={styles.label}
									accessible={false}
								>
									密码验证：
								</Text>
								<PasswordInput
									containerStyle={styles.fieldControl}
									value={confirmation}
									onChangeText={setConfirmation}
									placeholderTextColor="#a1a9b5"
									placeholder="请再次输入密码"
									accessibilityLabel="密码验证"
									autoComplete="new-password"
									autoCapitalize="none"
									autoCorrect={false}
									maxLength={PASSWORD_MAX_LENGTH}
									editable={!pending}
									style={styles.input}
								/>
							</View>
							{message ? (
								<Text
									style={styles.error}
									accessibilityRole="alert"
								>
									{message}
								</Text>
							) : null}
						</ScrollView>
					) : (
						<Text style={styles.hint}>短信找回密码暂未开通。</Text>
					)}
					<View style={styles.actions}>
						{registering ? (
							<Pressable
								onPress={close}
								disabled={pending}
								style={styles.button}
								accessibilityRole="button"
							>
								<Text style={styles.hint}>取消</Text>
							</Pressable>
						) : null}
						<Pressable
							onPress={registering ? register : close}
							disabled={pending}
							style={styles.button}
							accessibilityRole="button"
						>
							<Text style={styles.confirm}>
								{registering ? (pending ? '注册中…' : '注册') : '确定'}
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
	body: { flexGrow: 0, flexShrink: 1 },
	fields: { gap: 9 },
	field: { flexDirection: 'row', alignItems: 'center', gap: 8 },
	label: { width: 76, color: colors.ink, fontSize: 14 },
	hint: { color: '#556579', fontSize: 13, lineHeight: 19 },
	fieldControl: { flex: 1 },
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
	error: { color: '#b23e46', fontSize: 13 },
});
