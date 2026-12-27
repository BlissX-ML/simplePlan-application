export const MAX_TAGS: number;
export const MAX_TAG_CHARS: number;
export function parseProfileTags(raw?: string): {
	tags: string[];
	length: number;
	error: string;
};
