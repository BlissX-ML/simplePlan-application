import { create } from 'zustand';
import { useEffect } from 'react';
import { useAccountStore } from './account';
import { readCover, writeCover } from '@/utils/cover';
import type { ImagePickerAsset } from 'expo-image-picker';
const useCoverState = create<{ phone: string; uri: string | null }>(() => ({
	phone: '',
	uri: null,
}));
export function useCover() {
	const phone = useAccountStore((s) => s.session?.profile.phone);
	const cover = useCoverState();
	useEffect(() => {
		if (!phone || phone === cover.phone) return;
		try {
			useCoverState.setState({ phone, uri: readCover(phone) });
		} catch {
			useCoverState.setState({ phone, uri: null });
		}
	}, [phone, cover.phone]);
	return phone === cover.phone ? cover.uri : null;
}
export async function saveCover(phone: string, asset: ImagePickerAsset | null) {
	try {
		const uri = await writeCover(phone, asset);
		useCoverState.setState({ phone, uri });
	} catch {
		throw new Error('背景图保存失败，请检查存储空间或换一张图片。');
	}
}
