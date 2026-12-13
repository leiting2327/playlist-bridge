# 平台能力与接入边界

更新：2026-12-13

## 这个版本能做什么

- 浏览器本地读入 CSV / JSON 歌单清单、按歌名与艺人名比对、导出差异 CSV。
- 每分钟自动检查仅是当前标签页内的本地比对；浏览器可能对后台标签页降频。它不会访问平台账号，也不保证在页面关闭后运行。
- 歌单元数据迁移不等于音乐文件迁移。歌曲音频、版权许可、会员权限和播放可用性仍由各平台独立控制，本项目不下载、搬运或解锁音频。
- 曲目映射采用标题与艺人名的规范化精确匹配，不会自动猜版本；翻唱、现场版、重制版、艺人别名会产生漏配或误配，导出后请核对。

## 平台核验

| 平台 | 官方公开能力 / 现有限制 | 本版本状态 |
|---|---|---|
| Apple Music | Apple Music API 可在适当授权下创建或修改资料库歌单。添加曲目接口需要 Music User Token；开发者令牌需要安全签发，不能把签名私钥放在静态网页或公开仓库。 | 有官方歌单接口；当前未授权、未连接 |
| Spotify | Web API 支持浏览器应用使用 Authorization Code + PKCE；可创建歌单并修改曲目。需要用户同意和开发者应用配置，并受配额、速率限制约束。 | 有官方接口；当前未授权、未连接 |
| 网易云音乐 | 有官方开发者平台和文档入口。但仅凭公开可读资料，无法确认普通第三方网页是否可获得任意个人歌单的读写权限；应以应用审核和实际授权范围为准。 | 待平台确认，不使用非官方逆向接口 |
| 酷狗音乐 | 有官方开放平台及合作/小程序/曲库相关资料；本次未确认面向普通静态网页的通用个人歌单写入权限。 | 待平台确认 |
| 酷狗概念版 | 未找到可核验的独立官方开发者歌单 API 或授权文档。酷狗主应用的能力不能自动等同于概念版。 | 暂无已核实接口 |
| QQ 音乐 | 有官方开发者平台、API / SDK 入口；具体个人歌单权限须按应用类型、审核和授权范围核实。 | 待平台确认 |
| YouTube Music | 没有把 YouTube Data API 等同为 YouTube Music 曲库 API。YouTube Data API 可操作 YouTube 视频播放列表，但这不保证匹配到同一音乐版本或播放权益。 | 可研究扩展，不承诺原生音乐歌单同步 |
| 波点音乐 | 未找到可核验的公开官方开发者歌单 API。网上的第三方解析接口不代表平台授权。 | 暂无已核实接口，不接第三方解析 |

“未找到/未核实”不是断言平台绝对没有内部接口，而是指本项目无法依据可核验的官方公开资料安全承诺对普通用户开放该能力。

## 一分钟同步的现实条件

GitHub Pages 是静态托管，不提供服务器端进程、秘密管理或定时任务。浏览器页面运行时的定时器会受标签页休眠、系统省电和网络状态影响；而真实平台 API 还受用户授权、令牌有效期和请求配额影响。所以本版的一分钟选项只检查本地已导入数据，不会做平台级实时同步。可靠的后台自动同步需要另有安全后端、合法授权、平台配额策略和可运维的定时任务。

## 隐私与安全

- 本网页不发起登录，不请求平台授权，不收集密码或令牌。
- 导入内容在当前浏览器处理，并保存在此设备的 `localStorage`。任何共用设备上的用户都应在离开前清除站点数据。
- GitHub Pages 只能托管前端文件；不得把平台私钥、客户端密钥、密码或访问令牌放进 HTML、JS、仓库历史或公开配置。
- 本页面不会向平台写入歌单，也不会下载音乐文件。

## 官方资料

1. [Apple Music API 总览](https://developer.apple.com/documentation/applemusicapi)
2. [Apple Music API：创建资料库歌单](https://developer.apple.com/documentation/applemusicapi/create-a-new-library-playlist)
3. [Apple Music API：向资料库歌单添加曲目（要求 Music User Token）](https://developer.apple.com/documentation/applemusicapi/add-tracks-to-a-library-playlist)
4. [Apple：MusicKit 用户认证](https://developer.apple.com/documentation/applemusicapi/user-authentication-for-musickit)
5. [Spotify：授权流程与浏览器 PKCE 选择](https://developer.spotify.com/documentation/web-api/concepts/authorization)
6. [Spotify：创建歌单与授权范围](https://developer.spotify.com/documentation/web-api/reference/create-playlist)
7. [Spotify：配额与速率限制](https://developer.spotify.com/documentation/web-api/concepts/rate-limits)
8. [网易云音乐官方开放平台文档中心](https://developer.music.163.com/st/developer/document)
9. [酷狗音乐官方开放平台文档](https://open.kugou.com/docs)
10. [QQ 音乐官方开发者平台](https://developer.y.qq.com/docs/openapi)
11. [YouTube Data API：向播放列表添加项目及 OAuth 范围](https://developers.google.com/youtube/v3/docs/playlistItems/insert)
12. [GitHub Pages：静态网站服务](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
13. [GitHub Pages 使用限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Liquid Glass 说明

Android 玻璃卡片样式节选并适配自 [`kevinbism/liquid-glass-effect`](https://github.com/kevinbism/liquid-glass-effect)，MIT License，版权文本随附于 `vendor/LICENSE`。项目原样式较宽泛，此仓库仅采用并限定其组件玻璃效果层，且为不支持 `backdrop-filter` 的浏览器提供不透明背景回退。iOS 的玻璃质感使用 Safari 的网页 CSS 渐进增强，属于网页视觉风格，不是原生 UIKit Liquid Glass。
