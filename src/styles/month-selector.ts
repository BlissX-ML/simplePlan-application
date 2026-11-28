import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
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
	navigation: {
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
	optionText: {
		fontSize: 15,
		color: '#384456',
	},
	selectedOption: {
		backgroundColor: '#e6edf9',
	},
	selectedText: {
		color: '#32588e',
		fontWeight: '600',
	},
	disabled: {
		opacity: 0.25,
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
