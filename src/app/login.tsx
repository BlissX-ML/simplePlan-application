import { colors } from '@/constants/colors';
import { SkyHeader } from '@/components/sky';
import { PasswordInput } from '@/components/account/password-input';
import { useState } from 'react';
import {
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthDialog } from '@/components/account/auth-dialog';
import { useAccountStore } from '@/stores/account';
import { loginWithPassword } from '@/utils/login';
import { styles as common } from '@/styles';

export default function LoginScreen() {
	const [phone, setPhone] = useState('');
	const [password, setPassword] = useState('');
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const [dialog, setDialog] = useState<'register' | 'recover' | null>(null);
	const signIn = useAccountStore((state) => state.signIn);
	const canSubmit = /^1\d{10}$/.test(phone) && !!password && !pending;

	async function logIn() {
		if (!canSubmit) return;
		setPending(true);
		setMessage(null);
		try {
			await signIn(await loginWithPassword(phone, password));
		} catch (error) {
			setMessage(error instanceof Error ? error.message : '登录失败。');
		} finally {
			setPending(false);
		}
	}

	return (
		<SafeAreaView
			style={common.screen}
			edges={['top', 'left', 'right', 'bottom']}
		>
			<ScrollView
				keyboardShouldPersistTaps="handled"
				contentContainerStyle={styles.page}
			>
				<SkyHeader title="趣计划" />
				<View style={styles.form}>
					<Text
						style={styles.title}
						accessibilityRole="header"
					>
						手机号登录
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
						style={styles.input}
					/>
					<PasswordInput
						value={password}
						onChangeText={setPassword}
						placeholderTextColor="#a1a9b5"
						placeholder="请输入密码"
						accessibilityLabel="密码"
						autoComplete="current-password"
						autoCapitalize="none"
						autoCorrect={false}
						maxLength={128}
						editable={!pending}
						onSubmitEditing={logIn}
						style={styles.input}
					/>
					{message ? (
						<Text
							accessibilityRole="alert"
							style={styles.error}
						>
							{message}
						</Text>
					) : null}
					<Pressable
						style={[styles.submit, !canSubmit && styles.disabled]}
						disabled={!canSubmit}
						onPress={logIn}
						accessibilityRole="button"
					>
						<Text style={styles.submitText}>
							{pending ? '登录中…' : '登录'}
						</Text>
					</Pressable>
					<View style={styles.links}>
						<Pressable
							disabled={pending}
							style={styles.link}
							onPress={() => setDialog('register')}
							accessibilityRole="button"
						>
							<Text style={styles.linkText}>注册账户</Text>
						</Pressable>
					</View>
				</View>
			</ScrollView>
			{dialog ? (
				<AuthDialog
					mode={dialog}
					initialPhone={phone}
					onClose={() => setDialog(null)}
					onRegistered={(number) => {
						setPhone(number);
						setPassword('');
						setMessage(null);
						setDialog(null);
					}}
				/>
			) : null}
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	page: {
		flexGrow: 1,
		padding: 16,
		width: '100%',
		maxWidth: 480,
		alignSelf: 'center',
	},
	form: {
		alignSelf: 'center',
		width: '100%',
		marginTop: -10,
		backgroundColor: 'white',
		borderRadius: 22,
		padding: 22,
		gap: 16,
	},
	title: {
		fontSize: 22,
		fontWeight: '700',
		color: colors.ink,
		marginBottom: 12,
	},
	input: {
		minHeight: 50,
		paddingHorizontal: 14,
		backgroundColor: colors.field,
		borderRadius: 14,
		borderWidth: 1,
		borderColor: colors.line,
		color: colors.ink,
	},
	submit: {
		minHeight: 48,
		justifyContent: 'center',
		alignItems: 'center',
		borderRadius: 14,
		backgroundColor: colors.accent,
	},
	submitText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
	disabled: { opacity: 0.5 },
	error: { color: '#b23e46', fontSize: 13 },
	links: { flexDirection: 'row', justifyContent: 'space-between' },
	link: { minHeight: 44, justifyContent: 'center' },
	linkText: { color: colors.accent, fontSize: 14 },
});
