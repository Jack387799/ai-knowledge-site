# 网站开发与部署（中）：GitHub 托管与 Cloudflare Pages 部署

## 1. 学完能做什么

* **学习目标**：把本地做好的网站代码推送到 GitHub 仓库，并接入 **Cloudflare Pages** 实现免费自动化打包与公网发布。
* **适用人群**：已经完成本地网站预览，准备发布到互联网让所有人打开的学习者。

## 2. 通俗解释：GitHub 和 Cloudflare Pages 怎么配合？

可以把它们看作 **“仓库 + 自动印刷厂”**：
* **GitHub** 负责保管你的源代码（`.md` 文章和配置）。
* **Cloudflare Pages** 盯着你的 GitHub 仓库——只要你一推送更新，它就在云端自动跑一遍 `npm run docs:build`，把生成的网页分发到全球 CDN 节点上，全程免费（在免费额度内）。

## 3. 实际操作：从本地到公网的 6 个步骤

### 第一部分：创建 GitHub 仓库并上传代码
1. 登录 GitHub → 点击右上角 **`+` → New repository** → 填好仓库名（如 `ai-knowledge-site`），选 Public，**不要勾选**自动生成 README，点创建。
2. 确认根目录有 `.gitignore`（排除了 `node_modules` 和 `docs/.vitepress/dist`）。
3. 推荐使用官方 GitHub CLI（`gh`）授权登录，避免手动配置令牌密码：

```bash
# 1. 本地初始化并提交
git init
git branch -M main
git add .
git commit -m "init: first release"

# 2. 绑定远程仓库并推送（若用 gh 可先执行 gh auth login 浏览器一键授权）
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

> *提示：执行 `gh auth login` 后会生成一组一次性授权码并在浏览器打开 `github.com/login/device` 完成确认。*

### 第二部分：注册和配置 Cloudflare Pages
1. 登录 [`https://dash.cloudflare.com`](https://dash.cloudflare.com)（没有账号可用常用邮箱免费注册并完成邮箱验证）。
2. 左侧菜单进入 **Workers & Pages → Create → Pages → Connect to Git**。
3. 授权连接你的 GitHub 账号并选择 `ai-knowledge-site` 仓库，点击 **Begin setup**。
4. **最关键的构建配置（必须填对）**：
   * **Production branch**：`main`
   * **Framework preset**：`None`
   * **Build command**：`npm run docs:build`
   * **Build output directory**：`docs/.vitepress/dist`
5. 点击 **Save and Deploy**，等待约 1～2 分钟看到 **Success** 即部署成功。

> *提示：重点核对 `Build command` 为 `npm run docs:build`，`Build output directory` 为 `docs/.vitepress/dist`。*

## 4. 典型案例：XP Studio AI 的自动化发布流水线

`XP Studio AI`（`Jack387799/ai-knowledge-site`）上线后，每次更新文章或修改提示词数据，**不需要手动打包上传压缩包**——只要把修改推送到 `main` 分支，Cloudflare Pages 就会自动拉取最新代码重新构建并替换线上页面。

## 5. 可复制提示词（推送前让 AI 检查配置）

```text
我准备把当前 VitePress 项目推送到 GitHub 并部署到 Cloudflare Pages。
请帮我检查：
1. .gitignore 是否已经排除 node_modules 和 docs/.vitepress/dist？
2. package.json 里的 docs:build 脚本和 Node 版本要求是否正常？
3. Cloudflare Pages 的 Build command 和 Output directory 分别该填什么？
```

## 6. 常见错误与解决方法

| 常见问题 | 原因 | 解决方法 |
| :--- | :--- | :--- |
| **`git push` 提示超时连接不上 `github.com:443`** | 终端未走系统代理 | 在代理软件中开启 **TUN 虚拟网卡模式**，或配置终端代理环境变量后重试 |
| **Cloudflare 构建成功但打开是 404** | Output directory 填成了 `dist` 而非 `docs/.vitepress/dist` | 进入 Pages → Settings → Builds & deployments 修改输出目录后点 Retry deployment |
| **Build failed 报内存或语法错** | Markdown 中 Vue 标签语法错误 | 先在本地跑通 `npm run docs:build` 确认 0 报错后再推送 |

## 7. 下一步学习

* 下一篇：[网站开发与部署（下）：域名解析、HTTPS、日常更新与故障回滚](/kb/deploy-domain-ops)

## 8. 参考来源

* Cloudflare Pages Git 集成官方文档｜https://developers.cloudflare.com/pages/configuration/git-integration/ ｜核验日期：2026-12-25
* GitHub CLI 官方手册｜https://cli.github.com/manual/ ｜核验日期：2026-12-25
