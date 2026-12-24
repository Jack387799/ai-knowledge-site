# AI 知识库（VitePress 静态站）

这是一个**零后端、可零服务器成本上线**的结构化教程 + 资料库 + 工具导航站模板。

## 目录结构

```text
ai-knowledge-site/
├── package.json
└── docs/
    ├── .vitepress/
    │   ├── config.mts                       # 站点标题、导航栏、侧边栏、搜索配置
    │   └── theme/
    │       ├── index.ts                     # 注册自定义主题组件
    │       ├── custom.css                   # 配色与工具卡片样式
    │       └── components/ToolCardGrid.vue  # 工具导航卡片组件
    ├── index.md                             # 首页
    ├── tutorials/                           # 入门教程
    │   ├── index.md
    │   ├── 01-basics.md
    │   ├── 02-quick-start.md
    │   └── 03-coding-tools.md
    ├── library/                             # 资料库
    │   ├── index.md
    │   ├── prompts.md
    │   └── faq.md
    ├── tools/                               # 工具导航
    │   └── index.md
    └── about.md                             # 关于页
```

## 本地启动与构建

```bash
npm install
npm run docs:dev      # 本地预览开发模式
npm run docs:build    # 生产打包（输出到 docs/.vitepress/dist）
npm run docs:preview  # 预览打包结果
```

## 上线到 Cloudflare Pages（方案 A）

1. 在 GitHub 新建仓库并推送本目录代码。
2. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → 连接 GitHub 仓库。
3. 构建设置：
   - Framework preset：`None`
   - Build command：`npm run docs:build`
   - Build output directory：`docs/.vitepress/dist`
4. 部署完成后，在 **Custom domains** 绑定你自己的域名（国内访问必须绑自定义域名）。
5. 记得把 `docs/.vitepress/config.mts` 里的 `sitemap.hostname` 和 `docs/about.md` 里的联系方式改成你自己的。
