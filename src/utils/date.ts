import { weeks } from '@/constants/date';

// 语言决定显示格式，timeZone 才决定使用哪里的日期。
const beijingDateFormatter = new Intl.DateTimeFormat('zh-CN', {
	timeZone: 'Asia/Shanghai',
	calendar: 'gregory',
	numberingSystem: 'latn',
	year: 'numeric',
	month: 'numeric',
	day: 'numeric',
});

function getBeijingDate(now: Date = new Date()) {
	const parts = beijingDateFormatter.formatToParts(now);
	const year = Number(parts.find((part) => part.type === 'year')?.value);
	const month = Number(parts.find((part) => part.type === 'month')?.value);
	const day = Number(parts.find((part) => part.type === 'day')?.value);
	return new Date(year, month - 1, day);
}

export function displayCurrentDate(now: Date = new Date()) {
	const { year, month, date, day } = getCurrentDate(getBeijingDate(now));
	return `${year}年${month}月${date}日 星期${'一二三四五六日'[day]}`;
}

// 默认取北京时间的今天；传入 Date 时读取其年月日，供日历选中日期使用。
export function getCurrentDate(today: Date = getBeijingDate()) {
	const year = today.getFullYear();
	const month = today.getMonth() + 1; // 月份转成 1–12。
	const date = today.getDate();
	const day = (today.getDay() + 6) % 7; // 周一为 0，周日为 6。
	const dateString = `${year}-${String(month).padStart(2, '0')}-${String(date).padStart(2, '0')} ${weeks[day]}`;

	return {
		year,
		month,
		date,
		day,
		dateString,
	};
}

// month 使用 1–12；firstDay 为月初星期，lastDay 也是该月总天数。
export function getMonthDate(year: number, month: number) {
	// 月初星期，0–6，周一为 0，周日为 6。
	const firstWeekNumber = (new Date(year, month - 1, 1).getDay() + 6) % 7;
	const totalDay = new Date(year, month, 0).getDate();

	return { firstWeekNumber, totalDay };
}

// null 是月初、月末的空位，每一行都有七天。
export function getMonthDays(year: number, month: number): (number | null)[] {
	const { firstWeekNumber, totalDay } = getMonthDate(year, month);
	const count = Math.ceil((firstWeekNumber + totalDay) / 7) * 7;
	return Array.from({ length: count }, (_, i) => {
		const date = i - firstWeekNumber + 1;
		return date >= 1 && date <= totalDay ? date : null;
	});
}

// 切换年月时限制日期，避免 1 月 31 日切到 2 月后溢出到 3 月。
export function changeDateMonth(
	current: ReturnType<typeof getCurrentDate>,
	year: number,
	month: number,
) {
	const day = Math.min(current.date, getMonthDate(year, month).totalDay);
	return getCurrentDate(new Date(year, month - 1, day));
}
