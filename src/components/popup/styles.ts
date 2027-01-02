import { colors } from '@/constants/colors';
import { StatusBar, StyleSheet } from 'react-native';

export const ROW_HEIGHT = 52;

export const styles = StyleSheet.create({
	overlay: {
		flex: 1,
	},
	keyboard: {
		flex: 1,
		justifyContent: 'flex-end',
		alignItems: 'center',
	},
	backdrop: {
		...StyleSheet.absoluteFill,
		backgroundColor: 'rgba(22,28,38,0.3)',
	},
	panel: {
		width: '100%',
		maxWidth: 480,
		padding: 20,
		gap: 12,
		borderTopLeftRadius: 28,
		borderTopRightRadius: 28,
		backgroundColor: '#ffffff',
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	title: {
		flex: 1,
		textAlign: 'center',
		fontSize: 18,
		fontWeight: '600',
		color: colors.ink,
	},
	body: {
		flex: 1,
		minHeight: 0,
	},
	autoBody: {
		flexGrow: 0,
		flexShrink: 1,
		minHeight: 0,
	},
	content: {
		gap: 20,
		paddingVertical: 4,
	},
	optionLine: {
		flexDirection: 'row',
		alignItems: 'center',
		minHeight: 48,
		gap: 10,
	},
	field: {
		gap: 8,
	},
	label: {
		fontSize: 14,
		fontWeight: '600',
		color: colors.ink,
	},
	hint: {
		fontSize: 12,
		lineHeight: 18,
		color: colors.muted,
	},
	textButton: {
		width: 44,
		alignItems: 'center',
		minHeight: 44,
		paddingHorizontal: 8,
		justifyContent: 'center',
	},
	input: {
		minHeight: 48,
		padding: 12,
		borderWidth: 1,
		borderColor: colors.line,
		borderRadius: 12,
		backgroundColor: colors.field,
		fontSize: 14,
		color: colors.ink,
	},
	textarea: {
		minHeight: 88,
		textAlignVertical: 'top',
	},
	planNameInput: { minHeight: 56, borderRadius: 14 },
	editPlanFields: { gap: 18, paddingVertical: 14 },
	tagFields: { gap: 12 },
	compactControl: {
		minHeight: 42,
		paddingVertical: 6,
		borderWidth: 0,
		backgroundColor: 'transparent',
	},
	compactTextarea: { minHeight: 64, textAlignVertical: 'top' },
	compactFieldRow: {
		flexDirection: 'row',
		alignItems: 'center',
		borderWidth: 1,
		borderColor: colors.line,
		borderRadius: 14,
		backgroundColor: colors.field,
	},
	fieldControl: { flex: 1, minWidth: 0 },
	fieldClear: {
		width: 38,
		height: 40,
		justifyContent: 'center',
		alignItems: 'center',
	},
	fieldClearText: { color: '#64748b', fontSize: 18 },
	dropdown: {
		minHeight: 56,
		paddingHorizontal: 12,
		borderWidth: 1,
		borderColor: colors.line,
		borderRadius: 14,
		backgroundColor: colors.field,
	},
	dropdownList: {
		// 下拉库在全屏 Modal 里多加了状态栏高度，这里抵消重复偏移。
		marginTop: -(StatusBar.currentHeight || 0),
		borderWidth: 1,
		borderColor: colors.line,
		borderRadius: 14,
		overflow: 'hidden',
		backgroundColor: '#ffffff',
	},
	dropdownText: {
		fontSize: 14,
		lineHeight: 22,
		includeFontPadding: false,
		color: colors.ink,
	},
	dropdownItem: {
		minHeight: 48,
	},
	dateRow: {
		flexDirection: 'row',
		gap: 10,
	},
	dateColumn: {
		flex: 1,
		minWidth: 0,
		gap: 6,
	},
	dateInput: {
		minHeight: 56,
		paddingHorizontal: 12,
		justifyContent: 'center',
		borderWidth: 1,
		borderColor: colors.line,
		borderRadius: 14,
		backgroundColor: colors.field,
	},
	placeholder: { color: '#a1a9b5' },
	dateText: {
		fontSize: 14,
		lineHeight: 22,
		color: colors.ink,
	},
	life: {
		padding: 12,
		alignItems: 'center',
		borderRadius: 14,
		backgroundColor: colors.selection,
	},
	infinity: {
		fontSize: 64,
		lineHeight: 72,
		fontWeight: '300',
		color: colors.accent,
	},
	error: {
		fontSize: 13,
		lineHeight: 20,
		color: '#b23e46',
	},
	confirmButton: {
		minHeight: 52,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: 16,
		backgroundColor: colors.accent,
	},
	confirmText: {
		fontSize: 17,
		fontWeight: '600',
		color: '#ffffff',
	},
	note: {
		marginBottom: 8,
	},
	sortRow: {
		height: ROW_HEIGHT,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		paddingHorizontal: 8,
		backgroundColor: '#ffffff',
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: colors.line,
	},
	sortText: {
		flex: 1,
		fontSize: 14,
		color: colors.ink,
	},
	sortActions: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	moveButton: {
		width: 32,
		height: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	dragHandle: {
		width: 40,
		height: 44,
		alignItems: 'center',
		justifyContent: 'center',
		cursor: 'grab',
	},
	draggingRow: {
		backgroundColor: colors.selection,
	},
	dropPlaceholder: {
		height: ROW_HEIGHT,
		borderWidth: 1,
		borderStyle: 'dashed',
		borderColor: '#9aafce',
		borderRadius: 6,
		backgroundColor: colors.selection,
	},
	lockedRow: {
		backgroundColor: colors.field,
	},
	disabled: {
		opacity: 0.3,
	},
	statusIcon: {
		width: 24,
		height: 24,
	},
});

export const monthStyles = StyleSheet.create({
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	arrowButton: {
		width: 44,
		height: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	disabled: {
		opacity: 0.25,
	},
	arrowLeft: {
		width: 8,
		height: 8,
		borderLeftWidth: 2,
		borderBottomWidth: 2,
		borderColor: colors.ink,
		transform: [
			{
				rotate: '45deg',
			},
		],
	},
	yearButton: {
		flex: 1,
		minHeight: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	yearText: {
		fontSize: 17,
		fontWeight: '600',
		color: colors.ink,
	},
	arrowRight: {
		width: 8,
		height: 8,
		borderRightWidth: 2,
		borderBottomWidth: 2,
		borderColor: colors.ink,
		transform: [
			{
				rotate: '-45deg',
			},
		],
	},
	grid: {
		gap: 8,
	},
	row: {
		flexDirection: 'row',
		gap: 8,
	},
	option: {
		flex: 1,
		height: 44,
		borderRadius: 14,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: colors.field,
	},
	selectedOption: {
		backgroundColor: colors.selection,
	},
	optionText: {
		fontSize: 15,
		color: colors.ink,
	},
	selectedText: {
		color: colors.accent,
		fontWeight: '600',
	},
});
