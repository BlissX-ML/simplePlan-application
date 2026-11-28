import { StyleSheet } from 'react-native';

export const calendarStyles = StyleSheet.create({
	calendar: {
		padding: 16,
		borderRadius: 18,
		backgroundColor: "#ffffff",
		gap: 12,
	},
});

export const gridStyles = StyleSheet.create({
	row: {
		flexDirection: "row",
	},
	cell: {
		flex: 1,
		minWidth: 0,
		minHeight: 44,
		alignItems: "center",
		justifyContent: "center",
	},
	weekLabel: {
		fontSize: 12,
	},
	dayButton: {
		width: 38,
		height: 40,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "transparent",
	},
	todayButton: {
		borderColor: "#aab8cc",
	},
	selectedDay: {
		backgroundColor: "#354c6e",
		borderColor: "#333333",
	},
	dayText: {
		color: "#000000",
	},
	selectedDayText: {
		color: "#ffffff",
	},
});

export const toolbarStyles = StyleSheet.create({
	monthNavigation: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: 8,
	},
	monthEdit: {
		display: "flex",
		flexDirection: "row",
		flexWrap: "wrap",
		alignItems: "center",
		justifyContent: "flex-start",
		flex: 1,
		gap: 12,
	},
	button: {
		minHeight: 38,
		paddingHorizontal: 12,
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 1,
		borderColor: "#dddddd",
		borderRadius: 6,
	},
	yearMonthButton: {
		flexDirection: 'row',
		gap: 8,
	},
	yearMonthText: {
		fontSize: 14,
		fontWeight: '600',
		color: '#384456',
	},
	arrowDown: {
		width: 6,
		height: 6,
		borderRightWidth: 1.5,
		borderBottomWidth: 1.5,
		borderColor: '#687282',
		transform: [{
			rotate: '45deg',
		}],
	},
	buttonText: {
		fontSize: 14,
		color: "#000000",
	},
	arrowButton: {
		minWidth: 40,
		minHeight: 40,
		alignItems: "center",
		justifyContent: "center",
	},
	disabled: {
		opacity: 0.3,
	},
	arrowLeft: {
		width: 8,
		height: 8,
		borderLeftWidth: 2,
		borderBottomWidth: 2,
		borderColor: "#384456",
		transform: [
			{
				rotate: "45deg",
			},
		],
	},
	arrowRight: {
		width: 8,
		height: 8,
		borderRightWidth: 2,
		borderBottomWidth: 2,
		borderColor: "#384456",
		transform: [
			{
				rotate: "-45deg",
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
		fontWeight: "600",
	},
});

export const monthSelectorStyles = StyleSheet.create({
	overlay: {
		flex: 1,
		justifyContent: 'flex-end',
		alignItems: 'center',
	},
	backdrop: {
		...StyleSheet.absoluteFill,
		backgroundColor: 'rgba(22, 28, 38, 0.3)',
	},
	panel: {
		width: '100%',
		maxWidth: 440,
		backgroundColor: '#ffffff',
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		padding: 20,
		gap: 12,
	},
	handle: {
		width: 32,
		height: 4,
		borderRadius: 2,
		backgroundColor: '#dddddd',
		alignSelf: 'center',
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	title: {
		fontSize: 18,
		fontWeight: '600',
		color: '#222b38',
	},
	cancelButton: {
		minHeight: 44,
		justifyContent: 'center',
		paddingHorizontal: 8,
	},
	secondaryText: {
		fontSize: 14,
		color: '#687282',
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
		borderColor: '#384456',
		transform: [{
			rotate: '45deg',
		}],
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
		color: '#222b38',
	},
	arrowRight: {
		width: 8,
		height: 8,
		borderRightWidth: 2,
		borderBottomWidth: 2,
		borderColor: '#384456',
		transform: [{
			rotate: '-45deg',
		}],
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
		borderRadius: 10,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: '#f5f6f8',
	},
	selectedOption: {
		backgroundColor: '#e6edf9',
	},
	optionText: {
		fontSize: 15,
		color: '#384456',
	},
	selectedText: {
		color: '#32588e',
		fontWeight: '600',
	},
	confirmButton: {
		height: 44,
		borderRadius: 12,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: '#354c6e',
		marginTop: 8,
	},
	confirmText: {
		color: '#ffffff',
		fontSize: 15,
		fontWeight: '600',
	},
});
