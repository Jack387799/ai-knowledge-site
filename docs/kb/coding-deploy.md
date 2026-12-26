# 网站部署总览与常见故障排查

> 本机能打开的链接，发给同学却打不开。先看地址里有没有 localhost，再分清生成页面和对外发布。

## 只做一次本机演练

打开一篇带图片的文章，复制地址，在新标签页直接访问。接着检查首页、图片和文章各自的状态码。

<ChatCompare
  bad-prompt="首页能看到，算上线成功吗？"
  bad-result="首页正常，可以发布。"
  good-prompt="静态文件、文章直达和接口分别要拿出什么证据？"
  good-result="查构建目录的首页，刷新深层 URL。若有 API，再检查返回类型和访客会话。"
/>

站点带登录时，再查接口响应类型。一份正确的 HTML 可以是文章，也可能是误发给接口的首页。

```text
我有一个【静态站或混合站】。请分开列出源码、构建目录、接口路由和域名的验证步骤，只做本机检查。
```

---

## 先分清 5 个最容易混淆的概念

| 阶段 / 概念 | 作用与特点 | 常见误区提醒 |
| :--- | :--- | :--- |
| **1. 本地运行（`docs:dev`）** | 在你自己的电脑上实时预览效果 | 只有你自己能打开，关掉终端就停了 |
| **2. 本地构建（`docs:build`）** | 把 Markdown 和 Vue 编译成纯静态 HTML/JS/CSS | 上线前必须先跑通这一步确认无语法错误 |
| **3. GitHub 仓库** | 保存源代码和历史版本的地方 | 注意通过 `.gitignore` 排除 `node_modules` 和 `.env` |
| **4. 静态资源托管** | Pages 或 Workers Static Assets 提供页面 | 另查接口由谁处理 |
| **5. 域名** | 把入口指向正确的服务 | 核对主机名、证书和深层链接 |

---

## 详细操作步骤（分篇直达，不重复堆砌）

* **第 1 步（定位、AI 生成与本地预览）**：[定位、AI 生成与本地预览](/kb/deploy-build-local)
* **第 2 步（GitHub 与 Cloudflare）**：[区分 Pages 与 Workers 部署](/kb/deploy-github-cloudflare)
* **第 3 步（域名解析、DNS、HTTPS、更新与回滚）**：[域名解析、HTTPS、日常更新与故障回滚](/kb/deploy-domain-ops)

---

## 部署上线 8 大高频问题排查

| 遇到的问题 | 常见原因 | 排查与解决方法 |
| :--- | :--- | :--- |
| **1. 本地能打开，线上打不开** | 本地跑的是 `localhost`，线上使用的是 `.pages.dev` 默认域名（国内部分地区受限） | 检查 Cloudflare 构建状态是否为 Success，并绑定个人自定义域名 |
| **2. 部署成功但网页一片空白** | 输出目录填错，或构建产物里资源路径与部署路径不匹配 | 核对 Cloudflare Pages 的 Output directory 是否为 `docs/.vitepress/dist`，按 `F12` 看 Console 报错 |
| **3. 打开页面出现 404** | 访问路径拼写错误，或目录里缺少 `index.md` | 检查对应文件夹下是否有 `index.md`，以及 `config.mts` 链接是否与文件名一致 |
| **4. 修改代码后线上网站没变化** | 忘记 `git push`、推送到了非生产分支，或浏览器本地缓存 | 确认已推送到 Production branch（`main`），在 Cloudflare 查看最新一次构建日志，并用 `Cmd+Shift+R` 强刷 |
| **5. 域名已经解析但仍打不开** | DNS 生效延迟、新域名未完成实名认证，或 Cloudflare SSL 模式冲突 | 等待 DNS 生效；检查域名注册商实名状态；若提示重定向过多，将 SSL/TLS 改为 `Full (strict)` |
| **6. 部分地区或网络访问较慢** | 境外静态节点跨网传输存在波动 | 先确保图片已压缩体积；若主要面向国内微信生态长期运营，后续可考虑办理 ICP 备案并迁至国内静态托管 |
| **7. 如何修改网站内容？** | — | 在本地修改 `docs/` 下的 Markdown 或 `docs/data/` 数据文件并本地 `docs:build` 验证 |
| **8. 如何安全地更新网站？** | — | 先在独立分支测试构建，确认无误后再合并到 `main` 并 `git push`；如需回退，先核对发布历史与数据库兼容性 |

---

::: details 参考资料

* Cloudflare Pages 官方文档｜https://developers.cloudflare.com/pages ｜核验日期：2026-12-25
* VitePress 官方部署指南｜https://vitepress.dev/guide/deploy ｜核验日期：2026-12-25
:::
