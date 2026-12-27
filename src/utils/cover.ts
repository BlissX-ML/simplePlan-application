import { File, Directory, Paths } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';
function folder(phone: string) {
	if (!/^1\d{10}$/.test(phone)) throw new Error('无效账户');
	return new Directory(Paths.document, 'cover-' + phone);
}
export function readCover(phone: string) {
	const dir = folder(phone);
	if (!dir.exists) return null;
	return (
		dir
			.list()
			.filter(
				(item) => item instanceof File && /^cover-\d+\.\w+$/.test(item.name),
			)
			.sort((a, b) => b.name.localeCompare(a.name))[0]?.uri ?? null
	);
}
export function writeCover(phone: string, asset: ImagePickerAsset | null) {
	const dir = folder(phone);
	if (!dir.exists) dir.create();
	const previous = dir
		.list()
		.filter(
			(item) => item instanceof File && /^cover-\d+\.\w+$/.test(item.name),
		);
	let uri = null;
	if (asset) {
		const source = new File(asset.uri);
		const extension = /^\.\w+$/.test(source.extension)
			? source.extension
			: '.jpg';
		const next = new File(dir, 'cover-' + Date.now() + extension);
		source.copy(next);
		uri = next.uri;
	}
	for (const old of previous) old.delete();
	return uri;
}
