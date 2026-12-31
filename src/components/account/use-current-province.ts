import { useCallback, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { profileProvince } from '@/utils/account';

export function useCurrentProvince(accessToken?: string) {
	const [province, setProvince] = useState('');
	useFocusEffect(
		useCallback(() => {
			setProvince('');
			if (!accessToken || Platform.OS === 'web') return;
			let active = true;
			let pending = false;
			async function refresh() {
				if (pending || AppState.currentState === 'background') return;
				pending = true;
				setProvince('');
				try {
					let permission = await Location.getForegroundPermissionsAsync();
					if (!active) return;
					if (permission.status === 'undetermined' && permission.canAskAgain) {
						permission = await Location.requestForegroundPermissionsAsync();
					}
					if (!active || !permission.granted) return;
					const enabled = await Location.hasServicesEnabledAsync();
					if (!active || !enabled || AppState.currentState !== 'active') return;
					const { coords } = await Location.getCurrentPositionAsync({
						accuracy: Location.Accuracy.Low,
					});
					if (!active) return;
					const addresses = await Location.reverseGeocodeAsync({
						latitude: coords.latitude,
						longitude: coords.longitude,
					});
					if (active && AppState.currentState === 'active') {
						setProvince(
							addresses
								.map((item) => profileProvince(item.region ?? undefined))
								.find(Boolean) ?? '',
						);
					}
				} catch {
					if (active) setProvince('');
				} finally {
					pending = false;
				}
			}
			void refresh();
			const listener = AppState.addEventListener('change', (state) => {
				if (state === 'active') void refresh();
				if (state === 'background') setProvince('');
			});
			return () => {
				active = false;
				listener.remove();
				setProvince('');
			};
		}, [accessToken]),
	);
	return province;
}
