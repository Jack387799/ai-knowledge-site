# 环境变量与 API Key 安全

## 1. 学完能做什么

* **学习目标**：搞懂什么是 API Key 与 `.env` 环境变量，学会保护自己的大模型接口密钥，避免传到 GitHub 后被人盗刷账单。
* **适用人群**：准备调用大模型 API 或给网站接联网功能的开发者。

## 2. 通俗解释：为什么密钥绝对不能直接写进代码里？

**API Key** 就像你绑定了银行卡的“门禁卡 + 付款码”。一旦你把它直接写进网页代码并推送到公开的 GitHub 仓库，全网自动化扫描脚本可能在**几分钟内**就能抓到这串密钥，拿去疯狂刷大模型接口，造成高额账单。

**环境变量（`.env` 文件）** 的做法是：把真密钥单独锁在本地一个叫 `.env` 的文件里，代码里只写“去读环境变量里的名字”，并且**绝对不把 `.env` 传上 GitHub**。

## 3. 实际操作：保护 API Key 的 4 条铁律

<FlowSteps :steps="[
  { step: '铁律 1', title: '放进 .env 文件', desc: '在本地根目录建 .env 文件存密钥，例如 DEEPSEEK_API_KEY=你的密钥。' },
  { step: '铁律 2', title: '写进 .gitignore', desc: '在 .gitignore 里加上 .env，确保 git add . 时永远不会上传它。' },
  { step: '铁律 3', title: '只在后端读取', desc: '绝不在前端 HTML/Vue/React 页面代码里直接请求带 Key 的付费接口。' },
  { step: '铁律 4', title: '设好预算上限', desc: '在模型后台开启每月消费上限和余额告警，防止意外跑飞。' }
]" />

## 4. 典型案例：如果已经不小心把 Key 推到 GitHub 怎么办？

不要以为“删掉那一行再提交一次”就安全了——Git 历史记录里依然留着旧快照！正确做法只有 2 步：
1. **立刻去原平台（如 DeepSeek / OpenAI / 阿里云）后台吊销（Revoke / Delete）这把泄露的 Key**，并重新生成一把新的。
2. 检查 `.gitignore` 是否已包含 `.env`，再把新 Key 放回本地 `.env` 或部署平台的环境变量面板（如 Cloudflare Pages → Settings → Environment variables）。

## 5. 可复制提示词（让 AI 帮你体检有没有泄露敏感信息）

```text
请帮我检查当前整个项目目录（排除 node_modules 和 dist）：
1. 代码或 Markdown 里有没有硬编码的 API Key、Token、密码或个人隐私信息？
2. .gitignore 里是否已经正确排除了 .env 文件？
只列出检查结果和风险点，不要输出任何真实密钥内容。
```

## 6. 常见错误与解决方法

1. **错误：把 `.env` 里的真密钥截图发给别人或贴进公共论坛** → 分享教程或配置示例时，一定要改成 `.env.example`（里面只写 `API_KEY=your_key_here`）。
2. **错误：以为私有仓库（Private Repo）绝对安全** → 依然建议统一用 `.env` + 平台环境变量管理，养成规范习惯。

## 7. 下一步学习

* 下一篇：[在编程中用好 Skills、MCP、Agent 与自动化排查](/kb/skill-agent-mcp-test)

## 8. 参考来源

* GitHub 官方敏感信息防护指南（Secret Scanning）｜https://docs.github.com/en/code-security/secret-scanning ｜核验日期：2026-12-25
* Cloudflare Pages 环境变量配置文档｜https://developers.cloudflare.com/pages/configuration/build-configuration/ ｜核验日期：2026-12-25
