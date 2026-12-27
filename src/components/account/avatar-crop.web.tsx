import { useEffect, useRef, useState } from 'react';
import type { ImagePickerAsset } from 'expo-image-picker';
import { Popup } from '@/components/popup/popup';
import { Text } from 'react-native';
import type { CropProps } from './crop-props';

const size = 320;
const clamp = (n: number, max: number) => Math.min(max, Math.max(-max, n));
export function AvatarCrop({ asset, onClose, onConfirm }: CropProps) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const drag = useRef<{ x: number; y: number } | null>(null);
	const [image, setImage] = useState<HTMLImageElement>();
	const [error, setError] = useState('');
	const [zoom, setZoom] = useState(1);
	const [offset, setOffset] = useState({ x: 0, y: 0 });
	useEffect(() => {
		const source = new Image();
		source.onload = () => setImage(source);
		source.onerror = () => setError('图片无法读取，请换一张。');
		const uri = asset.file ? URL.createObjectURL(asset.file) : asset.uri;
		source.src = uri;
		return () => {
			source.onload = null;
			source.onerror = null;
			if (asset.file) URL.revokeObjectURL(uri);
		};
	}, [asset.uri, asset.file]);
	const scale = image
		? (size * zoom) / Math.min(image.naturalWidth, image.naturalHeight)
		: 1;
	const width = (image?.naturalWidth ?? 0) * scale;
	const height = (image?.naturalHeight ?? 0) * scale;
	useEffect(() => {
		const ctx = canvas.current?.getContext('2d');
		if (!ctx || !image) return;
		ctx.fillStyle = '#fff';
		ctx.fillRect(0, 0, size, size);
		ctx.drawImage(
			image,
			(size - width) / 2 + offset.x,
			(size - height) / 2 + offset.y,
			width,
			height,
		);
	}, [image, width, height, offset]);
	function confirm() {
		const target = canvas.current;
		if (!target || !image) return;
		function encode(canvas: HTMLCanvasElement, quality: number) {
			canvas.toBlob(
				(blob) => {
					if (!blob) {
						setError('无法裁剪图片，请重试。');
						return;
					}
					if (blob.size > 19 * 1024 && quality > 0.38) {
						encode(canvas, quality - 0.12);
						return;
					}
					if (blob.size > 19 * 1024 && canvas.width > 160) {
						const smaller = document.createElement('canvas');
						smaller.width = smaller.height = 160;
						smaller.getContext('2d')!.drawImage(canvas, 0, 0, 160, 160);
						encode(smaller, 0.65);
						return;
					}
					const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
					const cropped: ImagePickerAsset = {
						file,
						fileName: file.name,
						mimeType: file.type,
						width: canvas.width,
						height: canvas.height,
						uri: canvas.toDataURL('image/jpeg', quality),
					};
					onConfirm(cropped);
				},
				'image/jpeg',
				quality,
			);
		}
		encode(target, 0.78);
	}
	return (
		<Popup
			title="调整头像"
			autoHeight
			onClose={onClose}
			onConfirm={confirm}
			disabled={!image}
		>
			<canvas
				ref={canvas}
				width={size}
				height={size}
				aria-label="拖动调整头像位置"
				style={{
					width: '100%',
					maxWidth: 300,
					alignSelf: 'center',
					aspectRatio: '1',
					borderRadius: '50%',
					touchAction: 'none',
					cursor: 'move',
				}}
				onPointerDown={(e) => {
					e.currentTarget.setPointerCapture(e.pointerId);
					drag.current = { x: e.clientX, y: e.clientY };
				}}
				onPointerMove={(e) => {
					if (!drag.current || !image) return;
					const ratio = size / e.currentTarget.getBoundingClientRect().width;
					const dx = (e.clientX - drag.current.x) * ratio,
						dy = (e.clientY - drag.current.y) * ratio;
					drag.current = { x: e.clientX, y: e.clientY };
					setOffset((p) => ({
						x: clamp(p.x + dx, (width - size) / 2),
						y: clamp(p.y + dy, (height - size) / 2),
					}));
				}}
				onLostPointerCapture={() => {
					drag.current = null;
				}}
			/>
			<input
				type="range"
				min="1"
				max="4"
				step="0.01"
				aria-label="头像缩放"
				style={{ accentColor: '#354c6e' }}
				value={zoom}
				disabled={!image}
				onChange={(e) => {
					const next = Number(e.target.value),
						factor = next / zoom;
					setOffset({
						x: clamp(offset.x * factor, (width * factor - size) / 2),
						y: clamp(offset.y * factor, (height * factor - size) / 2),
					});
					setZoom(next);
				}}
			/>
			<Text
				style={{ textAlign: 'center', color: error ? '#b23e46' : '#788498' }}
			>
				{error || '拖动图片调整位置，滑动缩放'}
			</Text>
		</Popup>
	);
}
