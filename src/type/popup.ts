import type { ReactNode } from 'react';

export type PopupProps = {
	title: string;
	children: ReactNode;
	onClose: () => void;
	onConfirm: () => void;
	confirmText?: string;
	disabled?: boolean;
	scroll?: boolean;
	topGap?: number;
	autoHeight?: boolean;
};

export type AddPlanPopupProps = { onClose: () => void };

export type DateInputProps = {
	value: string;
	label: string;
	onChange: (value: string) => void;
};

export type SortItem = { id: string; label: string; locked?: boolean };
export type SortPopupProps = {
	title: string;
	items: SortItem[];
	onClose: () => void;
	onConfirm: (ids: string[]) => void;
};
export type SortRowProps = {
	item: SortItem;
	index: number;
	count: number;
	onMove: (from: number, to: number) => void;
	drag?: () => void;
	isActive?: boolean;
	dragging?: boolean;
};
