# 网站开发与部署（上）：定位规划、AI 生成与本地预览

> 开发服务器上刚写好的文章，构建时却找不到配图。先确认打开的是源码预览还是构建产物。

## 追踪一张图从哪里来到哪里去

把练习图片放到 `docs/public/images`，文章里从 `/images/` 引用。构建后在 `docs/.vitepress/dist/images` 核对文件名和大小写。

打开构建预览，直接访问图片路径。若返回 HTML，检查是否误写成 /public/images 或被默认页面接管。

### 先拿一张已经显示出来的图倒着查

打开[番茄钟教程](/kb/02-quick-start)。在桌面 Chrome 打开开发者工具，点「网络 / Network」，在 Filter 框里填 `timer.png`，刷新。滚到第二段附近，等那张暂停在三秒的图进入视野。

点记录左边的文件名，再点「预览 / Preview」。你应该能认出原文那张图。网页里有按钮，右边的预览里也有按钮。右边点了没反应很正常，你看到的只是被请求的那张 PNG。

<figure class="xp-field">
  <a href="/images/field/eng-article.png" target="_blank" rel="noopener" aria-label="打开原图，在 Chrome 网络面板筛选 timer.png，预览里显示计时器暂停在三秒"><img src="/images/field/eng-article.png" width="1320" height="912" alt="在 Chrome 网络面板筛选 timer.png，预览里显示计时器暂停在三秒" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 本机 Worker 打开番茄钟文章时的图片请求。先认出文件，再追它在项目里的位置。</figcaption>
</figure>

| 你从哪里看 | 路径 |
| --- | --- |
| 文章里的图片地址 | `/images/field/timer.png` |
| 仓库里保存的原图 | `docs/public/images/field/timer.png` |
| 默认输出目录里的副本 | `docs/.vitepress/dist/images/field/timer.png` |

如果只记一个细节，记住网址里的 `public` 消失了。放进 `public` 的文件，会按原来的相对位置复制到输出根目录。这是本站这种放法。由 Markdown 或组件直接导入的其他图片，也可能交给构建工具处理，文件名未必保持不变。

### 轮到你，给第一篇文章补图

在你自己的练习站中新建 `docs/kb/first-note.md`。把一张自己截的练习图命名为 `pause.png`，放到 `docs/public/images`。下面这篇小文章已经够做一次完整检查。

```markdown
# 第一次暂停

开始后等两秒，按暂停。时间停在 00:03。

![五秒计时器暂停在三秒，开始按钮恢复可用](/images/pause.png)

等两秒，再按开始，检查它有没有从剩余时间继续。
```

接下来只改一处。把你自己的练习文章里的图片引用故意改成 `/public/images/pause.png`。这时文章标题可能还好好的，图片却找不到了。到 Network 里比较错误路径和表格第二行，想一想多走了哪一层，再把练习地址改回去。

如果图已经放在 `public` 里，却在构建后直接去改 `dist` 下的文件，下次打包就可能把修改盖掉。需要保留的修改应回到原图或文章源码里。

[对照 VitePress 静态资源处理说明](https://vitepress.dev/guide/asset-handling)

## 为什么做个人知识库推荐用 VitePress？

写下第一篇笔记时，想要的可能只是一个能直接打开的地址。VitePress 把 Markdown 和组件构建成静态文件。主题可以提供文章大纲和深浅配色。侧栏、搜索和阅读路线还需要按项目配置。

只发布公开文章时，静态托管就够用。要把某位读者的学习记录同步到另一台电脑，还得另看账户与接口。

## 4 步完成本地建站

<FlowSteps :steps="[
  { step: '第 1 步', title: '定好网站定位', desc: '写清服务谁、解决什么问题（如面向大众与师生的 AI 科普与工具库）。' },
  { step: '第 2 步', title: '规划顶栏与栏目', desc: '保持 4～6 个清晰顶栏入口，先写 5～10 篇核心内容再上线。' },
  { step: '第 3 步', title: 'AI 生成骨架', desc: '让 AI 在空目录初始化 package.json 与 docs/.vitepress/config.mts。' },
  { step: '第 4 步', title: '本地预览与修改', desc: '运行 npm run docs:dev 实时看效果，打包 docs:build 验证无错。' }
]" />

### 本地预览与构建常用命令

```bash
# 1. 在确认过来源的项目根目录安装依赖
npm install

# 2. 启动本地热更新预览（边改边看效果）
npm run docs:dev

# 3. 在另一个终端的同一目录构建，或先停止上一步的服务
npm run docs:build

# 4. 打开刚刚生成的静态站
npm run docs:preview
```

### 怎么证明预览里读到的是刚才那一版？

在刚才练习文章的标题后面加上「第二稿」，保存。开发服务里已经看到新标题，但静态预览中还可能显示旧标题。现在只重新构建一次，等终端提示完成，再重新启动预览，直接打开那篇内页。

如果第二稿出现了，你刚才观察的是两个不同的阶段。开发服务读取正在编辑的源码，预览服务读取已经生成的目录。复制了一份正确的 Markdown 到另一台电脑，并不会自动在旧的静态预览里生成新页面。

| 页面上第一处异常 | 你能立刻做的检查 |
| --- | --- |
| `Missing script` 一类提示 | 核对当前目录的 `package.json` 里有没有同名脚本 |
| 预览仍是旧标题 | 看构建是否成功，预览进程使用哪一个输出目录 |
| 内页存在，图片返回 404 | 检查大小写和 `public` 后面的相对路径 |
| 图片请求列表空空的 | 取消其他类型筛选，打开面板后刷新，再滚动到图片附近 |

若站点部署在域名下的子目录，还要核对项目的 `base`。先把实际生成的地址读出来，再改配置。不要给每篇文章的链接手工拼一遍前缀。

[关于路由和目录的官方说明](https://vitepress.dev/guide/routing) · [构建与部署](https://vitepress.dev/guide/deploy)

## XP Studio AI 的栏目规划逻辑

* **首页（`/`）**：从学习路线和常用入口带读者进正文。
* **专题和路线共用文章**。比如番茄钟既能从项目专题打开，也能从学习路线进入。维护一篇正文，就能让两个入口读到相同内容。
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
2. **错误：页面图片在本地不显示** → 采用本文放法时，固定路径的图片放在 `docs/public/` 下（例如 `docs/public/images/demo.png`），Markdown 里引用路径写 `/images/demo.png`（不要带 `/public`）。

## 接下来可以试

* [网站开发与部署（中）：GitHub 托管与 Cloudflare Pages 部署](/kb/deploy-github-cloudflare)

::: details 参考资料

* VitePress 官方快速上手文档｜https://vitepress.dev/guide/getting-started ｜核验日期：2026-12-25
* XP Studio AI 开源项目结构（`Jack387799/ai-knowledge-site`）｜https://github.com/Jack387799/ai-knowledge-site ｜核验日期：2026-12-25
:::
