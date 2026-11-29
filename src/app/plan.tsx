import { PlanList } from '@/components/plan/plan-list';
import { AddPlanPopup } from '@/components/popup/add-plan-popup';
import { PlanButtons } from '@/components/plan/plan-buttons';
import { styles as planStyles } from '@/components/plan/styles';
import { useState } from 'react';
import { styles } from '@/styles';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Plan() {
	const [showAddPlan, setShowAddPlan] = useState(false);
	return (
		<SafeAreaView
			style={styles.screen}
			edges={['top', 'left', 'right']}
		>
			<ScrollView
				decelerationRate={0.9}
				bounces={false}
				overScrollMode="never"
				contentContainerStyle={[styles.content, planStyles.scrollContent]}
				keyboardShouldPersistTaps="handled"
			>
				<PlanList />
			</ScrollView>
			<PlanButtons onAdd={() => setShowAddPlan(true)} />
			{showAddPlan ? (
				<AddPlanPopup onClose={() => setShowAddPlan(false)} />
			) : null}
		</SafeAreaView>
	);
}
