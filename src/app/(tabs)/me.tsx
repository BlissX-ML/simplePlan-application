import { useState } from 'react';
import { router } from 'expo-router';
import {
	Pressable,
	Modal,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AccountPopup } from '@/components/account/account-popup';
import { ChangePasswordDialog } from '@/components/account/change-password-dialog';
import { ProfileAvatar } from '@/components/account/profile-avatar';
import { Popup } from '@/components/popup/popup';
import { styles } from '@/styles';
import { syncPlans, useAccountStore } from '@/stores/account';
import { logoutAccount, type Profile } from '@/utils/account';

const initialProfile: Profile = { nickname: '计划用户', phone: '', email: '' };

const notices = {
	login: { title: '手机号登录', message: '手机号登录将在账户服务接通后开放。' },
};

function ProfileRow({
	label,
	onPress,
	destructive,
}: {
	label: string;
	onPress: () => void;
	destructive?: boolean;
}) {
	return (
		<Pressable
			style={({ pressed }) => [
				profileStyles.row,
				pressed && profileStyles.pressed,
			]}
			accessibilityRole="button"
			onPress={onPress}
		>
			<Text
				style={[
					profileStyles.rowText,
					destructive && profileStyles.destructive,
				]}
			>
				{label}
			</Text>
			{!destructive ? <Text style={profileStyles.chevron}>›</Text> : null}
		</Pressable>
	);
}

