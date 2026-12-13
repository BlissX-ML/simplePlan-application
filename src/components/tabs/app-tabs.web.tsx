import { Tabs, TabList, TabTrigger, TabSlot } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function AppTabs() {
	return (
		<Tabs style={styles.page}>
			{/* Current tab content. */}
			<TabSlot style={styles.page} />
			<TabList asChild>
				<View style={styles.tabList}>
					<TabTrigger
						name="home"
						href="/(tabs)/index"
						asChild
					>
						<Pressable style={styles.tab}>
							<Text style={styles.label}>首页</Text>
						</Pressable>
					</TabTrigger>
					<TabTrigger
						name="plan"
						href="/plan"
						asChild
					>
						<Pressable style={styles.tab}>
							<Text style={styles.label}>计划</Text>
						</Pressable>
					</TabTrigger>
					<TabTrigger
						name="me"
						href="/me"
						asChild
					>
						<Pressable style={styles.tab}>
							<Text style={styles.label}>我的</Text>
						</Pressable>
					</TabTrigger>
				</View>
			</TabList>
		</Tabs>
	);
}

const styles = StyleSheet.create({
	page: {
		flex: 1,
	},
	tabList: {
		flexDirection: 'row',
	},
	tab: {
		flex: 1,
		alignItems: 'center',
		padding: 16,
	},
	label: {
		fontSize: 14,
		color: '#000000',
	},
});
