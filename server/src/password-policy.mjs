export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 20;
export const PASSWORD_RULE =
	'密码须为 8–20 个字符，并至少包含大写字母、小写字母、数字、特殊符号中的两类。';

const categories = [/[A-Z]/, /[a-z]/, /[0-9]/, /[\p{P}\p{S}]/u];

export function validNewPassword(value) {
	return (
		typeof value === 'string' &&
		value.length >= PASSWORD_MIN_LENGTH &&
		value.length <= PASSWORD_MAX_LENGTH &&
		categories.filter((category) => category.test(value)).length >= 2
	);
}
