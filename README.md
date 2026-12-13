# 乐续 Playlist Bridge

一个以隐私和真实边界为先的跨平台歌单助手 MVP。当前版本是纯静态网页：在浏览器本地导入 CSV / JSON、按歌名与艺人名比对、导出差异清单。它**不会**连接音乐账号，也不会写回任何音乐平台。

## 已实现

- 响应式中文界面，适配桌面、iPhone Safari 与 Android Chrome。
- 本地示例数据、CSV / JSON 导入、曲目差异比对、CSV 导出。
- 可选的每分钟本地比对，只在网页打开期间运行，不是云端任务或平台同步。
- 本地浏览器保存操作数据；没有账号密码、OAuth 令牌或服务端。
- 平台接入状态与官方文档入口，明确区分已证实能力和待核实事项。

## 运行

无需构建工具或安装依赖。用本地静态服务器打开目录即可，例如：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000/playlist-bridge/`，或从仓库目录启动后访问 `http://localhost:8000/`。

清单格式：UTF-8 CSV，表头建议 `title,artist,album,url`；或包含 `tracks` 数组的 JSON。导入数据保存在当前浏览器的 `localStorage`，不会上传。清除浏览器网站数据也会清除这些内容。

## 部署

仓库通过 GitHub Actions 发布为 GitHub Pages。静态页面适合非商业演示，不承载 API 密钥或用户登录。GitHub Pages 不运行服务器端代码或定时任务。

## 下一阶段的真实平台连接

这需要官方 API 与授权，不能通过网页静态文件单独保证。Spotify 可以从浏览器 PKCE 方向评估；Apple Music 写入涉及 MusicKit 用户授权和开发者令牌安全签发。其他平台要先核实可申请的接口范围。不要把密钥、私钥、密码或长期令牌提交到此仓库。

更详尽的限制与官方来源见 [`PLATFORM_SUPPORT.md`](PLATFORM_SUPPORT.md)。

## 视觉依赖

Android 上作用于玻璃卡片的轻量样式，节选并适配自 [kevinbism/liquid-glass-effect](https://github.com/kevinbism/liquid-glass-effect)，MIT License，版权信息见 `vendor/LICENSE`。iOS 使用网页 CSS 的系统材质风格，不声称调用原生 UIKit Liquid Glass。其他设备使用 CSS `backdrop-filter` 与可读性优先的降级样式。
