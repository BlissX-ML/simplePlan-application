const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
	parseProfile,
	profileProvince,
	normalizeProfile,
	saveAccountProfile,
} = require('../src/utils/account.ts');

test('profile accepts an empty email and validates a mainland phone and email', () => {
	const profile = {
		nickname: '  计划用户  ',
		phone: ' 18100000000 ',
		email: ' ',
	};
	assert.deepEqual(normalizeProfile(profile), {
		nickname: '计划用户',
		phone: '18100000000',
		email: '',
	});
	assert.throws(
		() => normalizeProfile({ ...profile, phone: '28100000000' }),
		/手机号/,
	);
	assert.throws(
		() => normalizeProfile({ ...profile, phone: '+8618100000000' }),
		/手机号/,
	);
	assert.throws(() => normalizeProfile({ ...profile, email: 'name@' }), /邮箱/);
});

test('profile save sends the authenticated patch and uses the server response', async (context) => {
	const original = process.env.EXPO_PUBLIC_API_URL;
	process.env.EXPO_PUBLIC_API_URL = 'http://api.example.test/';
	context.after(() => {
		if (original === undefined) delete process.env.EXPO_PUBLIC_API_URL;
		else process.env.EXPO_PUBLIC_API_URL = original;
	});
	const request = context.mock.method(
		globalThis,
		'fetch',
		async () =>
			new Response(
				JSON.stringify({
					nickname: '计划用户',
					phone: '18100000000',
					email: null,
				}),
			),
	);
	const saved = await saveAccountProfile(
		{ nickname: '计划用户', phone: '18100000000', email: '' },
		'test-token',
	);
	assert.equal(saved.email, '');
	const [url, options] = request.mock.calls[0].arguments;
	assert.equal(url, 'http://api.example.test/v1/me');
	assert.equal(options.method, 'PATCH');
	assert.equal(options.headers.Authorization, 'Bearer test-token');
	assert.equal(JSON.parse(options.body).phone, '18100000000');
	await assert.rejects(() => saveAccountProfile(saved, null), /登录/);
	assert.equal(request.mock.callCount(), 1);
});

test('profile phone display never exposes the full phone', () => {
	const { maskPhone } = require('../src/utils/account.ts');
	assert.equal(maskPhone('18100001234'), '181****1234');
	assert.equal(maskPhone('12345'), '未绑定');
});

test('昵称按 Unicode 码点限制为十个字符', () => {
	const profile = {
		nickname: '想不出来名字的小刘✨',
		phone: '18100000000',
		email: '',
	};
	assert.equal(normalizeProfile(profile).nickname, profile.nickname);
	assert.throws(
		() => normalizeProfile({ ...profile, nickname: profile.nickname + '呀' }),
		/10/,
	);
});

test('省份显示不泄露城市，未设置时不虚构省份', () => {
	assert.equal(profileProvince('浙江 · 杭州'), '浙江');
	assert.equal(profileProvince('浙江省杭州市'), '浙江');
	assert.equal(profileProvince('内蒙古自治区呼和浩特市'), '内蒙古');
	assert.equal(profileProvince(), '');
	assert.equal(profileProvince('杭州市'), '');
});

test('忽略旧资料中手填的省份', () => {
	const profile = parseProfile({
		nickname: '用户',
		phone: '18100000000',
		email: '',
		region: '浙江 · 杭州',
	});
	assert.equal('region' in profile, false);
});
