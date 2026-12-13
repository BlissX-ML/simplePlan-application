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
	return (
		<View
			style={[
				styles.avatar,
				{ width: size, height: size, borderRadius: size / 2 },
			]}
		>
			{uri ? (
				<Image
					source={{ uri }}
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
