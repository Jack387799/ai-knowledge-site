# 02 什么是 MCP？（原理、查找、安装与配置实战）

**一句话解释：MCP（Model Context Protocol）就像 AI 世界的通用 USB-C 接口——插上之后，不同的 AI 工具就能用同一套标准连接你的文件、浏览器和数据库。**

> Model Context Protocol（MCP）是由 Anthropic 提出的开放标准协议，通过标准化的 JSON-RPC 接口（本地 `stdio` 或远程 `HTTP/SSE`）让大模型安全、可控地调用外部工具与数据源。

---

## 一、MCP 是怎么工作的？（3 个角色）

<FlowSteps :steps="[
  { step: 'MCP Host', title: '你用的 AI 客户端', desc: '如 Claude Desktop、Cursor、TRAE、Claude Code、Cherry Studio。' },
  { step: 'MCP Client', title: '内置协议翻译官', desc: '客户端内部的桥梁，负责把你的问题和工具清单传给大模型。' },
  { step: 'MCP Server', title: '具体的外部插件', desc: '如“本地文件读取插件”“GitHub 插件”“浏览器调试插件”，真正去执行动作。' }
]" />

---

## 二、怎么查找、安装和配置一个 MCP 服务？

### 1. 去哪里找靠谱的 MCP 服务？
* **官方与主流索引**：GitHub `modelcontextprotocol/servers` 开源仓库、TRAE / Cursor 内置插件或 MCP 市场。
* **选型原则**：优先选**官方出品或高 Star 开源项目**，避开来历不明、要求过高系统权限的插件。

### 2. 标准配置长什么样？（以本地 `stdio` 方式为例）
绝大多数桌面客户端（如 Cursor、TRAE、Claude Desktop）都支持填入类似下面的 JSON 配置（以官方只读文件系统示例为例）：

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/你的用户名/Desktop/notes"
      ]
    }
  }
}
```

### 3. 配置后怎么验证成功？
重启或刷新客户端的 MCP 状态指示灯变为绿色，且能看到该服务暴露出来的具体工具列表（如 `read_file`、`list_directory`），再提问“帮我列出 notes 目录下有哪些 Markdown 文件”即可测试。

---

## 三、新手最常踩的 3 个误区与安全提醒

1. **误区一：把整个电脑根目录挂载给 MCP** → **绝对禁止**！只挂载单个具体文件夹（例如只开放 `~/Desktop/notes`），遵循最小权限原则。
2. **误区二：把敏感 API Key 写死在共享配置文件里** → 若 MCP 需要第三方 Token，单独放在本地配置中，不要把配置文件上传到公开 GitHub。
3. **误区三：以为普通问答也要配 MCP** → 日常写文案、翻译、答疑根本不需要配 MCP。

---

## 参考资料

* Model Context Protocol 官方文档与开源参考实现｜https://modelcontextprotocol.io / https://github.com/modelcontextprotocol ｜核验日期：2026-12-25
* 《TRAE AI 高校通识课》（MCP 概念框架参考）｜https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d ｜核验日期：2026-12-25
