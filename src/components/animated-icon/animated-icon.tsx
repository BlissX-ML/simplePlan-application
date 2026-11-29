import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const DURATION = 600;

// Fade out the startup overlay after the native splash screen hides.
export function AnimatedSplashOverlay() {
	const [animate, setAnimate] = useState(false);
	const [visible, setVisible] = useState(true);
	const hiding = useRef(false);

	if (!visible) return null;

	const splashKeyframe = new Keyframe({
		0: {
			transform: [{ scale: 1 }],
			opacity: 1,
		},
		20: {
			opacity: 1,
		},
		70: {
			opacity: 0,
			easing: Easing.elastic(0.7),
		},
		100: {
			opacity: 0,
			transform: [{ scale: 1 }],
			easing: Easing.elastic(0.7),
		},
	});

	const image = (
		<Image
			style={styles.image}
			source={require('@/assets/images/expo-logo.png')}
		/>
	);

	return animate ? (
		<Animated.View
			entering={splashKeyframe.duration(DURATION).withCallback((finished) => {
				'worklet';
				if (finished) {
					scheduleOnRN(setVisible, false);
				}
			})}
			style={styles.splashOverlay}
		>
			{image}
		</Animated.View>
	) : (
		<View
			onLayout={() => {
				// 布局可能触发多次，启动动画只开始一次。
				if (hiding.current) return;
				hiding.current = true;
				SplashScreen.hideAsync().finally(() => {
					setAnimate(true);
				});
			}}
			style={styles.splashOverlay}
		>
			{image}
		</View>
	);
}

const styles = StyleSheet.create({
	image: {
		width: 76,
		height: 71,
	},
	splashOverlay: {
		...StyleSheet.absoluteFill,
		// 隐藏原生启动屏后，先遮住后面的页面，再淡出。
		backgroundColor: '#ffffff',
		alignItems: 'center',
		justifyContent: 'center',
		zIndex: 1000,
	},
});
