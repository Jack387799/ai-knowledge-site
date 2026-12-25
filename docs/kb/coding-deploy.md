# 45 网站开发与公网部署实战

**一句话解释：本地做好的网页只有你自己能看；把它推到 GitHub 再接上 Cloudflare Pages（或 Vercel），10 分钟就能拿到一个全网都能打开的免费 HTTPS 网站。**

---

## 一、选对建站方式，省下 90% 的折腾

| 你想做什么网站 | 推荐技术方案 | 需不需要买服务器 |
| :--- | :--- | :--- |
| **极简小工具 / 单页展示** | 单文件 HTML + 原生 CSS/JS | **0 元**（直接托管静态页） |
| **知识库 / 个人博客 / 文档站** | **VitePress** + Markdown（就像本站） | **0 元**（只需一个域名） |
| **带登录、评论、后台的动态应用** | Next.js / Fastify + 数据库（如 PostgreSQL） | 需要轻量云服务器或托管数据库 |

---

## 二、零服务器成本公网部署 4 步走（以本站同款架构为例）

<FlowSteps :steps="[
  { step: '第 1 步', title: '本地打包验证', desc: '运行 npm run docs:build，确认能顺利生成 dist 静态文件夹且无报错。' },
  { step: '第 2 步', title: '推送到 GitHub', desc: '在 GitHub 建好仓库，用 git push（或 GitHub CLI gh 授权）把代码传上去。' },
  { step: '第 3 步', title: '接入 Cloudflare Pages', desc: '在 Cloudflare 控制台绑定你的 GitHub 仓库，填好构建命令和输出目录。' },
  { step: '第 4 步', title: '绑定自定义域名', desc: '在 Custom domains 绑上你自己的域名，自动签发 HTTPS 证书即上线。' }
]" />

### Cloudflare Pages 关键填写项（照抄不出错）
* **Production branch**：`main`
* **Build command**：`npm run docs:build`（如果是纯单文件 HTML，则留空直接输出根目录）
* **Build output directory**：`docs/.vitepress/dist`

---

## 三、面向国内大众访问的 3 个实用提醒

1. **必须绑定自定义域名**：Cloudflare Pages 默认生成的 `*.pages.dev` 域名在国内大部分网络环境下很难打开，务必绑上你自己的域名。
2. **域名解析怎么选**：
   * 想直接用主域名（如 `yourdomain.com`）：在域名服务商处把 DNS 服务器改成 Cloudflare 分配的两个 NS 地址。
   * 不想动原有 DNS，只想用二级域名（如 `ai.yourdomain.com`）：直接在原域名解析后台加一条 `CNAME` 记录指向 `*.pages.dev`。
3. **国内加速与备案**：先用境外免费静态托管跑通内容验证；等日后流量稳定、需要微信生态丝滑打开或百度稳定收录时，再给域名办 **ICP 备案**并迁到国内静态托管，代码一行不用改。

## 相关推荐

- 上一篇：[44 进阶实战：四层验证、多 Agent 契约与 MCP/Skills](/kb/coding-advanced)
- 下一篇：[46 典型项目实战与常见问题排查](/kb/coding-projects-faq)

---

## 参考资料

- Cloudflare Pages 官方文档｜https://developers.cloudflare.com/pages
- VitePress 官方部署指南｜https://vitepress.dev/guide/deploy
