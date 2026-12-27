import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import process, { stdin, pid } from 'node:process';
import { pipeline } from 'node:stream/promises';

async function download() {
	let output = '';
	stdin.setEncoding('utf8');
	for await (const chunk of stdin) output += chunk;
	const [build] = JSON.parse(output || '[]');
	const url =
		build?.artifacts?.applicationArchiveUrl ?? build?.artifacts?.buildUrl;
	if (
		build?.status !== 'FINISHED' ||
		!url ||
		!/^[a-zA-Z0-9-]+$/.test(build.id)
	) {
		throw new Error('没有可下载的 APK，请检查上方 EAS 构建日志。');
	}
	const file = resolve('dist', '趣计划-' + build.id + '.apk');
	const temp = file + '.' + pid + '.part';
	console.log('构建完成，正在下载 APK…');
	try {
		await mkdir('dist', { recursive: true });
		const response = await fetch(url);
		if (
			!response.ok ||
			!response.body ||
			response.headers.get('content-type')?.includes('text/html')
		) {
			throw new Error('下载返回异常，HTTP ' + response.status);
		}
		await pipeline(response.body, createWriteStream(temp));
		await rename(temp, file);
		console.log('APK 已保存到 ' + file);
	} catch (error) {
		await rm(temp, { force: true });
		console.error(
			'构建已完成，可直接从 EAS 下载，无需重复构建。',
			build.artifacts.buildUrl ?? url,
		);
		throw error;
	}
}

download().catch((error) => {
	console.error(error.message);
	process.exitCode = 1;
});
