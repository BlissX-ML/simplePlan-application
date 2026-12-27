import type { ImagePickerAsset } from 'expo-image-picker';
export type CropProps = {
	asset: ImagePickerAsset;
	onClose: () => void;
	onConfirm: (asset: ImagePickerAsset) => void;
};
