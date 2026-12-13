import { StyleSheet, Text, View } from 'react-native';
import { styles } from '@/styles';

export default function WidgetsScreen() {
	return (
		<View style={[styles.screen, styles.content, widgetStyles.page]}>
			<Text style={widgetStyles.message}>桌面小组件暂未开通</Text>
		</View>
	);
}

const widgetStyles = StyleSheet.create({
	page: { alignItems: 'center', justifyContent: 'center' },
	message: { color: '#5f6d7e', fontSize: 15 },
});
