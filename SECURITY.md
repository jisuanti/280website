# 安全说明（请站长阅读）

当前项目是纯前端 + Supabase 匿名 key（anon key）的架构。anon key 本身就是公开的（会出现在网页源码中，这是 Supabase 的设计），**真正决定数据安全的是 Supabase 的表权限（RLS）**。以下按优先级列出待处理项。

## 1. 后台密码写在前端（高优先级）

`admin.html` 里的 `ADMIN_PASSWORD`、`EXTRA_PASSWORD` 是明文常量。本仓库是**公开仓库**，任何访客都能看到。

- 临时缓解：把仓库改为 Private（Vercel 仍可部署；GitHub Pages 需 Pro 套餐才能部署私有仓库），或把前端里的密码改掉。
- 根治方案：把管理操作改为 Supabase 侧的鉴权函数（`SECURITY DEFINER` RPC 或 Edge Function），密码/密钥只放在服务端环境变量里，前端不再做密码比对。

## 2. 用户表可被匿名读取 / 修改（高优先级）

旧版登录是把整张 `users` 表拉下来在前端比对密码，说明 `users` 表的匿名叫 key 可以读到所有行。请到 Supabase 控制台 → Table Editor / Authentication → Policies，为每张表开启 **RLS（Row Level Security）**，并按需配置策略，例如：

- `users`：禁止匿名 SELECT 整表；登录改由数据库函数校验；只允许匿名 POST 注册（且不能自行指定权限字段）
- 其他表按“谁能读、谁能写”逐表配置

> 本次已将**新注册用户**的密码改为 `SHA-256 + 随机盐` 存储，旧用户登录成功后会自动升级，前端不再接触明文密码；但如果 `users` 表仍允许匿名整表 SELECT，密码哈希仍可被拉取（哈希不可逆，但弱密码可被离线爆破），所以务必开启 RLS。

## 3. 密码存储（本次已完成）

- `register.html`：注册时使用 `auth.js` 的 `hashPassword()` 生成 `sha256$<盐>$<哈希>` 后入库。
- `login.html`：使用 `verifyPassword()` 校验，兼容旧明文；旧用户登录成功后自动升级为哈希。
- 建议后续改用 Supabase Auth 或服务端校验，彻底避免前端比对。

## 4. 其他建议

- 给 GitHub 账号开启 2FA，定期检查个人设置的 Tokens、SSH keys、OAuth Apps。
- Supabase 的 `service_role` key 绝对不能提交到仓库或写进前端。