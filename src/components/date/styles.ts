import { StyleSheet } from 'react-native';

export const calendarStyles = StyleSheet.create({
	layout: { gap: 14 },
	countdown: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 12,
		paddingHorizontal: 14,
		paddingVertical: 12,
		borderRadius: 12,
		backgroundColor: '#ffffff',
	},
	countdownText: {
		fontSize: 14,
		lineHeight: 24,
		color: '#384456',
	},
	countdownRight: { textAlign: 'right' },
	countdownValue: {
		fontSize: 19,
		fontWeight: '700',
		fontVariant: ['tabular-nums'],
	},
	calendar: {
		paddingHorizontal: 12,
		paddingBottom: 12,
		borderRadius: 12,
		backgroundColor: '#ffffff',
		gap: 4,
	},
	summaryCard: {
		paddingHorizontal: 14,
		paddingBottom: 4,
		borderRadius: 12,
		backgroundColor: '#ffffff',
	},
});

export const calendarPlanSummaryStyles = StyleSheet.create({
	summary: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 12,
		paddingVertical: 3,
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: '#e5eaf1',
	},
	date: {
		flex: 1,
		fontSize: 14,
		fontWeight: '600',
		lineHeight: 22,
		color: '#384456',
	},
	progress: {
		fontSize: 13,
		fontWeight: '400',
		color: '#687282',
	},
	link: {
		minHeight: 44,
		flexDirection: 'row',
		flexShrink: 0,
		alignItems: 'center',
		gap: 8,
		paddingLeft: 4,
	},
	linkText: {
		fontSize: 14,
		fontWeight: '500',
		color: '#354c6e',
	},
	arrow: {
		width: 6,
		height: 6,
		marginRight: 2,
		borderTopWidth: 1.5,
		borderRightWidth: 1.5,
		borderColor: '#354c6e',
		transform: [
			{
				rotate: '45deg',
			},
		],
	},
});

export const gridStyles = StyleSheet.create({
	row: {
		flexDirection: 'row',
	},
	cell: {
		flex: 1,
		minWidth: 0,
		minHeight: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	weekLabel: {
		fontSize: 12,
	},
	dayButton: {
		width: 38,
		height: 38,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: 19,
		borderWidth: 1,
		borderColor: 'transparent',
	},
	todayButton: {
		borderColor: '#aab8cc',
	},
	selectedDay: {
		backgroundColor: '#354c6e',
		borderColor: '#333333',
	},
	dayText: {
		color: '#000000',
		fontSize: 14,
		lineHeight: 20,
		includeFontPadding: false,
	},
	selectedDayText: {
		color: '#ffffff',
	},
});

export const toolbarStyles = StyleSheet.create({
	monthNavigation: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		paddingVertical: 3,
	},
	monthArrows: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 2,
	},
	yearMonthText: {
		fontSize: 16,
		fontWeight: '600',
		color: '#384456',
	},
	arrowButton: {
		minWidth: 40,
		minHeight: 40,
		alignItems: 'center',
		justifyContent: 'center',
	},
	disabled: {
		opacity: 0.3,
	},
	arrowLeft: {
		width: 8,
		height: 8,
		borderLeftWidth: 2,
		borderBottomWidth: 2,
		borderColor: '#384456',
		transform: [
			{
				rotate: '45deg',
			},
		],
	},
	arrowRight: {
		width: 8,
		height: 8,
		borderRightWidth: 2,
		borderBottomWidth: 2,
		borderColor: '#384456',
		transform: [
			{
				rotate: '-45deg',
			},
		],
	},
});

export const currentDateStyles = StyleSheet.create({
	card: {
		padding: 16,
	},
	title: {
		fontSize: 22,
		fontWeight: '600',
	},
});
