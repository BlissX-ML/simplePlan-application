import { NativeTabs } from 'expo-router/native-tabs';

export default function AppTabs() {
	return (
		<NativeTabs>
			<NativeTabs.Trigger name="index">
				<NativeTabs.Trigger.Label>首页</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					src={require('@/assets/icons/homeIcon.png')}
					renderingMode="template"
				/>
			</NativeTabs.Trigger>

			<NativeTabs.Trigger name="plan">
				<NativeTabs.Trigger.Label>计划</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					src={require('@/assets/icons/plan.png')}
					renderingMode="template"
				/>
			</NativeTabs.Trigger>

			<NativeTabs.Trigger name="me">
				<NativeTabs.Trigger.Label>我的</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					src={require('@/assets/icons/meIcon.png')}
					renderingMode="template"
				/>
			</NativeTabs.Trigger>
		</NativeTabs>
	);
}
