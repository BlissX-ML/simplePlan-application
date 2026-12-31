import { useCurrentProvince } from '@/components/account/use-current-province';
import { parseProfileTags } from '../../../server/src/profile-tags.mjs';
import { Icon, SkyHeader } from '@/components/sky';
import Constants from 'expo-constants';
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
			{!destructive ? (
				<View
					style={{
						backgroundColor:
							label === '程序语言'
								? '#e2f5f2'
								: label === '桌面小部件'
									? '#fff1e4'
									: '#eaf2ff',
						borderRadius: 11,
						padding: 7,
						marginRight: 14,
					}}
				>
					<Icon
						name={
							label === '程序语言'
								? 'globe'
								: label === '桌面小部件'
									? 'widgets'
									: 'pencil'
						}
						size={20}
						color={
							label === '程序语言'
								? '#158c84'
								: label === '桌面小部件'
									? '#ca712b'
									: '#2866e8'
						}
					/>
				</View>
			) : null}
			<Text
				style={[
					profileStyles.rowText,
					{ flex: 1 },
					destructive && profileStyles.destructive,
				]}
			>
				{label}
			</Text>
			{!destructive ? (
				label === '程序语言' ? (
					<Text style={{ fontSize: 13, color: '#63758c' }}>暂未开放</Text>
				) : (
					<Icon
						name="right"
						color="#91a3bd"
						size={18}
					/>
				)
			) : null}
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
	const { tags } = parseProfileTags(profile.tags);
	const notice =
		dialog && dialog in notices
			? notices[dialog as keyof typeof notices]
			: null;
	const province = useCurrentProvince(session?.accessToken);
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
				<SkyHeader />
				<View style={profileStyles.header}>
					<View style={profileStyles.identity}>
						<ProfileAvatar
							size={68}
							name={nickname}
							uri={profile.avatarUri}
						/>
						<View style={{ flex: 1, gap: 10 }}>
							<View
								style={{
									flexDirection: 'row',
									flexWrap: 'wrap',
									alignItems: 'center',
									gap: 8,
								}}
							>
								<Text
									accessibilityRole="header"
									style={profileStyles.nickname}
								>
									{nickname}
								</Text>
								{province ? (
									<View
										style={{
											flexDirection: 'row',
											alignItems: 'center',
											gap: 4,
											maxWidth: '52%',
										}}
									>
										<Icon
											name="pin"
											size={15}
											color="#63758c"
										/>
										<Text
											numberOfLines={1}
											style={{ flexShrink: 1, fontSize: 13, color: '#63758c' }}
										>
											{province}
										</Text>
									</View>
								) : null}
							</View>
							{tags.length ? (
								<View
									style={profileStyles.tags}
									accessibilityLabel={tags.join('、')}
								>
									{tags.map((tag) => (
										<View
											key={tag}
											style={{
												maxWidth: '100%',
												flexDirection: 'row',
												alignItems: 'center',
												gap: 5,
											}}
										>
											<View style={profileStyles.dot} />
											<Text style={profileStyles.meta}>{tag}</Text>
										</View>
									))}
								</View>
							) : null}
						</View>
					</View>
					{profile.bio ? (
						<View
							style={{
								borderTopWidth: StyleSheet.hairlineWidth,
								borderTopColor: '#e2e9f2',
								paddingTop: 15,
							}}
						>
							<Text style={profileStyles.bio}>{profile.bio}</Text>
						</View>
					) : null}
				</View>
				<Text
					style={{
						fontSize: 17,
						fontWeight: '700',
						marginLeft: 7,
						marginTop: 10,
						color: '#172943',
					}}
				>
					常用设置
				</Text>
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
				<Text
					style={{
						textAlign: 'center',
						marginVertical: 21,
						fontSize: 12,
						color: '#72859d',
					}}
				>
					趣计划 {Constants.expoConfig?.version}
				</Text>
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
	header: {
		marginTop: -27,
		backgroundColor: 'white',
		borderRadius: 22,
		gap: 18,
		padding: 20,
	},
	identity: {
		marginTop: -5,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 18,
	},
	tags: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		columnGap: 14,
		rowGap: 6,
		overflow: 'hidden',
	},
	dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#7195c5' },
	bio: { fontSize: 15, lineHeight: 22, color: '#46546a', textAlign: 'left' },
	meta: { fontSize: 14, lineHeight: 20, color: '#51647d', flexShrink: 1 },
	nickname: {
		maxWidth: '100%',
		fontSize: 20,
		fontWeight: '500',
		color: '#172943',
		textAlign: 'left',
	},
	group: { backgroundColor: '#ffffff', borderRadius: 20, overflow: 'hidden' },
	row: {
		minHeight: 62,
		paddingHorizontal: 16,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	rowText: { color: '#172943', fontSize: 15, fontWeight: '500' },
	destructive: { color: '#c8504c', textAlign: 'center' },
	chevron: { fontSize: 22, color: '#687282' },
	divider: {
		marginHorizontal: 16,
		height: StyleSheet.hairlineWidth,
		backgroundColor: '#e5eaf1',
	},
	pressed: { backgroundColor: '#f0f3f8' },
	message: {
		textAlign: 'center',
		color: '#4f5f73',
		fontSize: 14,
		lineHeight: 22,
	},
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
