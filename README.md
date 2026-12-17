# 280website · 280 班班级网站

一个为 280 班打造的班级网站：看历史书、发公告、写小说、投稿章节、班级讨论、日常分享，还有各种小彩蛋。

- 线上地址：<https://280website-three.vercel.app>
- 技术栈：纯静态前端（HTML + CSS + 原生 JS）+ Supabase（数据库 / REST 接口）
- 部署：Vercel 自动部署 + GitHub Pages（`.github/workflows/static.yml`）

## 功能一览

| 板块 / 页面 | 说明 |
| --- | --- |
| 📖 历史书「历史回忆册」 | 按分册 → 章节阅读，章节含课前导言、正文、课后习题、知识扩展，支持章节评论 |
| 📋 公告栏 | 管理员发布的全班公告 |
| 📖 小说天地 | 用户发布小说（封面、简介、正文），支持点赞、按热度排序、搜索、删除自己的作品 |
| ✍️ 创作投稿 | 用户提交新章节，管理员审核通过后自动转入历史书对应分册 |
| 💬 班级讨论 | 类似贴吧的讨论区，带头像与发帖时间 |
| 📸 日常分享 | 图文帖子，支持点赞、热度排序、搜索 |
| 🔢 激活数字 | 输入数字触发预设指令（后台管理入口需额外密码） |

其他页面：

- `login.html` / `register.html`：账号登录与注册
- `profile.html`：个人主页（`profile.html?uid=用户ID` 可查看他人）
- `userlist.html`：全部注册用户
- `admin.html`：后台管理中心（需管理密码），包含章节管理、分册管理、公告管理、投稿审核、在线用户、小说管理、讨论管理、日常分享管理、激活数字管理、开屏设置

## 目录结构

```
index.html            主站（单页聚合各板块）
admin.html            后台管理中心
login.html            登录
register.html         注册
profile.html          个人主页
userlist.html         用户列表
auth.js               密码哈希与校验工具（SHA-256 + 随机盐）
supabase.js           Supabase 请求封装与数据层
site-nav.js / .css    全站统一底部玻璃拟态导航（注入、在线人数、用户栏）
data.js               旧版本地数据层（已逐步迁移到 Supabase）
style.css             基础样式
rainyday.min.js       首屏雨滴特效
.github/workflows/    GitHub Pages 自动部署、Supabase 保活
```

## 数据表（Supabase）

`users`、`novels`、`chapters`、`book_volume`、`notices`、`submissions`、`discussions`、`posts`、`activate_codes`、`online_users` 等。

## 本地预览

直接双击 `index.html` 即可查看页面（部分浏览器在 `file://` 下不支持 Web Crypto，登录/注册的密码加密需通过 http(s) 访问，例如 `python -m http.server`）。

## 开发与修改约定

- 纯静态页面直接改写对应 HTML / JS 文件即可，无需构建。
- 修改 `main` 分支后，Vercel 自动部署线上站点；GitHub Pages 也会自动发布。
- 用户密码以 `sha256$<盐>$<哈希>` 形式存储，请勿在代码中恢复明文存储；新页面若涉及密码，请复用 `auth.js` 的 `hashPassword` / `verifyPassword`。

## 安全说明

详见 [SECURITY.md](./SECURITY.md)。**后台管理密码目前写在前端代码里，仓库为公开仓库，任何人都能看到**，请务必按 `SECURITY.md` 的步骤处理。

## 维护者

由站长本人维护。