import { colors } from '@/constants/colors';
import { useCallback, useState, type ReactNode } from 'react';
import {
	Modal,
	Pressable,
	ScrollView,
	Text,
	View,
	StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';

import { Icon } from './sky';
type Item = { label: string; onPress: () => void; selected?: boolean };
export function ScreenMenu({
	children,
	tabs,
	right,
	dateAction,
}: {
	children: ReactNode;
	tabs: Item[];
	right: Item[];
	dateAction?: Item;
}) {
	const [open, setOpen] = useState(false);
	const { top, bottom } = useSafeAreaInsets();
	useFocusEffect(useCallback(() => () => setOpen(false), []));
	return (
		<View
			style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' }}
		>
			<View
				style={{
					backgroundColor: colors.paper,
					paddingTop: 10,
					paddingHorizontal: 16,
				}}
			>
				<View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
					<Text
						accessibilityRole="header"
						style={{
							flex: 1,
							fontWeight: '700',
							fontSize: 25,
							color: colors.ink,
							paddingLeft: 6,
						}}
					>
						我的计划
					</Text>
					{dateAction ? (
						<Pressable
							accessibilityRole="button"
							accessibilityLabel={dateAction.label}
							onPress={dateAction.onPress}
							style={styles.button}
						>
							<Icon
								name="calendar"
								size={24}
							/>
						</Pressable>
					) : null}
					<Pressable
						accessibilityRole="button"
						accessibilityLabel="更多操作"
						onPress={() => setOpen(true)}
						style={styles.button}
					>
						<Icon
							name="more"
							size={24}
						/>
					</Pressable>
				</View>
				<View style={{ flexDirection: 'row', paddingTop: 8 }}>
					{tabs.map((tab, i) => (
						<Pressable
							key={i}
							accessibilityRole="tab"
							accessibilityLabel={tab.label}
							accessibilityState={{ selected: tab.selected }}
							onPress={tab.onPress}
							style={{
								flex: 1,
								alignItems: 'center',
								justifyContent: 'center',
								minHeight: 49,
							}}
						>
							<Text
								numberOfLines={1}
								style={{
									color: tab.selected ? colors.accent : colors.secondary,
									fontSize: 16,
									fontWeight: tab.selected ? '700' : '400',
								}}
							>
								{tab.label}
							</Text>
							{tab.selected ? (
								<View
									style={{
										position: 'absolute',
										bottom: 4,
										width: 26,
										height: 3,
										borderRadius: 2,
										backgroundColor: colors.accent,
									}}
								/>
							) : null}
						</Pressable>
					))}
				</View>
			</View>
			{children}
			<Modal
				visible={open}
				transparent
				animationType="fade"
				onRequestClose={() => setOpen(false)}
				statusBarTranslucent
			>
				<View
					style={{
						flex: 1,
						paddingTop: top + 54,
						paddingBottom: bottom + 12,
						alignItems: 'center',
					}}
				>
					<Pressable
						accessibilityLabel="关闭菜单"
						style={[
							StyleSheet.absoluteFill,
							{ backgroundColor: 'rgba(23,41,67,.18)' },
						]}
						onPress={() => setOpen(false)}
					/>
					<View
						pointerEvents="box-none"
						style={{
							width: '100%',
							maxWidth: 480,
							paddingHorizontal: 16,
							alignItems: 'flex-end',
							flexShrink: 1,
						}}
					>
						<ScrollView
							style={{ width: 182, backgroundColor: 'white', borderRadius: 17 }}
						>
							{right.map((item) => (
								<Pressable
									key={item.label}
									onPress={() => {
										setOpen(false);
										item.onPress();
									}}
									accessibilityRole="button"
									style={{
										minHeight: 48,
										justifyContent: 'center',
										paddingHorizontal: 18,
										borderBottomWidth: StyleSheet.hairlineWidth,
										borderColor: colors.line,
									}}
								>
									<Text style={{ color: colors.ink, fontSize: 15 }}>
										{item.label}
									</Text>
								</Pressable>
							))}
						</ScrollView>
					</View>
				</View>
			</Modal>
		</View>
	);
}
const styles = StyleSheet.create({
	button: {
		height: 44,
		width: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
});
