# 网站开发与部署（下）：域名解析、HTTPS、日常更新与故障回滚

## 1. 学完能做什么

* **学习目标**：完成个人域名购买与 DNS 解析绑定、确认 HTTPS 小锁生效，并掌握网站上线后的**日常更新、部署失败排查与版本回滚**方法。
* **真实案例**：以阿里云购买的域名 `xpstudioai.bond` 绑定 Cloudflare Pages 为例。

## 2. 通俗解释：为什么不能直接用 Cloudflare 送的 `.pages.dev` 网址？

Cloudflare Pages 部署完会送一个类似 `xxx.pages.dev` 的免费二级域名，但在国内大部分网络环境下这个默认后缀很难直接打开。**绑定你自己的独立域名**，不仅好记、显得专业，而且能让国内大众更顺畅地访问。

## 3. 实际操作：买域名、配 DNS、测 HTTPS

### 第 1 步：购买域名与实名认证
* 在阿里云（或腾讯云、Cloudflare Registrar）选购域名（如 `.bond` / `.cn` / `.com`）。
* **注意**：买便宜后缀（如 `.bond`）时，下单前留意一下**第二年续费价格**；国内注册商购买的域名需完成**实名认证**，否则解析可能无法生效。

### 第 2 步：域名解析与自定义域名绑定（二选一）
1. **方式 A（推荐：用二级域名，如 `ai.你的域名.com` 或 `www.你的域名.com`）**：
   * 在 Cloudflare Pages 项目 → **Custom domains** → **Set up a custom domain** 输入你的二级域名。
   * 打开阿里云「云解析 DNS」→ 添加一条 **`CNAME`** 记录，主机记录填 `ai`（或 `www`），记录值填 Cloudflare 给你的 `项目名.pages.dev`。
2. **方式 B（用裸主域名，如 `xpstudioai.bond`）**：
   * 在 Cloudflare 首页点 **Add a site** 添加主域名（选 Free 免费计划），拿到 Cloudflare 分配的两个 NS 服务器地址。
   * 去阿里云域名管理 → **修改 DNS 服务器**，换成那两个地址；生效后去 Pages → **Custom domains** 添加主域名与 `www`，Cloudflare 会自动配好解析。

### 第 3 步：HTTPS 证书与访问测试
* 解析生效后，Cloudflare Pages 会在几分钟到几小时内**自动签发免费 SSL/TLS 证书**，Custom domains 状态变为绿色 **Active**。
* 用 **手机流量（关闭 Wi-Fi）** 与电脑分别打开 `https://你的域名`，确认地址栏显示安全小锁且无报错。

---

## 4. 日常更新、部署失败与版本恢复

### 1. 日常怎么更新网站内容？
在本地改好 Markdown 文章并跑过 `npm run docs:build` 后，只需执行：

```bash
git add .
git commit -m "docs: 更新教程内容"
git push
```

### 2. 部署失败怎么处理？
* 打开 Cloudflare Pages → **Deployments** → 点开红色 **Failed** 的那次构建，查看 **Build log** 最后 20 行报错。
* 绝大多数失败是因为 Markdown 里写了未闭合的 HTML/Vue 标签或引号错误，把报错日志复制给 AI 修复，本地重新 `npm run docs:build` 通过后再推。

### 3. 线上版本异常，怎么一秒恢复到正常版本？
* **最快救火（Cloudflare 后台秒回滚）**：打开 Cloudflare Pages → **Deployments**，找到上一次绿色的 **Success** 部署，点右侧 `···` → **Rollback to this deployment**，几秒钟线上就恢复正常！
* **本地代码同步回滚**：先用 `git log --oneline` 查出上一次正常提交的编号（如 `82fbcc9`），用 `git revert <新提交编号>` 安全撤回错误修改并推送。

## 5. 可复制提示词（修改域名或配置 Sitemap）

```text
我已经绑定了正式自定义域名 https://【你的域名】。
请帮我检查 VitePress 项目的 config.mts：
1. sitemap.hostname 是否已经更新为这个正式域名？
2. 页面里的绝对链接和站内跳转有没有写死旧的测试域名？
```

## 6. 常见错误与解决方法

1. **错误：绑定完域名打开提示“重定向次数过多（ERR_TOO_MANY_REDIRECTS）”** → 进入 Cloudflare 站点面板 → **SSL/TLS → Overview**，把加密模式从 Flexible 改为 **Full (strict)** 即可。
2. **错误：提示“连接不是私密连接”** → SSL 证书还在签发中，等待 10～30 分钟刷新，或检查域名实名与 DNS 是否已生效。

## 7. 下一步学习

* 上一篇：[网站开发与部署（中）：GitHub 托管与 Cloudflare Pages 部署](/kb/deploy-github-cloudflare)
* 进入第五部分：[典型项目实战与常见问题排查](/kb/coding-projects-faq)

## 8. 参考来源

* Cloudflare Pages Custom Domains 官方文档｜https://developers.cloudflare.com/pages/configuration/custom-domains/ ｜核验日期：2026-12-25
* Cloudflare Pages Rollbacks 官方文档｜https://developers.cloudflare.com/pages/configuration/rollbacks/ ｜核验日期：2026-12-25
