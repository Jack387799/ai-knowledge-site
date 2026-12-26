# 用 Claude Code 找一条藏起来的死链

> 文章链接没有报错，首页推荐卡却打开了空白页。站点构建能发现 Markdown 的一部分问题，组件里拼出来的网址还得另外查。

## 从两条链接开始

按官方快速开始选择适合系统的安装方式，完成登录。在自己的练习仓库里打开终端，检查当前分支，运行 `claude`。只允许访问练习范围。

准备一篇文章和一张 Vue 卡片，都指向同一篇教程。把练习副本中卡片的路径末尾多写一个字母，保留文章里的正确链接。先别告诉助手错在哪里。

<FlowSteps :steps="[
  {step: '01', title: '查静态链接', desc: '读 Markdown 里的站内引用，核对文章是否存在。'},
  {step: '02', title: '查运行时链接', desc: '列出组件拼接的路径、查询参数和目标页面。'},
  {step: '03', title: '查真实结果', desc: '点击入口，再刷新落地页，对比标题。'}
]" />

## 更难抓的一类错链，打开了，内容却不对

<a href="/practice/links.html" target="_blank" rel="noopener">试试这三个入口</a>。假设明天要上公开课，你得从首页进入「备课」，拿到「准备一张函数图」这条任务。先点首页卡片。

<figure class="xp-field">
  <a href="/images/field/wrong-route.png" target="_blank" rel="noopener" aria-label="打开原图，点击首页卡片后显示全部主题，查询参数是 lessons"><img src="/images/field/wrong-route.png" width="855" height="456" alt="点击首页卡片后显示全部主题，查询参数是 lessons" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 页面有标题、有正文，还能继续点。你仍然没拿到明天的任务。</figcaption>
</figure>

再点目录链接。把地址复制到一个新标签里打开，刷新一次。对比两张图，哪个字母不一样？

<figure class="xp-field">
  <a href="/images/field/right-route.png" target="_blank" rel="noopener" aria-label="打开原图，目录链接打开备课，定位到准备一张函数图"><img src="/images/field/right-route.png" width="855" height="456" alt="目录链接打开备课，定位到准备一张函数图" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 正确地址里的主题是单数 lesson，后面保留了定位用的井号和 plan。</figcaption>
</figure>

| 从哪里来 | 查询参数 | 锚点 | 实际内容 |
| --- | --- | --- | --- |
| 正文 | `topic=lesson` | 无 | 备课，有任务 |
| 目录 | `topic=lesson` | `#plan` | 备课，有任务和定位目标 |
| 首页 | `topic=lessons` | `#plan` | 兜底页，定位目标也不存在 |

三个入口用的是同一个 HTML。问「这个文件在不在」会得到三个肯定答复。这里需要把地址拆成三层。路径让浏览器拿到页面，参数交给页面选主题，锚点要在选出来的内容里找到目标。

### 把证据递给 Claude Code

<a href="/practice/links.html" download="index.html">下载这个单文件复现</a>，放到独立目录。先让它沿着读参数的地方往回找。不要给它「全局替换 lessons」这种指令，其他页面可能真有复数这个分类。

```text
首页卡片打开后显示「全部主题」，目录能看到「准备一张函数图」。
在 index.html 里分别找参数消费者、构造地址的地方、生成定位目标的条件。
按这三个位置各抄一行代码给我。哪一处改动影响最小？
要求保留正文链接和目录链接，不得把所有未知主题重定向到备课。
```

关键证据在读取端。它只在 `key === 'lesson'` 成立时给结果元素设置 `id="plan"`。因此滚动失效和主题错误其实是同一件事。先改卡片的输入，再试定位，省得又加一段滚动脚本。

```diff
-const topic = 'lessons'
+const topic = 'lesson'
```

还要补一个反例。把查询值换成 `unknown`，预期仍显示「全部主题」。如果连拼错的东西也一律跳去备课，程序只是把故障藏了起来。

### 换成真正的 Vue 项目，先找哪三个地方？

| 单文件中的线索 | 项目中常见的对应位置 |
| --- | --- |
| `const topic` | 首页推荐数据的 slug 或分类字段 |
| 生成 `href` 的那行 | 卡片组件的链接绑定、路由拼接函数 |
| 读取 `topic` 后的判断 | 目标页解析参数、筛选内容的逻辑 |

把这三处实际文件名交给助手，要求同时报告哪一处**没有改**。如果连正文入口都失灵，再去查公共逻辑。只有一张卡片出错时，先别碰所有人共用的路由。

## 哪些内容适合写进 CLAUDE.md？

```markdown
# CLAUDE.md
## 构建与验收命令
- 站点构建：`npm run docs:build`
- 本地预览：`npm run docs:preview`

## 协作规范
- 正文统一用简体中文，保留现有有效链接和注释。
- 修改 Markdown 时注意 CommonMark 语法，避免中文引号紧挨着粗体符号导致解析失败。
- 未经明确允许，不要主动执行 `git push`。
```

把固定检查写成项目约定，每次的异常路径写进本轮任务，避免练习数据影响之后的工作。

## 让助手先交一张清单

```text
只读查看 docs 里 Markdown 链接、首页推荐卡与导航配置。
每条可疑路径列出来源文件、拼接后的地址和可能的正确目标。
区分静态检查与浏览器访问。不要擅自决定重定向或删除入口。
```

确认清单里只有预期错误后，再让它修改卡片的目标，保留原有查询参数。构建通过后启动静态预览，从首页点击卡片，再粘贴相同网址访问。

## 跳转了，为什么还算失败？

如果目标是提示词，链接应该打开指定模板的详情。只看 HTTP 200，既不能确认模板编号，也看不到抽屉。要同时检查页面标题、当前模板名和关闭后的键盘焦点。

遇到命令不可用时，分别核对安装、登录和项目脚本。不要为了排除一个死链问题临时放开无关的系统权限。

[接下来，把检查保存成技能](/agent/skills)

::: details 资料与延伸阅读
[Claude Code 快速开始](https://code.claude.com/docs/en/quickstart) · [项目说明](https://code.claude.com/docs/en/memory) · [方案说明](https://claude.com/pricing) · 2026-12-26 查阅。
:::
