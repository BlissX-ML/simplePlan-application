import { Tabs } from 'expo-router';
import { Image } from 'react-native';

const tabs = [
	{
		name: 'index',
		title: '首页',
		icon: require('@/assets/icons/homeIcon.png'),
	},
	{ name: 'plan', title: '计划', icon: require('@/assets/icons/plan.png') },
	{ name: 'me', title: '我的', icon: require('@/assets/icons/meIcon.png') },
];

export default function AppTabs() {
	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarLabelPosition: 'below-icon',
				tabBarActiveTintColor: '#354c6e',
				tabBarInactiveTintColor: '#788498',
				tabBarStyle: { height: 66, paddingTop: 6, paddingBottom: 6 },
				tabBarLabelStyle: { fontSize: 12, textAlign: 'center' },
			}}
		>
			{tabs.map(({ name, title, icon }) => (
				<Tabs.Screen
					key={name}
					name={name}
					options={{
						title,
						tabBarIcon: ({ color }) => (
							<Image
								source={icon}
								style={{ width: 22, height: 22, tintColor: color }}
								resizeMode="contain"
							/>
						),
					}}
				/>
			))}
		</Tabs>
	);
}
