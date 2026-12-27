const categories = new Set(['daily', 'monthly', 'yearly', 'life']);
const periods = { monthly: 'month', yearly: 'year' };

function parseDate(value) {
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
		return null;
	const date = new Date(value + 'T00:00:00Z');
	const year = date.getUTCFullYear();
	return year >= 1900 &&
		year <= 2100 &&
		date.toISOString().slice(0, 10) === value
		? date
		: null;
}

export function parseNewPlan(body) {
	const { category, startDate, endDate, targetYear = null } = body ?? {};
	const title = typeof body?.title === 'string' ? body.title.trim() : '';
	const notes = typeof body?.notes === 'string' ? body.notes.trim() : '';
	if (
		!categories.has(category) ||
		!title ||
		title.length > 200 ||
		notes.length > 1000
	)
		return null;

	if (category === 'life') {
		if (
			targetYear !== null &&
			(!Number.isInteger(targetYear) || targetYear < 1900 || targetYear > 2100)
		)
			return null;
		return {
			category,
			title,
			notes,
			startDate: null,
			endDate: null,
			targetYear,
		};
	}

	const start = parseDate(startDate);
	const end = parseDate(endDate);
	if (!start || !end) return null;

	const year = start.getUTCFullYear();
	const month = start.getUTCMonth();
	if (category === 'daily' && startDate !== endDate) return null;
	if (
		category === 'monthly' &&
		(start.getUTCDate() !== 1 || end.getTime() !== Date.UTC(year, month + 1, 0))
	)
		return null;
	if (
		category === 'yearly' &&
		(start.getTime() !== Date.UTC(year, 0, 1) ||
			end.getTime() !== Date.UTC(year, 11, 31))
	)
		return null;

	return { category, title, notes, startDate, endDate, targetYear: null };
}

const selectPlan = `
	SELECT id, category, title, notes,
		DATE_FORMAT(start_date, '%Y-%m-%d') AS startDate,
		DATE_FORMAT(end_date, '%Y-%m-%d') AS endDate,
		target_year AS targetYear, completed, details
	FROM plans`;

function toTask(row) {
	return {
		...row.details,
		id: row.id,
		category: row.category,
		customCategoryName: '',
		title: row.title,
		notes: row.notes,
		startDate: row.startDate,
		endDate: row.endDate,
		targetYear: row.targetYear ?? undefined,
		period: periods[row.category],
		completed: Boolean(row.completed),
	};
}

export function createPlans({ pool }) {
	return {
		async preferences(userId) {
			const [[row]] = await pool.execute(
				'SELECT preferences FROM plan_preferences WHERE user_id=?',
				[userId],
			);
			return row?.preferences ?? {};
		},
		async configure(userId, patch) {
			const json = JSON.stringify(patch);
			await pool.execute(
				'INSERT INTO plan_preferences(user_id,preferences) VALUES (?,?) ON DUPLICATE KEY UPDATE preferences=JSON_MERGE_PATCH(preferences,?)',
				[userId, json, json],
			);
		},
		async update(userId, id, task) {
			const {
				title,
				notes,
				startDate,
				endDate,
				targetYear,
				category,
				completed,
				details,
			} = task;
			const [result] = await pool.execute(
				'UPDATE plans SET title=?,notes=?,start_date=?,end_date=?,target_year=?,completed=?,details=? WHERE user_id=? AND id=? AND category=?',
				[
					title,
					notes,
					startDate,
					endDate,
					targetYear,
					completed,
					JSON.stringify(details),
					userId,
					id,
					category,
				],
			);
			return result.affectedRows > 0;
		},
		async remove(userId, id) {
			await pool.execute('DELETE FROM plans WHERE user_id=? AND id=?', [
				userId,
				id,
			]);
		},
		async list(userId) {
			const [rows] = await pool.execute(
				`${selectPlan} WHERE user_id = ? ORDER BY id`,
				[userId],
			);
			return rows.map(toTask);
		},
		async create(userId, requestId, input) {
			let created = true;
			try {
				await pool.execute(
					`INSERT INTO plans (
						user_id, request_id, category, title, notes, start_date, end_date, target_year
					) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
					[
						userId,
						requestId,
						input.category,
						input.title,
						input.notes,
						input.startDate,
						input.endDate,
						input.targetYear,
					],
				);
			} catch (error) {
				if (error.code !== 'ER_DUP_ENTRY') throw error;
				created = false;
			}

			const [[row]] = await pool.execute(
				`${selectPlan} WHERE user_id = ? AND request_id = ?`,
				[userId, requestId],
			);
			if (!row) throw new Error('Saved plan could not be read');
			if (
				!created &&
				Object.keys(input).some((field) => input[field] !== row[field])
			)
				return null;
			return { plan: toTask(row), created };
		},
	};
}

const statuses = new Set(['pending', 'completed', 'inProgress']);
const optionalDate = (value) => value === undefined || !!parseDate(value);
function validTag(tag) {
	return (
		typeof tag?.label === 'string' &&
		tag.label.trim() &&
		tag.label.length <= 30 &&
		typeof tag.details === 'string' &&
		tag.details.length <= 1000 &&
		(tag.status === undefined || statuses.has(tag.status)) &&
		[tag.plannedStart, tag.startedOn, tag.targetDate].every(optionalDate)
	);
}
export function parseUpdate(body) {
	const input = parseNewPlan(body);
	if (!input || typeof body.completed !== 'boolean') return null;
	const { status, completed, startedOn, completedOn, tags } = body;
	if (
		status !== undefined &&
		(!statuses.has(status) || completed !== (status === 'completed'))
	)
		return null;
	if (
		!optionalDate(startedOn) ||
		!optionalDate(completedOn) ||
		(completed && completedOn < startedOn)
	)
		return null;
	if (
		tags !== undefined &&
		(input.category !== 'life' ||
			!Array.isArray(tags) ||
			tags.length > 50 ||
			!tags.every(validTag))
	)
		return null;
	return {
		...input,
		completed,
		details: {
			status,
			startedOn,
			completedOn,
			tags: tags?.map(
				({ label, details, status, plannedStart, startedOn, targetDate }) => ({
					label,
					details,
					status,
					plannedStart,
					startedOn,
					targetDate,
				}),
			),
		},
	};
}
const allCategories = new Set([...categories, 'weekly', 'quarterly', 'custom']);
export function validPreferences(value) {
	if (
		!value ||
		typeof value !== 'object' ||
		Array.isArray(value) ||
		!Object.keys(value).length
	)
		return false;
	return Object.entries(value).every(([key, items]) => {
		if (key === 'categories')
			return (
				Array.isArray(items) &&
				items.length === allCategories.size &&
				new Set(items).size === items.length &&
				items.every((item) => allCategories.has(item))
			);
		if (!items || typeof items !== 'object' || Array.isArray(items))
			return false;
		return (
			['names', 'order'].includes(key) &&
			Object.entries(items).every(
				([category, item]) =>
					categories.has(category) &&
					(key === 'names'
						? typeof item === 'string' && item.trim() && item.length <= 200
						: Array.isArray(item) &&
							new Set(item).size === item.length &&
							item.every((id) => Number.isSafeInteger(id) && id > 0)),
			)
		);
	});
}
