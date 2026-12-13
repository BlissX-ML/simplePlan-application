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
		target_year AS targetYear, completed
	FROM plans`;

function toTask(row) {
	return {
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
