import { StyleSheet } from 'react-native';

// 各页面共用的外层布局和基础卡片样式。
export const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: '#f4f5f7',
	},
	content: {
		width: '100%',
		maxWidth: 480,
		alignSelf: 'center',
		padding: 16,
		paddingBottom: 32,
		gap: 16,
	},
	card: {
		backgroundColor: '#fff',
		borderRadius: 8,
		padding: 16,
	},
});
