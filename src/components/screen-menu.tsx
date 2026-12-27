import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';
import {
	BackHandler,
	Modal,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type MenuItem = {
	label: string;
	onPress: () => void;
	selected?: boolean;
	icon?: string;
};

type Props = {
	children: ReactNode;
	title?: string;
	subtitle?: string;
	left?: MenuItem[];
	right: MenuItem[];
	drawerHeader?: ReactNode;
	onTitlePress?: () => void;
	hint?: string;
};

export function ScreenMenu({
	children,
	title,
	subtitle,
	left,
	right,
	drawerHeader,
	onTitlePress,
	hint,
}: Props) {
	const [open, setOpen] = useState<'left' | 'right' | null>(null);
	const [showHint, setShowHint] = useState(false);
	useEffect(() => {
		if (!showHint) return;
		const timeout = setTimeout(() => setShowHint(false), 1500);
		return () => clearTimeout(timeout);
	}, [showHint]);
	useFocusEffect(
		useCallback(
			() => () => {
				setOpen(null);
				setShowHint(false);
			},
			[],
		),
	);
	useFocusEffect(
		useCallback(() => {
			if (open !== 'right') return;
			const subscription = BackHandler.addEventListener(
				'hardwareBackPress',
				() => {
					setOpen(null);
					return true;
				},
			);
			return () => subscription.remove();
		}, [open]),
	);

	function renderTrigger(side: 'left' | 'right', label: string, icon: string) {
		const expanded = open === side;
		return (
			<Pressable
				onPress={() => {
					setShowHint(false);
					setOpen(expanded ? null : side);
				}}
				style={styles.trigger}
				accessibilityRole="button"
				accessibilityLabel={label}
				accessibilityState={{ expanded }}
			>
				<Text style={styles.icon}>{icon}</Text>
			</Pressable>
		);
	}

	const options = (open === 'left' ? left : right)?.map((item, index) => (
		<Pressable
			key={`${index}-${item.label}`}
			style={[
				styles.option,
				open === 'right' && index > 0 && styles.divider,
				item.selected && styles.selected,
			]}
			accessibilityRole="button"
			accessibilityState={{ selected: item.selected }}
			onPress={() => {
				setOpen(null);
				item.onPress();
			}}
		>
			{item.icon ? <Text style={styles.itemIcon}>{item.icon}</Text> : null}
			<Text style={styles.optionText}>{item.label}</Text>
		</Pressable>
	));

	return (
		<View style={styles.screen}>
			<View style={styles.header}>
				{left ? (
					renderTrigger('left', '切换计划类型', '☰')
				) : (
					<View style={styles.trigger} />
				)}
				<View style={styles.titleGroup}>
					<Pressable
						style={styles.titleButton}
						disabled={!onTitlePress}
						onPress={() => {
							setShowHint(false);
							onTitlePress?.();
						}}
						accessibilityRole={onTitlePress ? 'button' : undefined}
						accessibilityHint={onTitlePress ? '回到今天' : undefined}
					>
						<Text
							numberOfLines={1}
							style={styles.title}
						>
							{title}
						</Text>
						{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
					</Pressable>
					{hint ? (
						<Pressable
							onPress={() => {
								setOpen(null);
								setShowHint((current) => !current);
							}}
							style={styles.help}
							accessibilityRole="button"
							accessibilityLabel="日期操作提示"
							accessibilityState={{ expanded: showHint }}
						>
							<View style={styles.helpCircle}>
								<Text style={styles.helpIcon}>!</Text>
							</View>
						</Pressable>
					) : null}
				</View>
				{renderTrigger('right', '更多操作', '⋮')}
			</View>
			{children}
			{hint && showHint ? (
				<Pressable
					style={styles.hint}
					onPress={() => setShowHint(false)}
					accessibilityRole="button"
					accessibilityLabel={`${hint} 点击关闭提示`}
				>
					<Text style={styles.hintText}>{hint}</Text>
				</Pressable>
			) : null}
			{open === 'right' ? (
				<>
					<Pressable
						style={styles.dismiss}
						onPress={() => setOpen(null)}
						accessibilityRole="button"
						accessibilityLabel="关闭菜单"
					/>
					<View
						pointerEvents="box-none"
						style={styles.menuLayer}
					>
						<View style={styles.menu}>{options}</View>
					</View>
				</>
			) : null}
			{open === 'left' ? (
				<Modal
					transparent
					animationType="fade"
					statusBarTranslucent
					navigationBarTranslucent
					onRequestClose={() => setOpen(null)}
				>
					<View style={styles.overlay}>
						<Pressable
							style={StyleSheet.absoluteFill}
							onPress={() => setOpen(null)}
							accessibilityRole="button"
							accessibilityLabel="关闭抽屉"
						/>
						<SafeAreaView
							style={styles.drawer}
							edges={['top', 'bottom', 'left']}
						>
							<ScrollView contentContainerStyle={styles.drawerContent}>
								{drawerHeader}
								{options}
							</ScrollView>
						</SafeAreaView>
					</View>
				</Modal>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	screen: { flex: 1 },
	header: {
		zIndex: 3,
		width: '100%',
		maxWidth: 480,
		alignSelf: 'center',
		paddingHorizontal: 6,
		paddingTop: 12,
		paddingBottom: 6,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
	},
	trigger: {
		width: 44,
		height: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	icon: { fontSize: 24, color: '#354c6e' },
	titleGroup: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 5,
	},
	title: {
		textAlign: 'center',
		fontSize: 17,
		lineHeight: 22,
		includeFontPadding: false,
		fontWeight: '600',
		color: '#283343',
	},
	titleButton: { minHeight: 44, justifyContent: 'center', flexShrink: 1 },
	help: {
		width: 18,
		height: 32,
		alignItems: 'center',
		justifyContent: 'center',
	},
	subtitle: {
		textAlign: 'center',
		fontSize: 11,
		color: '#62728a',
		marginTop: 1,
	},
	hint: {
		position: 'absolute',
		top: 61,
		zIndex: 4,
		alignSelf: 'center',
		maxWidth: '90%',
		borderRadius: 5,
		paddingHorizontal: 10,
		paddingVertical: 7,
		backgroundColor: '#354c6e',
	},
	hintText: { color: '#ffffff', fontSize: 12 },
	helpCircle: {
		width: 12,
		height: 12,
		borderRadius: 6,
		borderWidth: 1,
		borderColor: '#637692',
		alignItems: 'center',
		justifyContent: 'center',
		transform: [{ translateY: 1 }],
	},
	helpIcon: {
		includeFontPadding: false,
		lineHeight: 9,
		fontSize: 8,
		color: '#354c6e',
	},
	menuLayer: {
		position: 'absolute',
		top: 62,
		zIndex: 4,
		width: '100%',
		maxWidth: 480,
		alignSelf: 'center',
		alignItems: 'flex-end',
		paddingHorizontal: 6,
	},
	overlay: { flex: 1, backgroundColor: 'rgba(34,43,56,0.45)' },
	drawer: {
		flex: 1,
		marginRight: 50,
		alignSelf: 'stretch',
		maxWidth: 430,
		backgroundColor: '#ffffff',
		elevation: 6,
	},
	drawerContent: { padding: 16, gap: 12 },
	menu: {
		width: 176,
		borderWidth: 1,
		borderColor: '#dfe5ee',
		borderRadius: 5,
		backgroundColor: '#ffffff',
		elevation: 5,
		shadowColor: '#283343',
		shadowOpacity: 0.15,
		shadowRadius: 8,
		shadowOffset: { width: 0, height: 3 },
	},
	option: {
		minHeight: 44,
		paddingHorizontal: 14,
		paddingVertical: 10,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
	},
	itemIcon: { width: 22, textAlign: 'center', color: '#354c6e', fontSize: 18 },
	divider: {
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: '#dfe5ee',
	},
	selected: { backgroundColor: '#edf2f9' },
	optionText: { color: '#283343', fontSize: 15 },
	dismiss: { ...StyleSheet.absoluteFill, zIndex: 2 },
});
