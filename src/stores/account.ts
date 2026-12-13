import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { parseProfile, type Profile } from '@/utils/account';
import { restoreLogin, type Session } from '@/utils/login';
import { fetchPlans } from '@/utils/plans-api';
import { usePlanStore } from './plan';

const tokenKey = 'account-session';

function readCachedSession(value: string): Session | null {
	try {
		const saved = JSON.parse(value);
		if (typeof saved?.accessToken !== 'string' || !saved.accessToken)
			return null;
		return {
			accessToken: saved.accessToken,
			profile: parseProfile(saved.profile),
		};
	} catch {
		return null;
	}
}

type AccountStore = {
	session: Session | null;
	ready: boolean;
	restore: () => Promise<void>;
	loadPlans: () => Promise<void>;
	signIn: (session: Session) => Promise<void>;
	clearSession: () => Promise<void>;
	updateProfile: (accessToken: string, profile: Profile) => void;
};

export const useAccountStore = create<AccountStore>((set, get) => ({
	session: null,
	ready: false,
	restore: async () => {
		let cached: Session | null = null;
		try {
			if (Platform.OS !== 'web') {
				const stored = await SecureStore.getItemAsync(tokenKey);
				if (stored) {
					cached = readCachedSession(stored);
					const session = await restoreLogin(cached?.accessToken ?? stored);
					if (session) {
						set({ session });
						await SecureStore.setItemAsync(
							tokenKey,
							JSON.stringify(session),
						).catch(() => {});
					} else {
						cached = null;
						await SecureStore.deleteItemAsync(tokenKey);
					}
				}
			}
		} catch {
			if (cached) set({ session: cached });
		} finally {
			set({ ready: true });
		}
	},
	loadPlans: async () => {
		const accessToken = get().session?.accessToken;
		if (!accessToken || usePlanStore.getState().loadingPlans) return;

		usePlanStore.setState({ loadingPlans: true, plansError: null });
		try {
			const tasks = await fetchPlans(accessToken);
			if (get().session?.accessToken !== accessToken) return;
			usePlanStore.getState().mergeSavedPlans(tasks);
			usePlanStore.setState({ loadingPlans: false });
		} catch (error) {
			if (get().session?.accessToken !== accessToken) return;
			usePlanStore.setState({
				loadingPlans: false,
				plansError: error instanceof Error ? error.message : '无法读取计划。',
			});
		}
	},
	signIn: async (session) => {
		if (Platform.OS !== 'web')
			await SecureStore.setItemAsync(tokenKey, JSON.stringify(session));
		set({ session });
	},
	clearSession: async () => {
		try {
			if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(tokenKey);
		} finally {
			usePlanStore.setState(usePlanStore.getInitialState(), true);
			set({ session: null });
		}
	},
	updateProfile: (accessToken, profile) => {
		set((state) =>
			state.session?.accessToken === accessToken
				? { session: { accessToken, profile } }
				: state,
		);
	},
}));
