import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/tabs/app-tabs';

SplashScreen.preventAutoHideAsync();

// Expo Router
export default function TabLayout() {
	return (
		<>
			<AnimatedSplashOverlay />
			<AppTabs />
		</>
	);
}
