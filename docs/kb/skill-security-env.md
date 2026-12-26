# 放进环境变量，为什么网页里仍能看见？

> 你把一段配置从源码移到了本机文件，但构建时又把它塞回了浏览器脚本。判断一项配置能不能公开，关键要看最后由谁读取。

## 顺着请求走一遍

<FlowSteps :steps="[
  {step: '01', title: '浏览器', desc: '只能拿到可公开的配置和必要的业务结果。'},
  {step: '02', title: '服务端', desc: '验证请求，在受控环境读取外部服务需要的凭据。'},
  {step: '03', title: '外部服务', desc: '限定用途和权限，监测异常调用。'}
]" />

Vite 默认把带 `VITE_` 前缀的环境变量暴露给客户端代码。即使文件没有进入 Git，打包进前端的值仍可被读到。公开的站点标识可以放在客户端，私有凭据不能。

## 本机开发时分开三份东西

| 内容 | 放在哪里 | 检查方式 |
| --- | --- | --- |
| 参数说明 | 示例文件 | 只列名称、用途，不含真实值 |
| 本机私有值 | 本机开发环境 | 确认没有被跟踪 |
| 线上私有值 | 部署平台的秘密存储 | 查看绑定是否存在，不展示内容 |

在 Cloudflare Worker 项目里，本机开发可以使用受忽略的 `.dev.vars`。普通静态网页没有安全保存服务端凭据的位置。离线计算能解决的需求，就先不接付费接口。

```bash
git check-ignore .dev.vars .env
git ls-files -- .dev.vars .env
git diff --cached --name-only
```

第一条看忽略规则是否覆盖文件，第二条看它是否已经进入跟踪。结果只显示文件名。新加忽略规则不会让历史提交消失。

## 如果已经公开了怎么办？

立即通过服务提供方撤销或轮换受影响的凭据，按组织流程告知维护者，检查使用记录和费用。再评估相关副本、日志与历史提交。不要把凭据贴进聊天、问题单或演示录像里。

```text
请只读检查客户端与服务端配置边界。
只报告路径、变量名和风险类别，不输出值，也不读取本机秘密文件。
列出哪些配置会随构建进入公开页面，哪些需要服务端绑定。
```

[给练习项目列预算](/kb/coding-safety-cost) · [理解前后端分工](/kb/skill-architecture)

::: details 资料与延伸阅读
2026-12-26 查阅 [Vite 环境变量](https://vite.dev/guide/env-and-mode) · [Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [GitHub 凭据泄露处理](https://docs.github.com/en/code-security/secret-scanning/working-with-secret-scanning-and-push-protection/remediating-a-leaked-secret)。
:::
