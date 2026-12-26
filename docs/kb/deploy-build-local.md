# 网站开发与部署（上）：定位规划、AI 生成与本地预览

> 开发服务器上刚写好的文章，构建时却找不到配图。先确认打开的是源码预览还是构建产物。

## 追踪一张图从哪里来到哪里去

把练习图片放到 docs/public/images，文章里从 /images/ 引用。构建后在 docs/.vitepress/dist/images 核对文件名和大小写。

打开构建预览，直接访问图片路径。若返回 HTML，检查是否误写成 /public/images 或被默认页面接管。

## 为什么做个人知识库推荐用 VitePress？

很多新手做网站容易一上来就用复杂的全栈后台，结果光搭数据库就放弃了。**VitePress** 是专门做文档和知识库的静态建站框架：你只需要写 `.md`（Markdown）文本，它会自动帮你生成好看的左侧目录树、右侧大纲、全站搜索、暗黑模式和手机端适配页面，而且**打包出来全是静态文件，不需要买服务器**。

## 4 步完成本地建站

<FlowSteps :steps="[
  { step: '第 1 步', title: '定好网站定位', desc: '写清服务谁、解决什么问题（如面向大众与师生的 AI 科普与工具库）。' },
  { step: '第 2 步', title: '规划顶栏与栏目', desc: '保持 4～6 个清晰顶栏入口，先写 5～10 篇核心内容再上线。' },
  { step: '第 3 步', title: 'AI 生成骨架', desc: '让 AI 在空目录初始化 package.json 与 docs/.vitepress/config.mts。' },
  { step: '第 4 步', title: '本地预览与修改', desc: '运行 npm run docs:dev 实时看效果，打包 docs:build 验证无错。' }
]" />

### 本地预览与构建常用命令

```bash
# 1. 首次安装依赖（只需运行一次）
npm install

# 2. 启动本地热更新预览（边改边看效果）
npm run docs:dev

# 3. 生产打包测试（上线前必跑，检查有没有死链和语法错）
npm run docs:build
```

## XP Studio AI 的栏目规划逻辑

* **首页（`/`）**：放品牌主视觉 + 3 步学习路线 + 热门专区卡片。
* **分频道独立侧边栏**：把顶栏拆为 `AI 工具` / `AI 知识库` / `AI 提示词` / `MCP & Agent` / `学习资源` 等独立路径，互不拥挤。
* **自定义组件增强可读性**：用轻量 Vue 组件做工具筛选卡片、提示词一键复制与对比气泡，而不引入重型后端。

## 可以这样问

```text
请帮我规划一个基于 VitePress 的个人网站【填写你的网站主题】：
1. 先不要写代码，帮我设计 4～5 个顶栏栏目和每个栏目的核心目录树
2. 确认后，给我初始化 package.json、docs/.vitepress/config.mts 和首页 docs/index.md
3. 全程保持简体中文、开启本地搜索（local search）和移动端自适应
```

## 遇到问题先查哪里

1. **错误：`npm install` 卡住或报网络错误** → 检查电脑网络/代理，或使用国内镜像源后重试。
2. **错误：页面图片在本地不显示** → VitePress 的静态图片统一放在 `docs/public/` 下（例如 `docs/public/images/demo.png`），Markdown 里引用路径写 `/images/demo.png`（不要带 `/public`）。

## 接下来可以试

* 下一篇：[网站开发与部署（中）：GitHub 托管与 Cloudflare Pages 部署](/kb/deploy-github-cloudflare)

::: details 参考资料

* VitePress 官方快速上手文档｜https://vitepress.dev/guide/getting-started ｜核验日期：2026-12-25
* XP Studio AI 开源项目结构（`Jack387799/ai-knowledge-site`）｜https://github.com/Jack387799/ai-knowledge-site ｜核验日期：2026-12-25
:::
