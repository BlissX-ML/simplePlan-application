import { colors } from '@/constants/colors';
import { Icon } from '@/components/sky';
import { createContext, useContext, useEffect } from 'react';
import { useIsFocused } from 'expo-router';
import {
	KeyboardAvoidingView,
	Modal,
	Platform,
	Pressable,
	ScrollView,
	Text,
	View,
	useWindowDimensions,
	type ViewStyle,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PopupProps } from '@/type/popup';
import { styles } from './styles';

export const InsidePopup = createContext(false);

// 普通弹窗占三分之二屏；传 topGap 时，撑高到顶部指定留白处。
export function Popup({
	title,
	children,
	onClose,
	onConfirm,
	confirmText = '确定',
	disabled = false,
	scroll = true,
	topGap,
	autoHeight = false,
	animationType = 'fade',
}: PopupProps) {
	const nested = useContext(InsidePopup);
	const { height } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const isFocused = useIsFocused();

	// 离开当前 tab 时关闭弹窗，避免它盖住其他页面。
	useEffect(() => {
		if (!isFocused) onClose();
	}, [isFocused, onClose]);

	// 同时卸载内部的日期选择、下拉菜单等，避免子弹窗残留。
	if (!isFocused) return null;

	let panelSize: ViewStyle = { height: (height * 2) / 3, flexShrink: 1 };

	if (autoHeight) {
		// 日期选择等短内容按内容撑开，小屏幕仍可滚动。
		panelSize = {
			maxHeight: height - Math.max(insets.top, 24),
		};
	} else if (topGap !== undefined) {
		panelSize = { flex: 1, marginTop: Math.max(topGap, insets.top) };
	}
	const bodyStyle = autoHeight ? styles.autoBody : styles.body;

	return (
		<Modal
			transparent
			statusBarTranslucent
			animationType={animationType}
			onRequestClose={onClose}
		>
			<InsidePopup.Provider value>
				<GestureHandlerRootView style={styles.overlay}>
					<KeyboardAvoidingView
						style={styles.keyboard}
						behavior={Platform.OS === 'ios' ? 'padding' : undefined}
					>
						<Pressable
							style={styles.backdrop}
							onPress={onClose}
							accessibilityRole="button"
							accessibilityLabel="关闭弹窗"
						/>
						<View
							style={[
								styles.panel,
								panelSize,
								{
									paddingBottom: Math.max(insets.bottom, 20),
								},
							]}
							accessibilityViewIsModal
						>
							<View
								style={[
									styles.header,
									{ gap: 12, flexDirection: nested ? 'row' : 'row-reverse' },
								]}
							>
								<Pressable
									onPress={onClose}
									accessibilityLabel={nested ? '返回' : '取消'}
									style={styles.textButton}
									accessibilityRole="button"
								>
									{nested ? (
										<View style={{ transform: [{ rotate: '180deg' }] }}>
											<Icon
												name="right"
												color={colors.secondary}
												size={18}
											/>
										</View>
									) : (
										<Icon
											name="close"
											color={colors.secondary}
											size={18}
										/>
									)}
								</Pressable>
								<Text
									accessibilityRole="header"
									style={styles.title}
								>
									{title}
								</Text>
								<View style={{ width: 44 }} />
							</View>
							{scroll ? (
								<ScrollView
									style={bodyStyle}
									contentContainerStyle={styles.content}
									keyboardShouldPersistTaps="handled"
									keyboardDismissMode="on-drag"
								>
									{children}
								</ScrollView>
							) : (
								<View style={bodyStyle}>{children}</View>
							)}
							{onConfirm ? (
								<Pressable
									onPress={onConfirm}
									disabled={disabled}
									style={[styles.confirmButton, disabled && styles.disabled]}
									accessibilityRole="button"
								>
									<Text style={styles.confirmText}>{confirmText}</Text>
								</Pressable>
							) : null}
						</View>
					</KeyboardAvoidingView>
				</GestureHandlerRootView>
			</InsidePopup.Provider>
		</Modal>
	);
}
