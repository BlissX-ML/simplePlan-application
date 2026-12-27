import { Platform } from 'react-native';
import { parseProfile } from './account';
import { requestApi } from './api';

export type Session = {
	accessToken: string;
	profile: ReturnType<typeof parseProfile>;
};

async function authPost(
	path: string,
	fields: Record<string, string>,
	accessToken?: string,
) {
	const response = await requestApi(path, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			...(accessToken && { Authorization: `Bearer ${accessToken}` }),
		},
		body: JSON.stringify(fields),
	});
	const result = await response.json().catch(() => null);
	if (!response.ok) {
		if (accessToken && response.status === 401)
			throw new Error('登录已失效，请重新登录。');
		throw new Error(
			typeof result?.message === 'string'
				? result.message
				: '账户请求失败，请重试。',
		);
	}
	return result;
}

export async function changeAccountPassword(
	accessToken: string,
	oldPassword: string,
	newPassword: string,
) {
	await authPost(
		'/v1/auth/change-password',
		{ oldPassword, newPassword },
		accessToken,
	);
}

export async function registerAccount(phone: string, password: string) {
	await authPost('/v1/auth/register', { phone, password });
}

export async function loginWithPassword(
	phone: string,
	password: string,
): Promise<Session> {
	const result = await authPost('/v1/auth/login', {
		phone,
		password,
		...(Platform.OS === 'web' ? { client: 'web' } : {}),
	});
	if (typeof result?.accessToken !== 'string' || !result.accessToken) {
		throw new Error('登录服务返回的资料不完整。');
	}
	return {
		accessToken: result.accessToken,
		profile: parseProfile(result.profile),
	};
}

export async function restoreLogin(
	accessToken: string,
): Promise<Session | null> {
	const response = await requestApi('/v1/me', {
		headers: { Authorization: `Bearer ${accessToken}` },
	});
	if (response.status === 401) return null;
	if (!response.ok) throw new Error('无法恢复登录，请重试。');
	return { accessToken, profile: parseProfile(await response.json()) };
}
