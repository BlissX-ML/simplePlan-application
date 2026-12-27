import { useCover } from '@/stores/cover';
import { Image, View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
	color = '#172943',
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
	subtitle,
}: {
	title: string;
	subtitle?: string;
}) {
	const cover = useCover();
	const { top } = useSafeAreaInsets();
	return (
		<View
			style={{
				marginHorizontal: -16,
				marginTop: -16,
				backgroundColor: '#dcefff',
				height: top + 132,
				overflow: 'hidden',
			}}
		>
			<Image
				accessible={false}
				source={cover ? { uri: cover } : require('@/assets/images/winter.jpg')}
				style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
				resizeMode="cover"
			/>
			{cover ? (
				<View
					pointerEvents="none"
					style={[
						StyleSheet.absoluteFill,
						{ backgroundColor: 'rgba(255,255,255,0.54)' },
					]}
				/>
			) : null}
			<View
				style={{
					flex: 1,
					paddingTop: top,
					paddingHorizontal: 23,
					paddingBottom: 14,
					justifyContent: 'center',
				}}
			>
				<Text
					numberOfLines={1}
					style={{
						maxWidth: '65%',
						fontSize: 25,
						fontWeight: '700',
						color: '#172943',
					}}
				>
					{title}
				</Text>
				{subtitle ? (
					<Text style={{ marginTop: 7, fontSize: 14, color: '#334f70' }}>
						{subtitle}
					</Text>
				) : null}
			</View>
		</View>
	);
}
