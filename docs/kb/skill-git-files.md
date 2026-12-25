# Git、GitHub 与项目文件管理

## 1. 学完能做什么

* **学习目标**：掌握不会写代码也必须会的 Git 存档术，分清 Git 与 GitHub 的关系，并学会理顺项目文件夹结构。
* **适用人群**：所有使用 TRAE、Cursor、Codex、Claude Code 做项目的人。

## 2. 通俗解释：游戏存档器 vs 云端保险箱

* **Git**：装在你自己电脑上的**“时间机器 / 游戏存档器”**，负责记录你每次改了什么，改坏了一键回滚。
* **GitHub**：网上的**“代码云盘与协作广场”**，把你本地的 Git 存档推上去备份，还能自动触发 Cloudflare Pages 更新网站。

## 3. 实际操作：日常只需记住这 5 个动作

```bash
# 1. 新项目第一次初始化（只需 1 次）
git init

# 2. 查看哪些文件被改过了（随时检查）
git status

# 3. 把当前所有满意的改动存成一个档
git add .
git commit -m "说明这次改了什么，例如：新增工具筛选功能"

# 4. 推送到 GitHub 云端同步
git push
```

::: tip 进阶好习惯：改大功能前先开“试验分支”
如果你想尝试一个大改版，又怕弄坏现在好好的线上版，先执行 `git checkout -b feat/new-idea` 切到一个新分支去改；改满意了再合回 `main`，改砸了随时切回 `main` 毫无损失。
:::

## 4. 典型案例：一个清晰的项目文件夹该长什么样？

以 XP Studio AI 知识库为例，把不同职责的文件分门别类放好，AI 找文件才不会迷路：

```text
ai-knowledge-site/
├── package.json            # 项目依赖与启动脚本清单
├── README.md               # 给人类看的快速上手说明
└── docs/
    ├── .vitepress/         # 网站核心配置与 Vue 组件
    ├── public/images/      # 统一存放配图与 Logo
    ├── kb/                 # 知识库图文教程
    ├── prompts/            # 提示词专区
    └── tools/              # 工具导航页
```

## 5. 可复制提示词（让 AI 帮你整理或恢复 Git）

```text
我刚才让 AI 改乱了代码，目前还没提交（git commit）。
请先运行 git status 和 git diff --stat 告诉我哪些文件被改了，
不要直接删文件，告诉我怎么安全恢复到上一次提交的正常状态。
```

## 6. 常见错误与解决方法

1. **错误：把 `node_modules`（几万个依赖包文件）也传到了 GitHub** → 务必在根目录放 `.gitignore` 文件，写上 `node_modules` 和 `docs/.vitepress/dist`（部署平台会自动重新安装打包）。
2. **错误：中文终端连不上 `github.com`** → 开启代理软件的 TUN 模式，并用官方 `gh auth login` 浏览器授权登录一次即可。

## 7. 下一步学习

* 下一篇：[需求文档（PRD）、AGENTS.md 与项目规则](/kb/skill-prd-rules)

## 8. 参考来源

* Git 官方基础文档｜https://git-scm.com/doc ｜核验日期：2026-12-25
* GitHub CLI 官方文档｜https://cli.github.com/manual/ ｜核验日期：2026-12-25
