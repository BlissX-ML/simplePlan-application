# SimplePlan 账户服务

后端兼容 Node.js 20.12+（20.x）或 22+。部署时让 MySQL 和 API 监听本机地址，由 HTTPS 反向代理公开 API。

1. 用有建表权限的账号执行迁移。新库按顺序执行。已经完成密码登录迁移的库依次执行 004 和 005，已有 plans 表的库只执行一次 005。

   ```bash
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/001_accounts.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/003_password_login.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/004_plans.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/005_plan_sync.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/008_plan_progress.sql
   ```

2. 复制 `.env.example` 为 `.env`，填入 MySQL 连接信息。API 数据库账号需要该库的 `SELECT`、`INSERT`、`UPDATE`、`DELETE` 权限。头像 OSS 可以单独配置，OSS 账号只需要项目 Bucket 下 `plan/avatars/` 路径的上传、读取和删除权限。

   服务端优先读取环境变量和 .env。若 OSS_BUCKET 为空，单独从 server/.env.local 读取 OSS 配置，不覆盖数据库。复用 STS 时配置 OSS_REGION、OSS_BUCKET、OSS_STS_ROLE_ARN、OSS_RAM_ACCESSKEY_ID、OSS_RAM_ACCESSKEY_SECRET。临时凭据有效期一小时，剩余五分钟内再次访问时续期。打包不含真实配置。先部署迁移和 API，再更新客户端。

3. 在 `server/` 安装依赖并启动。

   ```bash
   npm ci
   npm start
   ```

4. 将 Expo 项目的 `EXPO_PUBLIC_API_URL` 指向 HTTPS 反代地址，重启 Expo 或重新打包。

## 密码登录

新用户在 App 的登录页选择「注册账户」，用手机号和自己设置的密码创建账户。当前注册会校验号码格式，手机号归属验证需要短信服务。密码须为 8–20 个字符，并至少包含大写字母、小写字母、数字、特殊符号中的两类。注册完成后返回登录页。

找回密码入口已预留，短信找回暂未开通。如果之前已经创建了账户，但还没有密码，服务器管理员可以手动生成一个临时密码。已有账号执行此命令会重置密码并撤销旧会话。普通注册无需运行此命令。

```bash
npm run account:set-password -- 你的11位手机号
```

管理员生成的密码只在执行命令的终端显示。手机登录后可在「我的 → 账户 → 修改密码」修改。密码以带盐 scrypt 哈希存于 MySQL。

`POST /v1/auth/register` 注册，`POST /v1/auth/login` 登录，`POST /v1/auth/change-password` 修改密码并保留当前会话。新密码会话不设固定过期时间。主动退出、同账号在另一设备登录或管理员重置密码时，旧令牌会失效。

已经执行过 `002_login_codes.sql` 的数据库可以保留其表，密码登录服务不会查询它。

`GET /v1/me`、`PATCH /v1/me` 和 `POST /v1/logout` 使用 Bearer 会话。

头像支持 JPEG、PNG 和 WebP，最大 5 MB。数据库中的 `users.avatar_url` 是 OSS 对象地址，API 只返回带版本号的站内头像路径。GET /v1/me/avatar 使用 Bearer 会话鉴权，仅返回当前用户的图片。

## 计划

`GET /v1/plans` 读取当前登录账号的计划，`POST /v1/plans` 保存新计划。两者使用 Bearer 会话，由后端从会话取得用户 ID。创建请求的 `requestId` 在同一个账号内唯一，重试相同请求会返回原计划。日期字段使用 `YYYY-MM-DD`，长期计划使用可选的 `targetYear`。

## H5 预发部署

日常更新只需运行两个脚本，中间用 Xftp 手动传包。

1. 本地 Git Bash 在项目根目录运行 `bash package-plan.sh`。
2. 将 `dist/plan-h5-preview.tar.gz` 和 `dist/rixu-api.tar.gz` 一起上传到服务器的 `/root/plan-rn-app/`，覆盖旧包。两个包必须来自同一次构建。
3. Xshell 执行 `bash /root/plan-rn-app/deploy-plan.sh`。脚本从自身目录读取压缩包，安装依赖、执行预发迁移、检查 STS、启动或重启 simpleplan-preview、配置或重载 Nginx，并校验首页及 API。查看状态用 `bash /root/plan-rn-app/deploy-plan.sh status`。

### 仅首次

- 需要 Linux、Node.js 20.12+（20.x）或 22+、npm、MySQL 8、PM2、Nginx、Bash、flock、curl、ss 和 openssl。使用 root 运行，压缩包只使用自己构建的版本。
- 在服务器创建 `mkdir -p /root/plan-rn-app`。把项目根目录的 `deploy-plan.sh` 与两个压缩包放进去。运行 `bash /root/plan-rn-app/deploy-plan.sh check`。
- 新环境执行 `bash /root/plan-rn-app/deploy-plan.sh init`。将 .env.oss.local 与脚本放在同一目录，也可在 init 后指定文件路径。脚本只取 OSS 的五项配置，按提示确认新建 plan_preview 数据库和同名用户并输入 MySQL root 密码。首次初始化会继续完成部署。已有 /root/plan-rn-app/runtime/server/.env 的预发实例直接运行日常更新命令。
- 配置保存在 /root/plan-rn-app/runtime/.env，不随代码替换。后端监听 127.0.0.1:3101，前端在 /var/www/simpleplan-preview，头像使用 plan-preview/avatars/。如检测到其他站点已配置此域名，先核对已有 Nginx 配置。域名需要解析到本机，80 端口需要对外开放。
- 默认访问 http://plan.luxmist.cn ，仅使用测试账号。打包前可用 PLAN_API_URL 指定 API 地址。切换版本后若健康检查失败，脚本尝试恢复应用文件，数据库迁移不会回滚，请提前备份。脚本不更改系统开机启动配置。
