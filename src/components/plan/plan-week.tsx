import { usePlanStore } from '@/stores/plan';
import { isTaskActiveOnDate, getDateKey } from '@/utils/plan-date';
import { useLayoutEffect, useState } from 'react';
import {
	Animated,
	Easing,
	PanResponder,
	Pressable,
	StyleSheet,
	Text,
	View,
} from 'react-native';
import { MAX_YEAR, MIN_YEAR } from '@/constants/date';
import type { CalendarDate } from '@/type/home';
import { getCurrentDate } from '@/utils/date';

const weekdays = ['一', '二', '三', '四', '五', '六', '日'];

function offsetDate(date: CalendarDate, days: number) {
	return getCurrentDate(new Date(date.year, date.month - 1, date.date + days));
}

function isSupported(date: CalendarDate) {
	return date.year >= MIN_YEAR && date.year <= MAX_YEAR;
}

export function PlanWeek({
	date,
	onChange,
}: {
	date: CalendarDate;
	onChange: (date: CalendarDate) => void;
}) {
	const daily = usePlanStore((s) => s.tasksCategoryDetail.daily);
	const [width, setWidth] = useState(0);
	const [translation] = useState(() => new Animated.Value(0));
	const [settling, setSettling] = useState(false);
	const dateKey = getDateKey(date);

	useLayoutEffect(() => {
		translation.setValue(0);
	}, [dateKey, translation, width]);

	function settle(direction: number) {
		const next = offsetDate(date, direction * 7);
		const move = direction !== 0 && isSupported(next);
		setSettling(true);
		Animated.timing(translation, {
			toValue: move ? -direction * width : 0,
			duration: move ? 190 : 150,
			easing: Easing.out(Easing.cubic),
			useNativeDriver: true,
		}).start(({ finished }) => {
			if (finished && move) onChange(next);
			setSettling(false);
		});
	}

	const swipe = PanResponder.create({
		onMoveShouldSetPanResponder: (_, gesture) =>
			width > 0 &&
			!settling &&
			Math.abs(gesture.dx) > 10 &&
			Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
		onPanResponderMove: (_, { dx }) => {
			const direction = dx < 0 ? 1 : -1;
			const distance = isSupported(offsetDate(date, direction * 7))
				? dx
				: dx / 4;
			translation.setValue(Math.max(-width, Math.min(width, distance)));
		},
		onPanResponderRelease: (_, { dx, vx }) => {
			const move =
				Math.abs(dx) > width * 0.23 ||
				(Math.abs(dx) > 18 && Math.abs(vx) > 0.45);
			settle(move ? (dx < 0 ? 1 : -1) : 0);
		},
		onPanResponderTerminate: () => settle(0),
	});

	return (
		<View
			style={{
				backgroundColor: 'white',
				borderRadius: 21,
				padding: 12,
				gap: 4,
			}}
		>
			<View
				style={{
					flexDirection: 'row',
					alignItems: 'center',
					gap: 10,
					paddingHorizontal: 7,
				}}
			>
				<Text style={{ fontSize: 17, fontWeight: '700', color: '#172943' }}>
					{date.month} 月 {date.date} 日
				</Text>
				<Text style={{ flex: 1, color: '#63758c' }}>
					周{weekdays[date.day]}
				</Text>
				<Pressable
					accessibilityRole="button"
					hitSlop={6}
					onPress={() => onChange(getCurrentDate())}
					style={{
						paddingVertical: 6,
						paddingHorizontal: 12,
						backgroundColor: '#eaf2ff',
						borderRadius: 16,
					}}
				>
					<Text style={{ color: '#2866e8', fontSize: 13, fontWeight: '600' }}>
						今天
					</Text>
				</Pressable>
			</View>
			<View
				style={styles.viewport}
				onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
				{...swipe.panHandlers}
			>
				<Animated.View
					style={[
						styles.track,
						{
							width: width ? width * 3 : '100%',
							left: -width,
							transform: [{ translateX: translation }],
						},
					]}
				>
					{(width ? [-1, 0, 1] : [0]).map((offset) => {
						const pageDate = offsetDate(date, offset * 7);
						const monday = -pageDate.day;
						return (
							<View
								key={offset}
								style={[styles.week, { width: width || '100%' }]}
								pointerEvents={offset === 0 ? 'auto' : 'none'}
								importantForAccessibility={
									offset === 0 ? 'auto' : 'no-hide-descendants'
								}
								accessibilityElementsHidden={offset !== 0}
							>
								{weekdays.map((weekday, index) => {
									const item = offsetDate(pageDate, monday + index);
									const active = getDateKey(item) === getDateKey(pageDate);
									return (
										<Pressable
											key={weekday}
											style={styles.cell}
											onPress={() => onChange(item)}
											disabled={!isSupported(item)}
											accessibilityRole="button"
											accessibilityLabel={`${item.month}月${item.date}日`}
											accessibilityState={{ selected: active }}
										>
											<Text style={styles.weekday}>{weekday}</Text>
											<View style={[styles.day, active && styles.active]}>
												<Text
													style={[styles.dayText, active && styles.activeText]}
												>
													{item.date}
												</Text>
											</View>
											{!active &&
											daily.some((t) =>
												isTaskActiveOnDate(t, getDateKey(item)),
											) ? (
												<View
													style={{
														position: 'absolute',
														bottom: 1,
														width: 4,
														height: 4,
														borderRadius: 2,
														backgroundColor: '#2866e8',
													}}
												/>
											) : null}
										</Pressable>
									);
								})}
							</View>
						);
					})}
				</Animated.View>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	viewport: { overflow: 'hidden' },
	track: { flexDirection: 'row' },
	week: { flexDirection: 'row', paddingVertical: 6 },
	cell: { flex: 1, alignItems: 'center', gap: 5 },
	weekday: { fontSize: 13, color: '#62728a' },
	day: {
		width: 34,
		height: 34,
		borderRadius: 17,
		overflow: 'hidden',
		justifyContent: 'center',
		alignItems: 'center',
	},
	active: { backgroundColor: '#2866e8' },
	dayText: { fontSize: 15, fontWeight: '700', color: '#283343' },
	activeText: { color: '#ffffff' },
});
