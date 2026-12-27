import { useState } from 'react';
import {
	Pressable,
	StyleSheet,
	TextInput,
	View,
	type TextInputProps,
	type StyleProp,
	type ViewStyle,
} from 'react-native';

type Props = Omit<TextInputProps, 'secureTextEntry'> & {
	containerStyle?: StyleProp<ViewStyle>;
};

export function PasswordInput({
	containerStyle,
	style,
	accessibilityLabel = '密码',
	...props
}: Props) {
	const [visible, setVisible] = useState(false);
	const color = visible ? '#354c6e' : '#8591a3';
	return (
		<View style={containerStyle}>
			<TextInput
				{...props}
				accessibilityLabel={accessibilityLabel}
				secureTextEntry={!visible}
				style={[style, styles.input]}
			/>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={(visible ? '隐藏' : '显示') + accessibilityLabel}
				onPress={() => setVisible((current) => !current)}
				style={styles.toggle}
			>
				<View style={[styles.eye, { borderColor: color }]}>
					<View style={[styles.pupil, { backgroundColor: color }]} />
				</View>
				{!visible && <View style={styles.slash} />}
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	input: { paddingRight: 46 },
	toggle: {
		position: 'absolute',
		right: 0,
		top: 0,
		bottom: 0,
		width: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	eye: {
		width: 16,
		height: 16,
		borderWidth: 1.6,
		borderRadius: 3,
		borderTopRightRadius: 14,
		borderBottomLeftRadius: 14,
		transform: [{ rotate: '-45deg' }],
		alignItems: 'center',
		justifyContent: 'center',
	},
	pupil: { width: 6, height: 6, borderRadius: 3 },
	slash: {
		position: 'absolute',
		width: 24,
		height: 3,
		borderRadius: 2,
		backgroundColor: '#8591a3',
		borderTopWidth: 1,
		borderTopColor: '#fff',
		transform: [{ rotate: '45deg' }],
	},
});
