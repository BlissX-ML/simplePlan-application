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
		<SafeAreaView style={common.screen}>
			<ScrollView
				keyboardShouldPersistTaps="handled"
				contentContainerStyle={styles.page}
			>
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
						placeholder="请输入手机号"
						accessibilityLabel="手机号"
						keyboardType="phone-pad"
						autoComplete="tel-national"
						maxLength={11}
						editable={!pending}
						style={styles.input}
					/>
					<TextInput
						value={password}
						onChangeText={setPassword}
						placeholder="请输入密码"
						accessibilityLabel="密码"
						autoComplete="current-password"
						autoCapitalize="none"
						autoCorrect={false}
						secureTextEntry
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
						<Pressable
							disabled={pending}
							style={styles.link}
							onPress={() => setDialog('recover')}
							accessibilityRole="button"
						>
							<Text style={styles.linkText}>忘记密码</Text>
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
	page: { flexGrow: 1, justifyContent: 'center', padding: 24 },
	form: { alignSelf: 'center', width: '100%', maxWidth: 400, gap: 14 },
	title: {
		fontSize: 29,
		fontWeight: '700',
		color: '#283343',
		marginBottom: 12,
	},
	input: {
		minHeight: 50,
		paddingHorizontal: 14,
		backgroundColor: '#ffffff',
		borderRadius: 6,
		borderWidth: 1,
		borderColor: '#dfe5ee',
		color: '#283343',
	},
	submit: {
		minHeight: 48,
		justifyContent: 'center',
		alignItems: 'center',
		borderRadius: 6,
		backgroundColor: '#354c6e',
	},
	submitText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
	disabled: { opacity: 0.5 },
	error: { color: '#b23e46', fontSize: 13 },
	links: { flexDirection: 'row', justifyContent: 'space-between' },
	link: { minHeight: 44, justifyContent: 'center' },
	linkText: { color: '#354c6e', fontSize: 14 },
});
