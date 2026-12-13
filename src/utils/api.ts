export async function requestApi(
	path: string,
	options: RequestInit | undefined,
	service = '账户',
) {
	const origin = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
	if (!origin) throw new Error(`${service}服务地址尚未配置。`);
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), 12000);
	try {
		return await fetch(`${origin}${path}`, {
			...options,
			signal: controller.signal,
		});
	} catch {
		throw new Error(`暂时无法连接${service}服务，请重试。`);
	} finally {
		clearTimeout(timeout);
	}
}
