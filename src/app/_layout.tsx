import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { AppState, ActivityIndicator, View } from 'react-native';
import { useEffect } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon/animated-icon';
import { styles } from '@/styles';
import { useAccountStore } from '@/stores/account';

SplashScreen.preventAutoHideAsync();

// Expo Router
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
	const ready = useAccountStore((state) => state.ready);
	const accessToken = useAccountStore((state) => state.session?.accessToken);
	const signedIn = !!accessToken;
	const restore = useAccountStore((state) => state.restore);
	const loadPlans = useAccountStore((state) => state.loadPlans);
	useEffect(() => {
		void restore();
	}, [restore]);
	useEffect(() => {
		if (!accessToken) return;
		void loadPlans();
		const listener = AppState.addEventListener('change', (status) => {
			if (status === 'active') void loadPlans();
		});
		return () => listener.remove();
	}, [accessToken, loadPlans]);

	return (
		<View style={styles.screen}>
			{ready ? (
				<Stack>
					<Stack.Protected guard={!signedIn}>
						<Stack.Screen
							name="login"
							options={{ headerShown: false }}
						/>
					</Stack.Protected>
					<Stack.Protected guard={signedIn}>
						<Stack.Screen
							name="(tabs)"
							options={{ headerShown: false }}
						/>
						<Stack.Screen
							name="me/widgets"
							options={{ title: '桌面小组件', headerBackTitle: '我的' }}
						/>
					</Stack.Protected>
				</Stack>
			) : (
				<ActivityIndicator
					style={styles.screen}
					accessibilityLabel="正在恢复登录"
				/>
			)}
			<AnimatedSplashOverlay />
		</View>
	);
}
