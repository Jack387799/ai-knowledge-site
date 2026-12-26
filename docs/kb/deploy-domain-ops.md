# 绑定域名后，为什么首页能开，文章打不开？

> 首页出来了，收藏夹里的旧文章却报 404。先把域名、证书、页面路由分开验证，没必要把所有 DNS 记录重新配一遍。

## 写下你准备提供的三个地址

列出主域名、带 www 的地址和一篇能独立访问的文章。确定哪个地址作为主要入口，另一个是否需要跳转。若有邮箱，提前向维护者核对相关记录，别把它们当作多余内容清掉。

<FlowSteps :steps="[
  {step: '01', title: '解析', desc: '先用服务提供的预览地址验证构建，再看域名解析。'},
  {step: '02', title: '证书', desc: '核对浏览器访问的主机名与证书覆盖范围。'},
  {step: '03', title: '路由', desc: '把文章地址粘进新的标签页，直接刷新。'}
]" />

## Pages 和 Workers 选对入口

对 Pages 项目，先在项目的 Custom domains 添加目标主机名，再按提示设置 DNS。根域与子域的接入条件不同，已有服务的域名先和维护者确认切换计划。

对 Worker，在 Workers & Pages 选中目标 Worker，查 Settings 的 Domains & Routes。仓库若已经用 Wrangler 管理自定义域名，先核对代码与控制台是否一致。改动会影响真实流量。

### 域名后面的斜杠，归谁管？

拿 `https://notes.example.com/kb/02-quick-start` 当纸面例子。先把地址拆成三截。

| 这一截 | 先问谁 | 这一步能回答的问题 |
| --- | --- | --- |
| `https` | 浏览器与提供连接的服务 | 连接是否安全，证书是否覆盖访问的主机名 |
| `notes.example.com` | DNS 和托管端的域名绑定 | 请求准备送往哪里，哪个项目接收这个主机名 |
| `/kb/02-quick-start` | 接收请求的程序和静态资源服务 | 返回哪一篇文章，是否要改写或跳转 |

一位同学能打开同一域名的首页，紧接着访问内页却收到 404。DNS 在这两次访问中面对的是同一个名字。先看第二次请求最终到了哪个主机和路径，比重新设置整份 DNS 更快。

### 根域和子域怎样填，先看项目类型

| 你已有的项目 | 控制台里要核对的关系 |
| --- | --- |
| Pages，用 `example.com` 作为根域 | 对照官方根域接入要求，确认区域和名称服务器交给谁管理 |
| Pages，用 `notes.example.com` 这个子域 | 先在项目里关联目标域名。外部 DNS 的 CNAME 目标通常是该项目的 `<项目名>.pages.dev`，不带协议与路径 |
| Worker 自己处理整个主机名 | 查看该 Worker 绑定的自定义域名与证书状态 |
| 现有站点只有特定路径交给 Worker | 先找对应的路由和程序入口，不要照搬整站自定义域名的方案 |

先在纸上写出「目前由谁处理」与「计划由谁处理」。根域、www、邮箱等已有服务要各自核对。把整套名称服务器换掉会影响其他记录，未经维护者确认不要操作。

## 同一个文件，怎么会留下两条请求？

<a href="/practice/timer.html" target="_blank" rel="noopener">打开计时器</a>，准备好浏览器的网络面板。在地址栏重新输入这个练习的完整路径 `/practice/timer.html`。如果面板在跳转时自动清空，可以勾选「保留日志 / Preserve log」，然后再试一次。

<figure class="xp-field">
  <a href="/images/field/eng-redirect.png" target="_blank" rel="noopener" aria-label="打开原图，浏览器发出 timer.html 请求得到 307，随后访问 timer 得到 200"><img src="/images/field/eng-redirect.png" width="1320" height="417" alt="浏览器发出 timer.html 请求得到 307，随后访问 timer 得到 200" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 本地 Worker 的一次真实导航。顺着第二行的 Initiator 往前看，能找到第一行。</figcaption>
</figure>

