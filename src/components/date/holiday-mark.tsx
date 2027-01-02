import { StyleSheet, Text } from 'react-native';
import type { Holiday } from '@/constants/holidays';
import { colors } from '@/constants/colors';

export function HolidayMark({ holiday }: { holiday: Holiday }) {
	return (
		<Text
			accessible={false}
			pointerEvents="none"
			maxFontSizeMultiplier={1.1}
			style={[
				styles.mark,
				{ color: holiday.mark === '休' ? '#C03932' : colors.secondary },
			]}
		>
			{holiday.mark}
		</Text>
	);
}

const styles = StyleSheet.create({
	mark: {
		position: 'absolute',
		right: -2,
		top: -2,
		width: 14,
		lineHeight: 14,
		fontSize: 10,
		fontWeight: '600',
		textAlign: 'center',
		includeFontPadding: false,
		backgroundColor: 'white',
		borderRadius: 7,
		overflow: 'hidden',
	},
});
