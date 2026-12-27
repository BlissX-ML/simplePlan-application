import { useRef, useState } from 'react';
import { useAccountStore } from '@/stores/account';
import { restoreLogin } from '@/utils/login';
import { Image, StyleSheet, Text, View } from 'react-native';

export function ProfileAvatar({
	name,
	uri,
	size = 96,
}: {
	name: string;
	uri?: string;
	size?: number;
}) {
	const retried = useRef(0);
	const [failed, setFailed] = useState<string>();
	async function refresh() {
		setFailed(uri);
		const session = useAccountStore.getState().session;
		if (
			!session ||
			session.profile.avatarUri !== uri ||
			Date.now() - retried.current < 60000
		)
			return;
		retried.current = Date.now();
		const latest = await restoreLogin(session.accessToken).catch(() => null);
		if (
			latest?.profile.avatarUri &&
			useAccountStore.getState().session === session
		) {
			useAccountStore
				.getState()
				.updateProfile(session.accessToken, latest.profile);
			setFailed(undefined);
		}
	}
	return (
		<View
			style={[
				styles.avatar,
				{ width: size, height: size, borderRadius: size / 2 },
			]}
		>
			{uri && uri !== failed ? (
				<Image
					source={{ uri }}
					onError={() => void refresh()}
					style={styles.image}
					accessibilityIgnoresInvertColors
				/>
			) : (
				<Text style={[styles.initial, { fontSize: size * 0.35 }]}>
					{Array.from(name.trim())[0] ?? '我'}
				</Text>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	avatar: {
		backgroundColor: '#e3eaf4',
		alignItems: 'center',
		justifyContent: 'center',
		overflow: 'hidden',
	},
	image: { width: '100%', height: '100%' },
	initial: { color: '#354c6e', fontWeight: '700' },
});
