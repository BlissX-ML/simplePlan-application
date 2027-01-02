import { colors } from '@/constants/colors';
import { useEffect, useState } from 'react';
import { useAccountStore } from '@/stores/account';
import { requestApi } from '@/utils/api';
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
	const token = useAccountStore((state) => state.session?.accessToken);
	const [loaded, setLoaded] = useState<{ path: string; data: string }>();
	const [failed, setFailed] = useState<string>();
	const remote = uri?.startsWith('/v1/me/avatar?');
	useEffect(() => {
		if (!remote || !uri || !token) return;
		let active = true;
		const reader = new FileReader();
		reader.onload = () => {
			if (active && typeof reader.result === 'string')
				setLoaded({ path: uri, data: reader.result });
		};
		requestApi(uri, { headers: { Authorization: 'Bearer ' + token } })
			.then(async (response) => {
				if (!response.ok) return;
				const blob = await response.blob();
				if (active) reader.readAsDataURL(blob);
			})
			.catch(() => {});
		return () => {
			active = false;
			if (reader.readyState === 1) reader.abort();
		};
	}, [uri, token, remote]);
	const source = remote
		? loaded?.path === uri
			? loaded?.data
			: undefined
		: uri;
	return (
		<View
			style={[
				styles.avatar,
				{ width: size, height: size, borderRadius: size / 2 },
			]}
		>
			{source && source !== failed ? (
				<Image
					source={{ uri: source }}
					onError={() => setFailed(source)}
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
		backgroundColor: colors.selection,
		alignItems: 'center',
		justifyContent: 'center',
		overflow: 'hidden',
	},
	image: { width: '100%', height: '100%' },
	initial: { color: colors.accent, fontWeight: '700' },
});
