# 本地预览、静态构建与资源路径：弄懂代码是怎么变成网页的

> 用 AI 写完好几篇 Markdown 文章和几张配图，在自己电脑的 `docs:dev` 下看得顺风顺水，一推去上线，朋友打开全是一片裂开的图框。更魔幻的是，明明你刚把正文改顺了，打开预览地址居然还在展示上一版内容——这几乎是每个刚接触 VitePress / 静态建站的同学都会踩进的第一个“路径迷宫”。

问题很少出在浏览器抽风，八成是你没区分清楚两件事：**源文件躺在硬盘哪个抽屉里**，以及**构建命令最后把它们塞进了哪个展厅**。

搞懂这层映射关系，你就彻底明白为什么写 `/public/images/...` 反而死活读不出图、为什么开发版和预览版会看到两份内容。

## 一条图片路径在 VitePress 里的真实奇遇

先拿你正在看的这个网站做解剖。你在文章源码里写下 `/images/field/eng-article.png`，电脑里却压根找不到最外层有个叫 `/images/` 的目录——那它怎么能正常显影呢？

秘密全在 `docs/public/` 这个特殊文件夹上。打包机器（VitePress）在干活时遵循一条死规矩：**`docs/public/` 里头的所有文件，构建时都会去掉 `public` 这层外衣，直接平铺放到最终成品 `docs/.vitepress/dist/` 的根目录里。**

所以如果你在 `first-note.md` 里顺手按电脑路径习性写了 `/public/images/pause.png`，浏览器跑到线上去找 `你的域名/public/images/pause.png`，那自然是一场空，因为人家的地址早就变成了 `/images/pause.png`！

```markdown
<!-- 错写法：多了一层 public，线上浏览器永远 404 -->
![错误示意图](/public/images/pause.png)

<!-- 对写法：以打包后的网站根目录为起点，省略 docs/public -->
![正确示意图](/images/pause.png)
```

看一眼成品在真实文章页渲染出来的样子。下面这张截图的源文件，在仓库里躺在 `docs/public/images/field/eng-article.png`；网页访问地址则去掉前面两段，直接是 `/images/field/eng-article.png`：

<figure class="xp-field">
  <a href="/images/field/eng-article.png" target="_blank" rel="noopener" aria-label="打开原图，文章页完整渲染文字、代码块与图片资源"><img src="/images/field/eng-article.png" width="1320" height="912" alt="文章页完整渲染文字、代码块与图片资源" loading="lazy" decoding="async" /></a>
  <figcaption>实景效果 · 图片路径写对后，静态构建产物能把正文、图注与点击放大链接全部打包进同一套干净的 HTML 资产里。</figcaption>
</figure>

## 四步把文字稿件变成可公开访问的静态网站

平日在终端里敲 `npm run` 的时候，别光机械背命令行。看看这四步各自在工地上干啥活：

<FlowSteps :steps="[
  { step: '1. npm install', title: '把盖房用的脚手架和工具箱装齐', desc: '照着 package.json 清单把 VitePress、Vue 等依赖放进 node_modules。只要没新装插件，换新分支或重启不用每次重跑。' },
  { step: '2. npm run docs:dev', title: '边写边看实时施工现场（热更新）', desc: '专门给你自己写稿调样式用。按一下 Ctrl+S 保存 Markdown，浏览器免刷新直接同步最新画面，它看的是活源码。' },
  { step: '3. npm run docs:build', title: '正式烧制成一套静态网页资产', desc: '把所有 Markdown、Vue 组件、样式表和图片全部编译压缩，统一输出到 docs/.vitepress/dist/。这也是报错集中爆发的体检关。' },
  { step: '4. npm run docs:preview', title: '拿打包好的成品包再试演一遍', desc: '启动一个只认 dist 目录的纯静态预览服务（通常在 4188 端口）。平时发布到外部服务器的就是这一包，不是上面 live 编辑中的草稿。' }
]" />

## 亲自做一遍「第二稿对比」实验，彻底摆脱预览幻觉

为什么总有同学吐槽：“我明明刚改完字保存了，怎么预览窗口刷新十遍还是老样子？”花三十秒做一次下面这个实验，一辈子不再搞混：

1. 在电脑上跑起构建 `npm run docs:build`，再开着纯静态预览 `npm run docs:preview`（只看 `dist/` 成品目录）。
2. 这时候你打开某篇源码，顺手把标题末尾加上「第二稿」三个字然后保存，**故意不重跑 `build`**。
3. 切到浏览器刷新那个 `docs:preview` 窗口：你会发现「第二稿」三个字压根没出现；而你另开一个 `docs:dev` 窗口，「第二稿」早就妥妥贴在屏幕上了！

道理一句话就能说透：**`docs:preview` 是成品验收台，只认你上一次敲 `docs:build` 烧制出来的旧包。** 下次再改了文章没看见生效，先问自己一句：“我重新 `build` 了吗？我看的到底是 `dev`、`preview` 还是 Worker 服务窗口？”

## 先看懂你手头的站点信息骨架（IA）

打包时，不仅图片路径要对齐，整套知识库的文件夹位置也会直接长成访客地址栏里的 URL：

| 源码文件放在哪 | 打包后的公开网址 | 为什么不能随便乱改路径名 |
| --- | --- | --- |
| `docs/index.md` | `/`（首页） | 整个站点门面入口 |
| `docs/kb/01-intro.md` | `/kb/01-intro` | 所有学习路线、个人中心进度记录和老读者书签全绑在这个 URL 上，乱重命名等于制造大量 404 |
| `docs/public/practice/timer.html` | `/practice/timer.html` | 因为丢在 `public` 下不做模板编译，独立练习页和单文件源码下载原封不动原样保留 |
| `docs/.vitepress/config.mts` | 不生成直接页面 | 全站总导航、侧边栏目录、搜索配置全听这里调度 |

::: details 新手打包避坑三条军规
1. **图片命名尽量全用英文小写与短横线**（例如 `eng-article.png`），少带中文、空格或圆括号，省得在不同系统和 CDN 上踩编码坑。
2. **绝不直接改 `docs/.vitepress/dist/` 里的文件**：那是机器每次重新生成覆盖的成品目录，改完下一次构建瞬间清零。
3. **检查本地路径大小写**：Mac 电脑对文件名大小写宽容，`Timer.png` 写成 `timer.png` 也能加载；但推上 Linux 构建环境或 Cloudflare 线上后立刻 404 裂图！所以源码里的写法和硬盘文件名必须严丝合缝。
:::

**延伸阅读**：[部署实战：从 GitHub 到 Cloudflare 上线](/kb/deploy-github-cloudflare) ｜ [网页报错定位：检查 Elements 与 Network](/kb/skill-web-basics)

<details>
<summary>参考来源（核验日期：2026-12-25）</summary>

* VitePress 官方指南：静态资源处理（Public Directory 与路径解析）：https://vitepress.dev/zh/guide/asset-handling
* VitePress 官方指南：部署与预览构建输出（dist 目录说明）：https://vitepress.dev/zh/guide/deploy

</details>
