import { create } from 'zustand';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { parseProfile, type Profile } from '@/utils/account';
import { restoreLogin, type Session } from '@/utils/login';
import {
	fetchPlans,
	planChanges,
	sendChange,
	RejectedChange,
} from '@/utils/plans-api';
import { usePlanStore } from './plan';

let applying = false;
let revision = 0;
let pending = Promise.resolve();
const unsaved = new Map<string, ReturnType<typeof planChanges>[number]>();
async function flush(token: string) {
	let rejected: RejectedChange | undefined;
	for (const [key, change] of unsaved) {
		if (useAccountStore.getState().session?.accessToken !== token) return;
		try {
			await sendChange(token, change);
		} catch (error) {
			if (!(error instanceof RejectedChange)) throw error;
			rejected = error;
		}
		if (unsaved.get(key) === change) unsaved.delete(key);
	}
	if (rejected) throw rejected;
}
export function syncPlans(token: string) {
	const operation = pending.then(() => flush(token));
	pending = operation.catch(() => {});
	return operation;
}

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
			await syncPlans(accessToken);
			if (get().session?.accessToken !== accessToken) return;
			const version = revision;
			const { tasks, preferences } = await fetchPlans(accessToken);
			if (version !== revision && get().session?.accessToken === accessToken) {
				usePlanStore.setState({ loadingPlans: false });
				return get().loadPlans();
			}
			if (get().session?.accessToken !== accessToken) return;
			applying = true;
			try {
				usePlanStore.getState().mergeSavedPlans(tasks, preferences);
			} finally {
				applying = false;
			}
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
			unsaved.clear();
			set({ session: null });
			revision++;
			usePlanStore.setState(usePlanStore.getInitialState(), true);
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

// Serialize writes so a slow response cannot overwrite a later edit.
usePlanStore.subscribe((state, previous) => {
	const token = useAccountStore.getState().session?.accessToken;
	if (!token || applying) return;
	if (
		state.tasksCategoryDetail === previous.tasksCategoryDetail &&
		state.planNames === previous.planNames &&
		state.tasksCategory === previous.tasksCategory
	)
		return;
	revision++;
	const changes = planChanges(state, previous);
	if (!changes.length) return;
	for (const change of changes) {
		// Keep only the latest version of a task. Preference patches are incremental.
		const key =
			change.path === 'preferences' ? 'preferences-' + revision : change.path;
		unsaved.set(key, change);
	}
	void syncPlans(token).catch((error) => {
		if (useAccountStore.getState().session?.accessToken !== token) return;
		usePlanStore.setState({
			plansError:
				error instanceof RejectedChange
					? error.message + ' 此次修改未保存，点击重载。'
					: (error instanceof Error ? error.message : '保存失败。') +
						' 有修改未同步，请在退出前重试。',
		});
	});
});
