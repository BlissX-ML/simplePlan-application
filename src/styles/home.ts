import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	screen: {
		flex: 1,
		backgroundColor: "#f4f5f7",
	},
	content: {
		width: "100%",
		maxWidth: 480,
		alignSelf: "center",
		padding: 16,
		paddingBottom: 32,
		gap: 16,
	},
	card: {
		padding: 16,
	},
	calendar: {
		padding: 16,
		borderRadius: 18,
		backgroundColor: "#ffffff",
		gap: 12,
	},
	calendarTitle: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	title: {
		fontSize: 22,
		fontWeight: "600",
	},
	buttonText: {
		fontSize: 14,
		color: "#000000",
	},
	dayText: {
		color: "#000000",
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
	row: {
		flexDirection: "row",
	},
	monthEdit: {
		display: "flex",
		flexDirection: "row",
		flexWrap: "wrap",
		alignItems: "center",
		justifyContent: "center",
		flex: 1,
		gap: 12,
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
	selectedDayText: {
		color: "#ffffff",
	},
	monthNavigation: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: 8,
	},
	arrowButton: {
		minWidth: 40,
		minHeight: 40,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 16,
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
	monthButton: {
		minHeight: 52,
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		gap: 2,
	},
	monthTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: "#222b38",
	},
	disabled: {
		opacity: 0.3,
	},
	selection: {
		fontSize: 14,
		marginTop: 8,
	},
});
