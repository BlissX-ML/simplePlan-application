# SimplePlan 账户服务

使用 Node.js 22 或更新版本。部署时让 MySQL 和 API 监听本机地址，由 HTTPS 反向代理公开 API。

1. 用有建表权限的账号执行迁移。新库按顺序执行。已经完成密码登录迁移的库只需新增 `004_plans.sql`。

   ```bash
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/001_accounts.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/003_password_login.sql
   mysql -h 127.0.0.1 -u your_admin -p plan_app_lmt < migrations/004_plans.sql
   ```

2. 复制 `.env.example` 为 `.env`，填入 MySQL 连接信息。API 数据库账号需要该库的 `SELECT`、`INSERT`、`UPDATE`、`DELETE` 权限。头像 OSS 可以单独配置，OSS 账号只需要项目 Bucket 下 `avatars/` 路径的上传、读取和删除权限。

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
