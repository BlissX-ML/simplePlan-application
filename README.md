# 趣计划

## 一次生成服务器部署包和 APK

在项目根目录用 Git Bash 运行 `bash package-plan.sh --apk`。脚本先生成同一批次的 H5 和 API 压缩包，再提交 EAS 构建，等待并下载 APK。所有产物都在 `dist/`。此命令不会提交 Git 或部署服务器。

单独运行 `bash package-plan.sh` 只生成部署包。即使 APK 构建失败，已生成的部署包仍可使用。

## 生成 Android APK

在项目根目录运行 `npm run apk`。命令使用 EAS 云端的 `preview` 配置，等待构建结束后自动下载到 `dist/趣计划-<构建 ID>.apk`。下载失败时可使用终端提供的链接，不必重新构建。

首次使用需通过 `npx eas-cli@latest login` 登录有项目权限的 Expo 账号。如果项目尚未配置 Android 签名，请先运行一次 `npx eas-cli@latest build --platform android --profile preview` 交互式构建并完成签名设置。

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
