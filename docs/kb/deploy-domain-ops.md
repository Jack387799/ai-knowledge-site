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

```text
只读核查主域、www、一个深层链接和一个接口。
按解析、证书、路由、构建版本四栏列出证据与缺口。
不要修改记录、域名绑定或发布版本。把需要授权的步骤另列。
```

[回看构建目录与 Worker 入口](/kb/deploy-github-cloudflare)

::: details 资料与延伸阅读
2026-12-26 查阅 [Pages 域名](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Workers 域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [版本回退](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)。
:::
