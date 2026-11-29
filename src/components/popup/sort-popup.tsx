import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { PlanIcon } from '@/components/plan/plan-icon';
import type { SortPopupProps, SortRowProps } from '@/type/popup';
import { moveItem } from '@/utils/plan';
import { Popup } from './popup';
import { styles } from './styles';

// 只在这个弹窗里使用的行组件，不需要 export，也不单独拆文件。
function SortRow({
	item,
	index,
	count,
	onMove,
	drag,
	isActive,
	dragging,
}: SortRowProps) {
	return (
		<View
			style={[
				styles.sortRow,
				item.locked && styles.lockedRow,
				isActive && styles.draggingRow,
			]}
		>
			<Text
				numberOfLines={1}
				style={styles.sortText}
			>
				{item.label}
			</Text>
			{item.locked ? (
				<Image
					source={require('@/assets/icons/task-completed.png')}
					style={styles.statusIcon}
				/>
			) : (
				<View style={styles.sortActions}>
					<Pressable
						accessibilityRole="button"
						accessibilityLabel={`上移${item.label}`}
						disabled={dragging || index === 0}
						onPress={() => onMove(index, index - 1)}
						style={[styles.moveButton, index === 0 && styles.disabled]}
					>
						<PlanIcon name="up" />
					</Pressable>
					<Pressable
						accessibilityRole="button"
						accessibilityLabel={`下移${item.label}`}
						disabled={dragging || index === count - 1}
						onPress={() => onMove(index, index + 1)}
						style={[styles.moveButton, index === count - 1 && styles.disabled]}
					>
						<PlanIcon name="down" />
					</Pressable>
					<Pressable
						onPressIn={drag}
						disabled={dragging}
						accessibilityLabel={`拖动${item.label}排序`}
						style={styles.dragHandle}
					>
						<PlanIcon name="grip" />
					</Pressable>
				</View>
			)}
		</View>
	);
}

export function SortPopup({
	title,
	items,
	onClose,
	onConfirm,
}: SortPopupProps) {
	const [sortItems, setSortItems] = useState(() =>
		items.filter((item) => !item.locked),
	);
	const [dragging, setDragging] = useState(false);
	const completedItems = items.filter((item) => item.locked);

	// 上下箭头只改弹窗里的草稿，点击保存才提交给页面。
	function moveRow(from: number, to: number) {
		setSortItems((currentItems) => moveItem(currentItems, from, to));
	}

	function saveSort() {
		const ids = [...sortItems, ...completedItems].map((item) => item.id);
		onConfirm(ids);
	}

	return (
		<Popup
			title={title}
			onClose={onClose}
			onConfirm={saveSort}
			confirmText="保存"
			disabled={dragging}
			scroll={false}
		>
			<Text style={[styles.hint, styles.note]}>
				拖动右侧把手，或点击箭头调整顺序
			</Text>
			<DraggableFlatList
				data={sortItems}
				keyExtractor={(item) => item.id}
				style={styles.body}
				onDragBegin={() => setDragging(true)}
				onDragEnd={({ data }) => {
					setSortItems(data);
					setDragging(false);
				}}
				autoscrollSpeed={80}
				autoscrollThreshold={40}
				decelerationRate={0.9}
				bounces={false}
				overScrollMode="never"
				renderPlaceholder={() => <View style={styles.dropPlaceholder} />}
				renderItem={({ item, getIndex, drag, isActive }) => (
					<SortRow
						item={item}
						index={getIndex() ?? 0}
						count={sortItems.length}
						onMove={moveRow}
						drag={drag}
						isActive={isActive}
						dragging={dragging}
					/>
				)}
				ListFooterComponent={
					<View>
						{completedItems.map((item, index) => (
							<SortRow
								key={item.id}
								item={item}
								index={index}
								count={0}
								onMove={moveRow}
							/>
						))}
					</View>
				}
			/>
		</Popup>
	);
}