export default function MeScreen() {
	const session = useAccountStore((state) => state.session);
	const clearSession = useAccountStore((state) => state.clearSession);
	const updateProfile = useAccountStore((state) => state.updateProfile);
	const signedIn = !!session;
	const profile = session?.profile ?? initialProfile;
	const [languageNotice, setLanguageNotice] = useState(false);
	const [logoutPending, setLogoutPending] = useState(false);
	const [logoutError, setLogoutError] = useState<string | null>(null);
	const [dialog, setDialog] = useState<
		'account' | 'password' | 'logout' | keyof typeof notices | null
	>(null);
	const tags = Array.from(
		new Set(profile.tags?.split(/[\s,，、#]+/).filter(Boolean)),
	);
	const notice =
		dialog && dialog in notices
			? notices[dialog as keyof typeof notices]
			: null;
	const nickname = signedIn ? profile.nickname : '未登录';

	function close() {
		setLogoutError(null);
		setDialog(null);
	}

	async function signOut() {
		if (logoutPending) return;
		setLogoutPending(true);
		setLogoutError(null);
		try {
			if (session) {
				await syncPlans(session.accessToken);
				await logoutAccount(session.accessToken);
			}
			await clearSession();
			close();
		} catch (error) {
			setLogoutError(error instanceof Error ? error.message : '退出登录失败。');
		} finally {
			setLogoutPending(false);
		}
	}

	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScrollView
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
			>
				<View style={profileStyles.header}>
					<View style={profileStyles.identity}>
						<ProfileAvatar
							size={80}
							name={nickname}
							uri={profile.avatarUri}
						/>
						<View style={{ flex: 1, gap: 7 }}>
							<Text
								accessibilityRole="header"
								style={profileStyles.nickname}
							>
								{nickname}
							</Text>
							{tags.length > 0 ? (
								<View style={profileStyles.tags}>
									{tags.map((tag, i) => (
										<Text
											key={tag}
											style={[
												profileStyles.meta,
												{
													backgroundColor: [
														'#e4ebfa',
														'#fae6ed',
														'#e0f1ea',
														'#fff0d6',
													][i % 4],
												},
											]}
										>
											# {tag}
										</Text>
									))}
								</View>
							) : null}
							{profile.region ? (
								<Text style={{ fontSize: 13, color: '#748095' }}>
									地区：{profile.region}
								</Text>
							) : null}
						</View>
					</View>
					{profile.bio ? (
						<Text style={profileStyles.bio}>{profile.bio}</Text>
					) : null}
				</View>
				<View style={profileStyles.group}>
					{signedIn ? (
						<ProfileRow
							label="编辑资料"
							onPress={() => setDialog('account')}
						/>
					) : (
						<ProfileRow
							label="手机号登录"
							onPress={() => setDialog('login')}
						/>
					)}
					<View style={profileStyles.divider} />
					<ProfileRow
						label="程序语言"
						onPress={() => setLanguageNotice(true)}
					/>
					<View style={profileStyles.divider} />
					<ProfileRow
						label="桌面小部件"
						onPress={() => router.push('/me/widgets')}
					/>
				</View>
				{signedIn ? (
					<View style={profileStyles.group}>
						<ProfileRow
							label="退出登录"
							destructive
							onPress={() => setDialog('logout')}
						/>
					</View>
				) : null}
			</ScrollView>
			{languageNotice || dialog === 'logout' ? (
				<Modal
					transparent
					animationType="fade"
					onRequestClose={() => {
						if (logoutPending) return;
						setLanguageNotice(false);
						close();
					}}
				>
					<View style={profileStyles.noticeOverlay}>
						<Pressable
							style={StyleSheet.absoluteFill}
							disabled={logoutPending}
							onPress={() => {
								setLanguageNotice(false);
								close();
							}}
							accessibilityLabel="关闭提示"
						/>
						<View
							accessibilityViewIsModal
							style={profileStyles.noticeCard}
						>
							<Text
								accessibilityRole="alert"
								style={profileStyles.message}
							>
								{languageNotice ? '程序语言暂未开通' : '确定退出登录？'}
							</Text>
							{logoutError ? (
								<Text
									accessibilityRole="alert"
									style={profileStyles.destructive}
								>
									{logoutError}
								</Text>
							) : null}
							<View style={profileStyles.noticeActions}>
								{!languageNotice ? (
									<Pressable
										onPress={close}
										disabled={logoutPending}
										accessibilityRole="button"
										style={profileStyles.noticeButton}
									>
										<Text style={profileStyles.rowText}>取消</Text>
									</Pressable>
								) : null}
								<Pressable
									onPress={() => {
										if (languageNotice) setLanguageNotice(false);
										else void signOut();
									}}
									disabled={logoutPending}
									accessibilityRole="button"
									style={profileStyles.noticeButton}
								>
									<Text
										style={[
											profileStyles.rowText,
											!languageNotice && profileStyles.destructive,
										]}
									>
										{languageNotice
											? '确定'
											: logoutPending
												? '退出中…'
												: '退出登录'}
									</Text>
								</Pressable>
							</View>
						</View>
					</View>
				</Modal>
			) : null}
			{dialog === 'account' ? (
				<AccountPopup
					profile={profile}
					accessToken={session?.accessToken ?? null}
					onChangePassword={() => setDialog('password')}
					onClose={close}
					onSave={(updated) => {
						if (session) updateProfile(session.accessToken, updated);
						close();
					}}
				/>
			) : null}
			{dialog === 'password' && session ? (
				<ChangePasswordDialog
					accessToken={session.accessToken}
					onClose={close}
				/>
			) : null}
			{notice ? (
				<Popup
					title={notice.title}
					autoHeight
					onClose={close}
					onConfirm={close}
				>
					<Text style={profileStyles.message}>{notice.message}</Text>
				</Popup>
			) : null}
		</SafeAreaView>
	);
}

const profileStyles = StyleSheet.create({
	noticeActions: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
	header: { gap: 18, paddingHorizontal: 12, paddingVertical: 32 },
	identity: { flexDirection: 'row', alignItems: 'center', gap: 18 },
	tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
	bio: {
		fontSize: 15,
		lineHeight: 22,
		color: '#46546a',
		textAlign: 'left',
	},
	meta: {
		fontSize: 13,
		color: '#63738c',
		backgroundColor: '#e6ebf3',
		borderRadius: 14,
		paddingHorizontal: 12,
		paddingVertical: 5,
		overflow: 'hidden',
	},
	nickname: {
		fontSize: 23,
		fontWeight: '700',
		color: '#283343',
		textAlign: 'left',
	},
	group: { backgroundColor: '#ffffff', borderRadius: 12, overflow: 'hidden' },
	row: {
		minHeight: 54,
		paddingHorizontal: 16,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	rowText: { color: '#283343', fontSize: 15, fontWeight: '500' },
	destructive: { color: '#b23e46' },
	chevron: { fontSize: 22, color: '#687282' },
	divider: {
		marginHorizontal: 16,
		height: StyleSheet.hairlineWidth,
		backgroundColor: '#e5eaf1',
	},
	pressed: { backgroundColor: '#f0f3f8' },
	message: { color: '#4f5f73', fontSize: 14, lineHeight: 22 },
	noticeOverlay: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(34,43,56,0.32)',
	},
	noticeCard: {
		width: '78%',
		maxWidth: 300,
		alignItems: 'center',
		backgroundColor: '#ffffff',
		borderRadius: 12,
		padding: 18,
		gap: 8,
	},
	noticeButton: {
		minHeight: 44,
		paddingHorizontal: 16,
		justifyContent: 'center',
	},
});
