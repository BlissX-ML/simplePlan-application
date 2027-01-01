import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createWriteStream } from 'node:fs';
import { open, mkdir, rename, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import process, { stdin, pid } from 'node:process';
import { pipeline } from 'node:stream/promises';

async function download() {
	let output = '';
	stdin.setEncoding('utf8');
	for await (const chunk of stdin) output += chunk;
	const [build] = JSON.parse(output.trim() || '[]');
	if (!build) throw new Error('EAS 没有返回构建记录，请查看上方日志。');
	if (build.status !== 'FINISHED') {
		const detail = [build.error?.errorCode, build.error?.message]
			.filter(Boolean)
			.join(' · ');
		throw new Error(
			`EAS 构建未完成（${build.status}）\n${detail || '请查看上方构建日志中的失败步骤。'}`,
		);
	}
	const url =
		build.artifacts?.applicationArchiveUrl ?? build.artifacts?.buildUrl;
	if (!url || !build.id || !/^[a-zA-Z0-9-]+$/.test(build.id)) {
		throw new Error('没有可下载的 APK，请检查上方 EAS 构建日志。');
	}
	const file = resolve('dist', '趣计划-' + build.id + '.apk');
	const temp = file + '.' + pid + '.part';
	console.log('构建完成，正在下载 APK…');
	try {
		await mkdir('dist', { recursive: true });
		if (process.env.HTTPS_PROXY || process.env.https_proxy) {
			// Node 22 fetch does not consistently honor proxy environment variables.
			await promisify(execFile)(
				process.platform === 'win32' ? 'curl.exe' : 'curl',
				[
					'--fail',
					'--silent',
					'--show-error',
					'--location',
					'--proto',
					'=https',
					'--retry',
					'3',
					'--connect-timeout',
					'20',
					'--output',
					temp,
					'--url',
					url,
				],
				{ windowsHide: true },
			);
		} else {
			const response = await fetch(url);
			if (
				!response.ok ||
				!response.body ||
				response.headers.get('content-type')?.includes('text/html')
			) {
				throw new Error('下载返回异常，HTTP ' + response.status);
			}
			await pipeline(response.body, createWriteStream(temp));
		}
		const handle = await open(temp, 'r');
		try {
			const header = Buffer.alloc(4);
			await handle.read(header, 0, 4, 0);
			if (header.toString('hex') !== '504b0304')
				throw new Error('下载内容不是 APK 文件。');
		} finally {
			await handle.close();
		}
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
