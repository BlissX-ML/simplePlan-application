// Only the standalone H5 package needs SPA routing behind Nginx.
module.exports = ({ config }) =>
	process.env.PLAN_H5_BUILD === '1'
		? { ...config, web: { ...config.web, output: 'single' } }
		: config;
