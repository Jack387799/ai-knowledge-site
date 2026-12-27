# 域名绑定、HTTPS 跳转与回退方案：上线翻车后怎么 1 分钟保命

> 代码推上去了、构建也绿了、测试域名点着挺香——偏偏绑上自己的正式域名之后，浏览器冷冰冰甩出一句“无法找到服务器”，或者一直转圈提示“重定向次数过多（`ERR_TOO_MANY_REDIRECTS`）”。更糟心的是发现线上刚发布了个严重漏字或者布局炸裂，手一抖乱删东西把老版本也一起埋没了。这一篇专门讲清楚域名怎么走通、跳转怎么看，以及真出事时怎么一分钟体面回退。

很多同学对域名和服务器有个根深蒂固的误解，觉得绑定域名只是填一串好记的英文替代 IP 地址。其实你每在地址栏敲下一次回车，请求都得依次过三道关卡：解析寻址、加密握手、路由接盘。哪一环拧反了，页面都出不来。

## 请求到你的网站前经过的三道关

<FlowSteps :steps="[
  { step: '1. DNS 解析（查通讯录）', title: '把域名翻译成正确的云端出口', desc: '比如在 Cloudflare DNS 里把主机名指向对应的 Pages 或 Workers 服务。新改的解析通常几分钟到数十分钟内在全球生效。' },
  { step: '2. HTTPS 证书握手（核对防伪牌）', title: '浏览器确认地址栏小锁安全有效', desc: 'Cloudflare 会为接入域名自动签发免费证书。切记加密模式不要乱配成会制造死循环的降级组合。' },
  { step: '3. 自定义域绑定与路由接管', title: 'Cloudflare 认领这个域名归哪个项目管', desc: '光有 DNS 记录不够，必须在具体项目（Pages 或 Workers Custom Domains）里添加域名，平台才会真正响应你的请求。' }
]" />

## 一串域名拆开看，顶层和子域名解析不一样

随便拿一个假想域名 `notes.example.com` 拆开三截看清各自的角色：
- **最右侧 `com`**：顶级域名后缀（就像城市邮编大区）；
- **中间 `example.com`**：**根域名（Apex Domain，比如咱们的主站 `xpstudioai.bond`）**，是你真正买下来的资产核心；
- **最左侧 `notes`**：**子域名（Subdomain，比如咱们发邮件专用的 `mail.xpstudioai.bond`，或者常用来写博客的 `docs.example.com`）**，由你自由按需切分出来。

不同位置配域名解析时，规则有微小的区别：

| 你想绑定哪一类地址 | 常见设置方式 | 在 Cloudflare 里的对应操作 |
| --- | --- | --- |
| **子域名（例如 `www.example.com`、`docs.example.com`）** | 标准 **CNAME 记录** | 在 Pages / Workers 控制台点「Custom Domains」直接添加，平台通常全自动补上托管 CNAME 记录 |
| **根域名（不带 `www` 的 `example.com`）** | **CNAME Flattening（扁平化）** 或 Custom Domain 直接接管 | 传统 DNS 不允许给根域名设普通 CNAME，Cloudflare 会自动在底层帮你扁平化转接，别自己乱填陌生外部老 IP |

如果用的是 **Workers Static Assets**（像 XP Studio AI 这样带动态接口的架构），直接在 **Workers & Pages → 目标 Worker → Settings → Domains & Routes → Add Custom Domain** 里把域名挂上去，既顺带着签了 SSL 证书，又能让同一个域名既吐静态网页、又稳稳接住 `/api/*` 请求。

## 看懂浏览器跳转链：为什么有时先返回 `307`，然后才是 `200`？

平时逛站如果把 **Network** 面板打开并勾选上方那个超实用的「**Preserve log（保留日志）**」，经常会抓到这种一连两跳的动作：先是一条黄灰色的 **`307`（或者 `301`/`308`）**，紧跟着下面才跳出一条绿色的 **`200`**。

我们直接用练习页抓个现场对照图看看：

<figure class="xp-field">
  <a href="/images/field/eng-redirect.png" target="_blank" rel="noopener" aria-label="打开原图，Network 面板捕获访问后缀跳转 307 后再落到 200 的完整记录"><img src="/images/field/eng-redirect.png" width="1320" height="417" alt="Network 面板捕获访问后缀跳转 307 后再落到 200 的完整记录" loading="lazy" decoding="async" /></a>
  <figcaption>对照现场 · 访问一个需要规范化路径的地址时，浏览器先收到重定向状态指引去新 Location，再由新地址稳稳拿回 200 正文。</figcaption>
</figure>

