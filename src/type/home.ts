import type { getCurrentDate } from '@/utils/date';

export type CalendarDate = ReturnType<typeof getCurrentDate>;

export type CalendarProps = {
	date: CalendarDate;
	onChange: (date: CalendarDate) => void;
};

export type CalendarGridProps = CalendarProps;

export type CalendarPlanSummaryProps = {
	date: CalendarDate;
};

export type CalendarToolbarProps = {
	date: CalendarDate;
	onOpenSelector: () => void;
	backToToday: () => void;
	shiftMonth: (offset: number) => void;
};

export type MonthSelectorProps = {
	year: number;
	month: number;
	onConfirm: (year: number, month: number) => void;
	onClose: () => void;
};

export type MonthSelectorMode = 'year' | 'month';
