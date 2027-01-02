import { PlatformPressable } from 'expo-router/react-navigation';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/sky';
const tabs = [
	['index', '首页', 'house', 'houseOn'],
	['plan', '计划', 'list', 'listOn'],
	['me', '我的', 'user', 'userOn'],
] as const;
export default function AppTabs() {
	const { bottom } = useSafeAreaInsets();
	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarButton: (props) => (
					<PlatformPressable
						{...props}
						android_ripple={{ color: 'transparent' }}
						pressOpacity={1}
					/>
				),
				tabBarHideOnKeyboard: true,
				tabBarLabelPosition: 'below-icon',
				tabBarActiveTintColor: '#222220',
				tabBarInactiveTintColor: '#777774',
				tabBarStyle: {
					height: 64 + bottom,
					paddingTop: 6,
					paddingBottom: bottom + 6,
					backgroundColor: 'white',
					borderTopColor: '#e6e6e3',
					elevation: 0,
				},
				tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
			}}
		>
			{tabs.map(([name, title, off, on]) => (
				<Tabs.Screen
					key={name}
					name={name}
					options={{
						title,
						tabBarIcon: ({ focused }) => (
							<Icon
								name={focused ? on : off}
								size={25}
								color={focused ? '#222220' : '#777774'}
							/>
						),
					}}
				/>
			))}
		</Tabs>
	);
}