点第一行「标头 / Headers」，留意响应头中的 `Location`。它告诉浏览器下一步去哪。再看第二行的最终地址和正文。要是已经能启动计时器，这条跳转就完成了它的工作。

这次拿两套本地服务做了对照。数据只代表这份站点配置。

| 输入地址的路径 | 静态预览 | Worker 静态资源 |
| --- | --- | --- |
| `/practice/timer.html` | 直接 200 | 307 到 `/practice/timer`，最终 200 |
| `/kb/02-quick-start.html` | 直接 200 | 307 到 `/kb/02-quick-start`，最终 200 |

这件事对旧书签特别重要。假如你只测了菜单里的短地址，可能没发现同学去年收藏的是带 `.html` 的版本。两种都验一次。若原地址还带章节定位，顺手确认最终停在正确的小节。

### 什么样的跳转值得警惕？

一条地址跳到另一条，最终拿到正文，和两条地址把读者来回推，是两种情况。下面只是用来练习找循环的例子。

```text
① /practice/timer.html   → /practice/timer
② /practice/timer        → /practice/timer.html
③ /practice/timer.html   → /practice/timer
```

第三行和第一行完全相同。这时分别查哪一层在去后缀、哪一层在加后缀。也要留意主机名是否在带 www 和不带 www 之间来回变化。弄清冲突规则所在，再由维护者决定保留哪一条。

[Worker 静态文件的 HTML 路径规则](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) · [307 的响应含义](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/307)

## 出问题先写一条观察

| 看到的现象 | 首先核对 | 继续看 |
| --- | --- | --- |
| 所有路径都无法解析 | 拼写和 DNS 状态 | 权威 DNS 是否正确 |
| 浏览器警告证书问题 | 实际访问的主机名 | 证书状态和覆盖范围 |
| 首页正常，文章刷新 404 | 构建产物相对路径 | cleanUrls 与 HTML 处理规则 |
| 网页正常，接口返回 HTML | 请求目标和响应头 | Worker 路由优先级 |

在 Network 里保留失败请求的路径、状态码和时间，截图前遮去账号和请求凭据。证书警告未解决前不要继续输入登录信息。

## 更新失败和回退是两件事

先查部署记录里当前生效的提交。新构建失败，旧页面可能仍然在工作。核对线上版本后再决定是否需要回退。

如果新版本已经影响读者，先查对应项目的部署历史，确认可用的前一版和数据兼容性。代码回退不会跟着还原数据库写入。涉及数据结构的变更需要单独制定恢复方案。

### 先写回退卡，再讨论是否执行

把下表当成准备交班时的记录。不要只发一句「回到昨天的版本」。

| 必须说得清 | 怎么查 |
| --- | --- |
| 哪次发布影响了读者 | 对照正在提供服务的部署编号、时间与提交 |
| 上次可用的是哪一版 | 找到有真实验证记录的版本，核对它的预览内容 |
| 回退能否覆盖故障 | 若只是域名绑定有误，换代码版本可能毫无帮助 |
| 哪些内容不能跟着回退 | 新写入的数据、独立配置、第三方服务状态要另查 |
| 谁可以执行 | 由有权限的维护者确认环境、影响范围和具体动作 |
| 恢复之后要看什么 | 首页、旧书签、新链接、图片和适用的健康检查各测一遍 |

只写文章的 Pages 项目可以先看[可用的生产部署记录](https://developers.cloudflare.com/pages/configuration/rollbacks/)。带 Worker、数据库和其他绑定的应用，还得核实旧代码是否能读取现有数据。仅凭「上一次是绿色」不能回答这个问题。

```text
只读核查主域、www、一个深层链接和一个接口。
按解析、证书、路由、构建版本四栏列出证据与缺口。
不要修改记录、域名绑定或发布版本。把需要授权的步骤另列。
```

[回看构建目录与 Worker 入口](/kb/deploy-github-cloudflare)

::: details 资料与延伸阅读
2026-12-26 查阅 [Pages 域名](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Workers 域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [版本回退](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)。
:::
