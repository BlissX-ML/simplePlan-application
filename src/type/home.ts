import type { getCurrentDate } from '@/utils/date';

export type CalendarDate = ReturnType<typeof getCurrentDate>;

export type CalendarProps = {
	date: CalendarDate;
	onChange: (date: CalendarDate) => void;
};

export type CalendarGridProps = CalendarProps;

export type CalendarToolbarProps = {
	date: CalendarDate;
	shiftMonth: (offset: number) => void;
};

export type MonthSelectorProps = {
	day?: number;
	title?: string;
	yearOnly?: boolean;
	year: number;
	month: number;
	onConfirm: (year: number, month: number, day: number) => void;
	onClose: () => void;
};

export type MonthSelectorMode = 'year' | 'month' | 'day';
