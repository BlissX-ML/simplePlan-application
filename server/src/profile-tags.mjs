export const MAX_TAGS = 5;
export const MAX_TAG_CHARS = 30;

export function parseProfileTags(raw = '') {
	const tags = Array.from(new Set(raw.split(/[\s,，、#·•]+/u).filter(Boolean)));
	const length = Array.from(tags.join('')).length;
	const error =
		tags.length > MAX_TAGS
			? '最多添加 5 个标签'
			: length > MAX_TAG_CHARS
				? '标签合计不能超过 30 个字'
				: '';
	return { tags, length, error };
}
