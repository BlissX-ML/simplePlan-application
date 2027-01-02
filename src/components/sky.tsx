import { colors } from '@/constants/colors';
import { useEffect, useState } from 'react';
import { useCover } from '@/stores/cover';
import { Image, View, Text, StyleSheet } from 'react-native';
const icons = {
	add: require('@/assets/icons/sky/add.png'),
	calendar: require('@/assets/icons/sky/calendar.png'),
	check: require('@/assets/icons/sky/check.png'),
	close: require('@/assets/icons/sky/close.png'),
	down: require('@/assets/icons/sky/down.png'),
	flag: require('@/assets/icons/sky/flag.png'),
	globe: require('@/assets/icons/sky/globe.png'),
	house: require('@/assets/icons/sky/house.png'),
	houseOn: require('@/assets/icons/sky/houseOn.png'),
	list: require('@/assets/icons/sky/list.png'),
	listOn: require('@/assets/icons/sky/listOn.png'),
	more: require('@/assets/icons/sky/more.png'),
	pencil: require('@/assets/icons/sky/pencil.png'),
	pin: require('@/assets/icons/sky/pin.png'),
	right: require('@/assets/icons/sky/right.png'),
	sort: require('@/assets/icons/sky/sort.png'),
	type: require('@/assets/icons/sky/type.png'),
	user: require('@/assets/icons/sky/user.png'),
	userOn: require('@/assets/icons/sky/userOn.png'),
	widgets: require('@/assets/icons/sky/widgets.png'),
};
export function Icon({
	name,
	size = 22,
	color = colors.ink,
}: {
	name: keyof typeof icons;
	size?: number;
	color?: string;
}) {
	return (
		<Image
			accessible={false}
			source={icons[name]}
			style={{ width: size, height: size, tintColor: color }}
		/>
	);
}
export function SkyHeader({
	title,
	home,
	nickname,
}: {
	title?: string;
	home?: boolean;
	nickname?: string;
}) {
	const cover = useCover();
	return (
		<View
			style={{
				marginHorizontal: -16,
				marginTop: -16,
				backgroundColor: colors.paper,
				minHeight: home ? 162 : title ? 136 : 116,
				overflow: 'hidden',
			}}
		>
			<Image
				accessible={false}
				source={cover ? { uri: cover } : require('@/assets/images/winter.jpg')}
				style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
				resizeMode="cover"
			/>
			{home ? <HomeGreeting nickname={nickname} /> : null}
			{cover && title ? (
				<View
					pointerEvents="none"
					style={[
						StyleSheet.absoluteFill,
						{ backgroundColor: 'rgba(250,250,250,0.68)' },
					]}
				/>
			) : null}
			{title ? (
				<View
					style={{
						flexGrow: 1,
						paddingTop: 20,
						paddingHorizontal: 23,
						paddingBottom: 32,
						justifyContent: 'center',
					}}
				>
					<Text
						accessibilityRole="header"
						style={{
							fontSize: 24,
							fontWeight: '500',
							letterSpacing: 0.4,
							color: colors.ink,
						}}
					>
						{title}
					</Text>
				</View>
			) : null}
		</View>
	);
}

function currentHour() {
	return (new Date().getUTCHours() + 8) % 24;
}

function HomeGreeting({ nickname }: { nickname?: string }) {
	const [hour, setHour] = useState(currentHour);
	useEffect(() => {
		const timer = setInterval(() => setHour(currentHour()), 60000);
		return () => clearInterval(timer);
	}, []);
	const night = hour < 6 || hour >= 18;
	const hello =
		hour < 6
			? '夜深了'
			: hour < 11
				? '早上好'
				: hour < 14
					? '中午好'
					: hour < 18
						? '下午好'
						: '晚上好';
	return (
		<View style={[hero.body, night ? hero.dusk : hero.day]}>
			<View style={hero.salutation}>
				<View
					accessible={false}
					style={[hero.sun, night && hero.moon]}
				>
					{night ? <View style={hero.shadow} /> : null}
				</View>
				<Text style={[hero.hello, !night && hero.dayText]}>{hello}</Text>
			</View>
			{nickname ? (
				<Text
					accessibilityRole="header"
					style={[hero.name, !night && hero.dayText]}
				>
					{nickname}
				</Text>
			) : null}
		</View>
	);
}
const hero = StyleSheet.create({
	body: {
		flexGrow: 1,
		justifyContent: 'center',
		paddingTop: 26,
		paddingBottom: 40,
		paddingHorizontal: 26,
		gap: 10,
	},
	dusk: {
		backgroundColor: 'rgba(13,28,63,0.34)',
		backgroundImage:
			'linear-gradient(100deg, rgba(13,27,65,0.98) 0%, rgba(24,49,99,0.76) 46%, rgba(26,50,95,0.5) 77%, rgba(22,40,78,0.05) 100%)',
	},
	day: {
		backgroundColor: 'rgba(250,250,250,0.25)',
		backgroundImage:
			'linear-gradient(100deg, rgba(252,252,252,0.98) 0%, rgba(248,248,248,0.82) 50%, rgba(246,246,246,0.64) 80%, rgba(246,246,246,0.04) 100%)',
	},
	salutation: { flexDirection: 'row', alignItems: 'center', gap: 9 },
	hello: { fontSize: 15, letterSpacing: 2, color: '#e0ebff' },
	name: {
		fontSize: 23,
		fontWeight: '500',
		color: '#ffffff',
		letterSpacing: 0.6,
		maxWidth: '86%',
	},
	dayText: { color: colors.ink },
	sun: { height: 16, width: 16, borderRadius: 8, backgroundColor: '#f6ab44' },
	moon: { backgroundColor: '#ffe3a6', overflow: 'hidden' },
	shadow: {
		position: 'absolute',
		top: -3,
		left: 5,
		width: 15,
		height: 15,
		borderRadius: 8,
		backgroundColor: '#152c57',
	},
});