**什么时候重定向会变成死循环（`ERR_TOO_MANY_REDIRECTS`）？**
最常见只有两种情况：
1. 你在后端路由写错了跳转条件，A 地址把访客踢到 B 地址，B 地址检查完条件又一脚把人踢回 A，浏览器转满二十圈直接气得停手报错；
2. Cloudflare 域名后台的 **SSL/TLS 加密模式**被设成了过时的 `Flexible（灵活）`，导致 Cloudflare 用 HTTP 明文敲源站大门，而源站却强硬规定“非 HTTPS 不接待、立刻给我跳去 HTTPS”，两头互踢死循环！一般切换为 **`Full (strict)`**（配合官方 Origin 证书或平台自身托管 Worker/Pages 域名）就能当场解开死结。

## 收到域名故障报错？顺着 Network 对号入座

| 浏览器抛出的症状 | 大概率问题出在哪 | 先下手怎么排查 |
| --- | --- | --- |
| **`DNS_PROBE_FINISHED_NXDOMAIN`**（找不到服务器） | 域名还没解析出去，或者少添了主机名记录 | 去 DNS 管理里查对应子域名或根域名有没有正确代理并生效 |
| **SSL 证书报错 / 重定向次数过多** | TLS 模式不匹配，或刚刚绑定域名的免费证书还在签发队列 | 稍等 3～10 分钟；检查加密模式是不是选成了与源站冲突的策略 |
| **正式网址打开却是老版页面** | 域名还指在旧 Worker / 旧服务上，或者本地和边缘缓存着旧版本 | 在项目控制台检查路由绑定的到底是不是最新版实例，用无痕窗口强制刷新（`Cmd+Shift+R`）核实 |
| **页面能打开，`404` 却发生在某个页面或接口** | 地址改名没做兜底兼容，或接口没在静态资源前优先由 Worker 接管 | 用 Network 看准到底是哪个 URL 红了，再对照路由表核对文件名或 `run_worker_first` |

## 更新失败和回退是两件事 {#更新失败和回退是两件事}

千万不要混淆这两件事情：“**更新失败没发布成功**”，和“**已经上线发布了才发现有 Bug 需要回退**”，处理手法截然不同！

如果只是新改的代码在 GitHub 构建时报错卡死了，那旧的线上版本根本丝毫无损，安心留在原地改好再推一次就行。

可要是新版本已经顺顺利利替掉了线上的正式地址，结果你一点开发现某个核心交互崩了、或者样式彻底裂了——这时候最忌讳慌慌张张直接动手硬改线上源码再重新打包（一着急更容易二次写错）。先选最快的应急方案把服务切回上一秒正常的稳态：

| 紧急程度 | 你该选哪种回退方式 | 具体怎么动作 |
| --- | --- | --- |
| **十万火急，想 10 秒内恢复线上访问** | **Cloudflare Deployments 一键回滚 / 切换备用 Worker 路由** | 登录 Cloudflare → 进入对应 Worker/Pages 的 **Deployments** 历史列表 → 找到上一个确认健康的发布版本直接执行 **Rollback**，或者将正式域名重新挂回提前留存的备份 Worker，先让用户端瞬间止血。 |
| **线上一恢复稳定，再慢慢修好源码** | **在本地分支敲 `git revert` 撤销坏提交** | 用我们在 [Git 存档指南](/kb/skill-git-files#在自己的练习分支撤回一条提交) 学会的安全反转法，在仓库生成一条反向修复记录，跑完 `npm run docs:build` 和浏览器回归检查后再从容重新部署。 |

> **给全栈升级做一次真演习建议**：就像 XP Studio AI 从老版平滑迁移到带数据库的新版一样——永远保留原有可用的老 Worker 作为热备回滚兜底；新版先在独立的 `.workers.dev` 测试域跑通注册、登录、权限、Turnstile 之后，再切正式域名！

::: details 上线前后的两条保命检查单
1. **每次改了文章链接结构或去掉 `.html` 后缀**：一定要顺手拿几条老网址（比如带着 `.html` 的旧书签）测试一次，确认会稳稳重定向到对应页面（见 [timer.html 跳转测试](/practice/timer.html) 同理演示），别让站外搜索引擎收录和老用户收藏一夜之间变死链。
2. **绝不在未备份数据库迁移前修改正在服务中的表字段**：线上结构变更和回退脚本务必事前对齐。
:::

**延伸阅读**：[部署实战：从 GitHub 到 Cloudflare 上线](/kb/deploy-github-cloudflare) ｜ [上线测试与自动化验收流](/kb/skill-agent-mcp-test)

<details>
<summary>参考来源（核验日期：2026-12-25）</summary>

* Cloudflare Workers Custom Domains 官方文档：https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
* Cloudflare Pages Custom Domains 官方配置指南：https://developers.cloudflare.com/pages/configuration/custom-domains/
* Cloudflare Rollbacks（一键版本回滚）文档：https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/

</details>
