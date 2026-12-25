# 网站部署总览与常见故障排查

**一句话解释：把本地做好的网站发布到互联网，核心只涉及“本地预览 → 本地构建 → 推送 GitHub → Cloudflare Pages 自动构建 → 域名与 HTTPS”这几个环节。**

---

## 一、先分清 5 个最容易混淆的概念

| 阶段 / 概念 | 作用与特点 | 常见误区提醒 |
| :--- | :--- | :--- |
| **1. 本地运行（`docs:dev`）** | 在你自己的电脑上实时预览效果 | 只有你自己能打开，关掉终端就停了 |
| **2. 本地构建（`docs:build`）** | 把 Markdown 和 Vue 编译成纯静态 HTML/JS/CSS | 上线前必须先跑通这一步确认无语法错误 |
| **3. GitHub 仓库** | 保存源代码和历史版本的地方 | 注意通过 `.gitignore` 排除 `node_modules` 和 `.env` |
| **4. Cloudflare Pages** | 连接 GitHub 后自动构建并托管静态文件 | 免费计划有对应的构建次数与流量额度限制，以官网为准 |
| **5. 默认域名 vs 自定义域名** | 部署后自带 `*.pages.dev`，也可绑定个人域名 | 部分国内网络环境下 `.pages.dev` 访问不稳定，建议绑定自有域名并按要求做好实名与解析 |

---

## 二、详细操作步骤（分篇直达，不重复堆砌）

* **第 1 步（定位、AI 生成与本地预览）**：[定位、AI 生成与本地预览](/kb/deploy-build-local)
* **第 2 步（GitHub 托管与 Cloudflare Pages 配置）**：[GitHub 托管与 Cloudflare Pages 部署](/kb/deploy-github-cloudflare)
* **第 3 步（域名解析、DNS、HTTPS、更新与回滚）**：[域名解析、HTTPS、日常更新与故障回滚](/kb/deploy-domain-ops)

---

## 三、部署上线 8 大高频问题排查

| 遇到的问题 | 常见原因 | 排查与解决方法 |
| :--- | :--- | :--- |
| **1. 本地能打开，线上打不开** | 本地跑的是 `localhost`，线上使用的是 `.pages.dev` 默认域名（国内部分地区受限） | 检查 Cloudflare 构建状态是否为 Success，并绑定个人自定义域名 |
| **2. 部署成功但网页一片空白** | 输出目录填错，或构建产物里资源路径与部署路径不匹配 | 核对 Cloudflare Pages 的 Output directory 是否为 `docs/.vitepress/dist`，按 `F12` 看 Console 报错 |
| **3. 打开页面出现 404** | 访问路径拼写错误，或目录里缺少 `index.md` | 检查对应文件夹下是否有 `index.md`，以及 `config.mts` 链接是否与文件名一致 |
| **4. 修改代码后线上网站没变化** | 忘记 `git push`、推送到了非生产分支，或浏览器本地缓存 | 确认已推送到 Production branch（`main`），在 Cloudflare 查看最新一次构建日志，并用 `Cmd+Shift+R` 强刷 |
| **5. 域名已经解析但仍打不开** | DNS 生效延迟、新域名未完成实名认证，或 Cloudflare SSL 模式冲突 | 等待 DNS 生效；检查域名注册商实名状态；若提示重定向过多，将 SSL/TLS 改为 `Full (strict)` |
| **6. 部分地区或网络访问较慢** | 境外静态节点跨网传输存在波动 | 先确保图片已压缩体积；若主要面向国内微信生态长期运营，后续可考虑办理 ICP 备案并迁至国内静态托管 |
| **7. 如何修改网站内容？** | — | 在本地修改 `docs/` 下的 Markdown 或 `docs/data/` 数据文件并本地 `docs:build` 验证 |
| **8. 如何安全地更新网站？** | — | 先在独立分支测试构建，确认无误后再合并到 `main` 并 `git push`；若线上异常可在 Cloudflare 后台一键 Rollback |

---

## 参考来源

* Cloudflare Pages 官方文档｜https://developers.cloudflare.com/pages ｜核验日期：2026-12-25
* VitePress 官方部署指南｜https://vitepress.dev/guide/deploy ｜核验日期：2026-12-25
