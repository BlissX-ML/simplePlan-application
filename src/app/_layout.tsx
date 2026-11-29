import * as SplashScreen from 'expo-splash-screen';
import { View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon/animated-icon';
import AppTabs from '@/components/tabs/app-tabs';
import { styles } from '@/styles';

SplashScreen.preventAutoHideAsync();

// Expo Router
export default function TabLayout() {
	return (
		<View style={styles.screen}>
			<AppTabs />
			<AnimatedSplashOverlay />
		</View>
	);
}
