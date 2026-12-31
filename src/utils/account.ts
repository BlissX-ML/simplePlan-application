export type Profile = {
	nickname: string;
	phone: string;
	email: string;
	avatarUri?: string;
	bio?: string;
	gender?: string;
	birthday?: string;
	tags?: string;
};

const provinces =
	'安徽 北京 重庆 福建 甘肃 广东 广西 贵州 海南 河北 黑龙江 河南 湖北 湖南 江苏 江西 吉林 辽宁 内蒙古 宁夏 青海 山东 上海 山西 陕西 四川 天津 西藏 新疆 云南 浙江 香港 澳门 台湾'.split(
		' ',
	);

export function profileProvince(region?: string) {
	return provinces.find((name) => region?.trim().startsWith(name)) ?? '';
}

type AvatarUpload = {
	uri: string;
	name: string;
	type: string;
	file?: File;
};

export async function logoutAccount(accessToken: string) {
	const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
	if (!apiUrl) throw new Error('账户服务地址尚未配置。');
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 12000);
	try {
		const response = await fetch(`${apiUrl}/v1/logout`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${accessToken}` },
			signal: controller.signal,
		});
		if (!response.ok && response.status !== 401)
			throw new Error('Logout failed');
	} catch {
		throw new Error('暂时无法退出登录，请稍后重试。');
	} finally {
		clearTimeout(timeout);
	}
}

export function maskPhone(phone: string) {
	return /^1\d{10}$/.test(phone)
		? phone.slice(0, 3) + '****' + phone.slice(-4)
		: '未绑定';
}

export function normalizeProfile(profile: Profile): Profile {
	const nickname = profile.nickname.trim();
	const phone = profile.phone.trim();
	const email = profile.email.trim();
	if (Array.from(nickname).length > 10) throw new Error('名字最多 10 个字符。');
	if (!nickname) throw new Error('请输入昵称。');
	if (!/^1\d{10}$/.test(phone))
		throw new Error('手机号须为 1 开头的 11 位中国大陆号码。');
	if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		throw new Error('请输入有效的邮箱。');
	}
	return { ...profile, nickname, phone, email };
}

export async function saveAccountProfile(
	profile: Profile,
	accessToken: string | null,
	avatar?: AvatarUpload,
): Promise<Profile> {
	const { nickname, phone, email } = normalizeProfile(profile);
	const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
	if (!apiUrl) throw new Error('账户服务地址尚未配置。');
	if (!accessToken) throw new Error('保存账户前请先完成手机号登录。');

	const fields: Record<string, string> = { nickname, phone, email };
	for (const key of ['bio', 'gender', 'birthday', 'tags'] as const) {
		const value = profile[key];
		if (value !== undefined) fields[key] = value.trim();
	}
	const headers: Record<string, string> = {
		Authorization: `Bearer ${accessToken}`,
	};
	let body: string | FormData;
	if (avatar) {
		body = new FormData();
		for (const [key, value] of Object.entries(fields)) body.append(key, value);
		// Android/iOS 的 FormData 接受本地文件描述，浏览器使用 File。
		body.append('avatar', avatar.file ?? (avatar as unknown as Blob));
	} else {
		headers['Content-Type'] = 'application/json';
		body = JSON.stringify(fields);
	}

	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 12000);
	const response = await fetch(`${apiUrl}/v1/me`, {
		method: 'PATCH',
		headers,
		body,
		signal: controller.signal,
	})
		.catch(() => {
			throw new Error('暂时无法连接账户服务，请稍后重试。');
		})
		.finally(() => clearTimeout(timeout));
	if (response.status === 401) throw new Error('登录已失效，请重新登录。');
	if (response.status === 403 || response.status === 409) {
		throw new Error('暂不支持修改登录手机号。');
	}
	if (response.status === 413) throw new Error('头像不能超过 5 MB。');
	if (response.status === 415)
		throw new Error('头像请使用 JPEG、PNG 或 WebP 图片。');
	if (!response.ok) {
		if (response.headers.get('content-type')?.includes('text/html'))
			throw new Error(
				'网关返回 ' +
					response.status +
					(avatar ? '，请尝试不带头像保存。' : '，请检查服务器日志。'),
			);
		const result = await response.json().catch(() => null);
		throw new Error(
			typeof result?.message === 'string'
				? result.message
				: '资料保存失败，请稍后重试。',
		);
	}

	return parseProfile(await response.json().catch(() => null));
}

export function parseProfile(saved: unknown): Profile {
	if (
		!saved ||
		typeof saved !== 'object' ||
		!('nickname' in saved) ||
		typeof saved.nickname !== 'string' ||
		!('phone' in saved) ||
		typeof saved.phone !== 'string' ||
		!('email' in saved) ||
		(saved.email !== null && typeof saved.email !== 'string')
	) {
		throw new Error('账户服务返回的资料格式有误。');
	}
	return normalizeProfile({
		nickname: saved.nickname,
		bio: 'bio' in saved && typeof saved.bio === 'string' ? saved.bio : '',
		tags: 'tags' in saved && typeof saved.tags === 'string' ? saved.tags : '',
		gender:
			'gender' in saved && typeof saved.gender === 'string' ? saved.gender : '',
		birthday:
			'birthday' in saved && typeof saved.birthday === 'string'
				? saved.birthday
				: '',
		phone: saved.phone,
		email: saved.email ?? '',
		avatarUri:
			'avatarUri' in saved &&
			typeof saved.avatarUri === 'string' &&
			/^\/v1\/me\/avatar\?v=[a-f0-9]{24}$/.test(saved.avatarUri)
				? saved.avatarUri
				: undefined,
	});
}
