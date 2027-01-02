import { colors } from '@/constants/colors';
import { StyleSheet } from 'react-native';

export const calendarStyles = StyleSheet.create({
	layout: { gap: 16, marginTop: -27 },
	countdown: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 12,
		paddingHorizontal: 6,
		paddingVertical: 18,
	},
	countdownText: { fontSize: 17, fontWeight: '700', color: colors.ink },
	calendar: {
		paddingTop: 8,
		paddingHorizontal: 12,
		paddingBottom: 12,
		borderRadius: 21,
		backgroundColor: '#ffffff',
		gap: 4,
	},
	summaryCard: {
		paddingHorizontal: 14,
		paddingBottom: 22,
		borderRadius: 21,
		backgroundColor: '#ffffff',
	},
});

export const gridStyles = StyleSheet.create({
	row: {
		flexDirection: 'row',
	},
	cell: {
		flex: 1,
		minWidth: 0,
		minHeight: 42,
		alignItems: 'center',
		justifyContent: 'center',
	},
	weekLabel: {
		fontSize: 13,
		color: colors.muted,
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
		backgroundColor: colors.accent,
		borderColor: colors.accent,
	},
	dayText: {
		color: colors.ink,
		fontSize: 16,
		fontWeight: '500',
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
		paddingHorizontal: 5,
		paddingVertical: 3,
	},
	monthArrows: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 2,
	},
	yearMonthText: {
		fontSize: 17,
		fontWeight: '600',
		color: colors.ink,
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
		borderColor: colors.ink,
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
		borderColor: colors.ink,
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
