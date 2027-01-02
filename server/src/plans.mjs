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

function validAmount(n) {
	return (
		typeof n === 'number' &&
		n > 0 &&
		n <= 999999999 &&
		Number(n.toFixed(2)) === n
	);
}
export function parseNewPlan(body) {
	const input = parseFields(body);
	if (!input || body.progress === undefined) return input;
	const { target, unit, current } = body.progress ?? {};
	if (
		!validAmount(target) ||
		typeof unit !== 'string' ||
		!unit.trim() ||
		unit.length > 10 ||
		current !== 0
	)
		return null;
	return { ...input, progress: { target, unit: unit.trim(), current: 0 } };
}
function parseFields(body) {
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
		target_year AS targetYear, completed, details, progress
	FROM plans`;

function toTask(row) {
	return {
		...row.details,
		...(row.progress &&
			(row.progress.paused
				? { progress: row.progress }
				: progressState(row.progress))),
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

function progressState(progress) {
	const completed = progress.current === progress.target;
	return {
		progress,
		completed,
		status: completed
			? 'completed'
			: progress.current
				? 'inProgress'
				: 'pending',
		startedOn: progress.startedOn,
		completedOn: completed ? progress.updatedOn : undefined,
	};
}
export function createPlans({ pool }) {
	return {
		async proof(userId, id) {
			const [[row]] = await pool.execute(
				'SELECT proof FROM plans WHERE user_id=? AND id=?',
				[userId, id],
			);
			return row?.proof;
		},
		async recordProgress(userId, id, current, revision, proof) {
			if (
				!validAmount(current) ||
				!Number.isSafeInteger(revision) ||
				revision < 0 ||
				!proof?.length
			)
				return null;
			const [[row]] = await pool.execute(
				'SELECT progress FROM plans WHERE user_id=? AND id=?',
				[userId, id],
			);
			const previous = row?.progress;
			if (
				!previous ||
				previous.paused ||
				current > previous.target ||
				(previous.revision ?? 0) !== revision
			)
				return null;
			const today = new Date(Date.now() + 8 * 3600000)
				.toISOString()
				.slice(0, 10);
			const progress = {
				...previous,
				current,
				revision: revision + 1,
				startedOn: previous.startedOn ?? today,
				updatedOn: today,
			};
			const state = progressState(progress);
			const [result] = await pool.execute(
				'UPDATE plans SET progress=?, completed=?, proof=? WHERE user_id=? AND id=? AND progress <=> CAST(? AS JSON)',
				[
					JSON.stringify(progress),
					state.completed,
					proof,
					userId,
					id,
					JSON.stringify(previous),
				],
			);
			return result.affectedRows ? state : null;
		},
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
			const [[row]] = await pool.execute(
				'SELECT progress FROM plans WHERE user_id=? AND id=?',
				[userId, id],
			);
			if (!row) return false;
			const old = row.progress;
			const draft = task.progress;
			let progress = old;
			if (draft) {
				if (
					(old?.revision ?? 0) !== (draft.revision ?? 0) ||
					draft.current !== (old?.current ?? 0)
				)
					return false;
				if (
					old?.current &&
					(draft.unit !== old.unit ||
						(draft.target !== old.target && draft.target <= old.current))
				)
					return false;
				progress = {
					...old,
					current: old?.current ?? 0,
					target: draft.target,
					unit: draft.unit,
					paused: !!draft.paused,
				};
			}
			const tracked = progress && !progress.paused;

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
				'UPDATE plans SET title=?,notes=?,start_date=?,end_date=?,target_year=?,completed=?,details=?,progress=? WHERE user_id=? AND id=? AND category=? AND progress <=> CAST(? AS JSON)',
				[
					title,
					notes,
					startDate,
					endDate,
					targetYear,
					tracked ? progress.current === progress.target : completed,
					JSON.stringify(details),
					progress ? JSON.stringify(progress) : null,
					userId,
					id,
					category,
					old ? JSON.stringify(old) : null,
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
						user_id, request_id, category, title, notes, start_date, end_date, target_year, progress
					) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
					[
						userId,
						requestId,
						input.category,
						input.title,
						input.notes,
						input.startDate,
						input.endDate,
						input.targetYear,
						JSON.stringify(input.progress) ?? null,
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
				(input.progress?.target !== row.progress?.target ||
					input.progress?.unit !== row.progress?.unit ||
					Object.keys(input).some(
						(field) => field !== 'progress' && input[field] !== row[field],
					))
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
	const input = parseFields(body);
	if (!input || typeof body.completed !== 'boolean') return null;
	const { status, completed, startedOn, completedOn, tags, progress } = body;
	if (
		progress !== undefined &&
		(!progress ||
			!validAmount(progress.target) ||
			typeof progress.unit !== 'string' ||
			!progress.unit.trim() ||
			progress.unit.length > 10 ||
			(progress.paused !== undefined && typeof progress.paused !== 'boolean'))
	)
		return null;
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
		progress,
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
