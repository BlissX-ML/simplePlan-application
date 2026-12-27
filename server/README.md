# SimplePlan 账户服务

使用 Node.js 22 或更新版本。部署时让 MySQL 和 API 监听本机地址，由 HTTPS 反向代理公开 API。

1. 用有建表权限的账号执行迁移。新库按顺序执行。已经完成密码登录迁移的库依次执行 004 和 005，已有 plans 表的库只执行一次 005。

   ```bash
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/001_accounts.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/003_password_login.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/004_plans.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/005_plan_sync.sql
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

头像支持 JPEG、PNG 和 WebP，最大 5 MB。数据库中的 `users.avatar_url` 是 OSS 对象地址，API 返回给 App 的 `avatarUri` 是临时签名地址。签名过期后可以通过 `GET /v1/me` 获取新的地址。

## 计划

`GET /v1/plans` 读取当前登录账号的计划，`POST /v1/plans` 保存新计划。两者使用 Bearer 会话，由后端从会话取得用户 ID。创建请求的 `requestId` 在同一个账号内唯一，重试相同请求会返回原计划。日期字段使用 `YYYY-MM-DD`，长期计划使用可选的 `targetYear`。

## 预发部署

以下为独立预发环境的约定，未指定实际服务器。使用 Node.js 22.18+、MySQL 8 和 Bash。不要在正式服务目录直接解压。用 Git Bash 在 my-app 目录执行，替换示例 SSH 地址。

```bash
bash package-server.sh
scp dist/rixu-api.tar.gz user@host:~/rixu-api.tar.gz
ssh user@host
```

服务器上先创建独立空库 plan_preview 和专用用户。迁移时需要该库的建表、外键和改表权限，运行时只需增删改查。首次部署执行以下命令。

```bash
umask 077
mkdir -p ~/simpleplan-preview
cd ~/simpleplan-preview
tar -xzf ~/rixu-api.tar.gz
cd server
cp -n .env.example .env
chmod 600 .env
vi .env
```

填写预发库连接参数、OSS_REGION、OSS_BUCKET、OSS_STS_ROLE_ARN、OSS_RAM_ACCESSKEY_ID、OSS_RAM_ACCESSKEY_SECRET。实际值只放服务器。确保角色对预发前缀有读写和删除权限。脚本要求以下三项，注意 Node 已导出的环境变量优先于 .env。

```dotenv
MYSQL_DATABASE=plan_preview
PORT=3101
OSS_AVATAR_PREFIX=plan-preview/avatars/
```

```bash
bash deploy-preview.sh install
bash deploy-preview.sh check
# 首次若显示 Pending migrations，check 返回 2。确认目标库并备份后再执行下一条。
bash deploy-preview.sh migrate
bash deploy-preview.sh check
bash deploy-preview.sh start
```

start 会在前台监听 127.0.0.1:3101。若用 PM2，改用 pm2 start ./deploy-preview.sh --interpreter bash --name simpleplan-preview -- start 。更新时先备份配置和数据库，停止预发进程，重新解压并安装，按检查结果迁移，再启动。迁移不自动回滚。仅在预发目录执行安装。

配置独立的 HTTPS 域名反代到 127.0.0.1:3101，保留 /v1 路径，头像请求体上限建议 8 MB。用 curl -i https://预发域名/v1/plans 验证未登录返回 401。check 检查表结构及 STS 签名，不上传文件。

客户端使用 eas.json 的 preview 构建配置。在已关联的 EAS 项目 preview 环境设置 EXPO_PUBLIC_API_URL 为预发 HTTPS 地址（不要加 /v1），再从 my-app 执行 eas build --platform android --profile preview。首次关联按 EAS 提示完成。不要将 OSS 或数据库凭据放进客户端。预发 APK 与正式包同包名，建议用独立模拟器。用测试账号验证改名和头像重启后仍可见、计划编辑和排序重启后保留、年度顺序稳定、标签及删除同步、临时断网重试。未同步修改只在内存中，重试成功前不要杀进程。
