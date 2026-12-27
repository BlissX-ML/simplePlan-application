import type { ImagePickerAsset } from 'expo-image-picker';
export function readCover(phone: string) {
	return localStorage.getItem('cover-' + phone);
}
export async function writeCover(
	phone: string,
	asset: ImagePickerAsset | null,
) {
	const key = 'cover-' + phone;
	if (!asset) {
		localStorage.removeItem(key);
		return null;
	}
	const image = new Image();
	image.src = asset.uri;
	await image.decode();
	const canvas = document.createElement('canvas');
	const ratio = Math.min(
		1,
		1440 / image.naturalWidth,
		1440 / image.naturalHeight,
	);
	canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
	canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('无法读取图片');
	ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
	const uri = canvas.toDataURL('image/jpeg', 0.84);
	localStorage.setItem(key, uri);
	return uri;
}
