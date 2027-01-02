import { colors } from '@/constants/colors';
import { Icon } from '@/components/sky';
import { StyleSheet, Text, View } from 'react-native';
import { styles } from '@/styles';

export default function WidgetsScreen() {
	return (
		<View style={[styles.screen, styles.content, widgetStyles.page]}>
			<Icon
				name="widgets"
				size={23}
				color={colors.accent}
			/>
			<Text style={widgetStyles.message}>桌面小组件暂未开通</Text>
		</View>
	);
}

const widgetStyles = StyleSheet.create({
	page: { alignItems: 'center', justifyContent: 'center' },
	message: { color: '#5f6d7e', fontSize: 15 },
});
