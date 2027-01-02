import dayjs from 'dayjs';

// 按年追加，起止日期均包含在假期内。补班日期可跨月、跨年。
const schedule = [
	{ name: '元旦', start: '2027-01-01', end: '2027-01-03', workdays: [] },
	{
		name: '春节',
		start: '2027-02-05',
		end: '2027-02-13',
		workdays: ['2027-01-31', '2027-02-14'],
	},
	{ name: '清明节', start: '2027-04-03', end: '2027-04-05', workdays: [] },
	{
		name: '劳动节',
		start: '2027-05-01',
		end: '2027-05-05',
		workdays: ['2027-05-08'],
	},
	{ name: '端午节', start: '2027-06-09', end: '2027-06-09', workdays: [] },
	{ name: '中秋节', start: '2027-09-15', end: '2027-09-15', workdays: [] },
	{
		name: '国庆节',
		start: '2027-10-01',
		end: '2027-10-07',
		workdays: ['2027-09-26', '2027-10-09'],
	},
];

export type Holiday = { readonly mark: '休' | '班'; readonly label: string };
const byDate = new Map<string, Holiday>();
for (const { name, start, end, workdays } of schedule) {
	const last = dayjs(end);
	for (
		let date = dayjs(start);
		date.valueOf() <= last.valueOf();
		date = date.add(1, 'day')
	) {
		byDate.set(date.format('YYYY-MM-DD'), { mark: '休', label: name + '放假' });
	}
	for (const date of workdays)
		byDate.set(date, { mark: '班', label: name + '补班' });
}

export function getHoliday(dateKey: string) {
	return byDate.get(dateKey);
}
