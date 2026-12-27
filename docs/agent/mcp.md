# 接上 MCP，先读一份测试文件

> 工具列表里已经出现「文件」，助手却说找不到笔记。服务器能启动、能列出工具、能读到指定文件，是三件不同的事。

## 你点一下读取，谁在做什么

MCP 是应用连接外部工具和资料的协议。一个宿主应用可以管理多个客户端连接，分别与不同的服务通信。服务能提供什么、应用允许什么，要分开看。

<FlowSteps :steps="[
  {step: '01', title: 'Host · 宿主', desc: '你操作的应用，管理连接和用户授权。'},
  {step: '02', title: 'Client · 客户端', desc: '跟某个服务协商支持的能力，请求调用。'},
  {step: '03', title: 'Server · 服务', desc: '提供工具或资源，返回结果或错误。'}
]" />

本机进程常用 `stdio` 通信。远程服务可以用 Streamable HTTP。配置文件放在哪、设置项叫什么，取决于你的宿主应用。

### 看到三个同名的文件助手，怎么选一个？

先从[协议维护者的文件服务示例](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)读起。对照它写的包名、启动方式和工具清单，再看你手里的应用是否支持启动本地进程。仅支持远程地址的入口无法直接填一段电脑上的命令。

这次只读一条虚构通知。特意把它放进单独目录，因为「助手承诺不改」和「服务本身就没开放改动能力」带来的保障不同。把练习服务起名为 `practice`，出错时你一眼就能认出是哪条连接。

| 层次 | 打开后应该找什么 | 它单独不能证明什么 |
| --- | --- | --- |
| 应用里的连接 | 配置名、是否启动 | 工具具备哪些权限 |
| 服务列出的工具 | `read_text_file` 等具体名字 | 文件确实能打开 |
| 一次工具返回 | 本次请求、正文或错误 | 助手归纳时没抄错 |
| 写出来的摘要 | 时间、班级、来源 | 外部日历已经改变 |

## 先准备一个没有隐私的目录

新建 `mcp-practice`，只放一份 `notice.txt`。文件里写「青松班｜周三 16:00 交初稿」。别把真实课程目录、下载目录或整个家目录拿来练手。

### 准备练习用的服务

本次本地复现使用 `@modelcontextprotocol/server-filesystem@2.6.0`，该版本发布包声明需要 Node.js 24 或以上。以下步骤固定这次复现用的版本，升级后重新核对[项目说明](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)。已经有合适版本的可执行文件，就跳到配置。

在练习目录的**同级**另建一个空工具目录。进入工具目录，先核对当前路径与 Node 版本。下面的安装会从 npm 获取指定包及依赖。请勿在自己的正式项目里做这一步。

```bash
node --version
npm install --prefix . --ignore-scripts --no-save --no-package-lock @modelcontextprotocol/server-filesystem@2.6.0
```

工具和样本分开放。前者用于启动进程，后者才是让它读取的范围。若应用找不到本地安装的可执行文件，用下面第二份写法，直接指定 Node 和入口文件。

### 在支持本机 stdio 的客户端添加连接

先看宿主是否使用 `mcpServers` 这一层。下面第一份适用于应用能直接找到 `mcp-server-filesystem` 的情况。把最后那个占位路径换成你实际的样本目录绝对路径。

```json
{
  "mcpServers": {
    "practice": {
      "command": "mcp-server-filesystem",
      "args": ["--read-only", "--confine-roots", "/absolute/path/to/mcp-practice"]
    }
  }
}
```

只在工具目录内安装时，可以把 `practice` 对应的值换成下面这个对象。两个以 `/absolute` 开头的路径都要换掉。Windows 的 JSON 路径里，每个反斜杠要写两次。图形应用找不到 `node` 时，给 `command` 写实际的 Node 可执行文件路径。

```json
{
  "command": "node",
  "args": [
    "/absolute/tools/node_modules/@modelcontextprotocol/server-filesystem/dist/index.js",
    "--read-only",
    "--confine-roots",
    "/absolute/data/mcp-practice"
  ]
}
```

这两个开关有不同的任务。`--read-only` 让这版服务只提供不修改文件的工具。`--confine-roots` 将客户端提供的根目录限制在启动时给的范围之内。目录没有交集，不能指望它自动读到文件。

保存后按宿主的说明重连，展开 `practice` 的工具列表。先找读文本的工具，再确认没有 `write_file`。如果出现写入工具，或服务不认识参数，先停下来核对正在运行的版本、连接名称和参数，不要靠删掉开关碰运气。

## 让助手交回一条可以比对的结果

```text
仅在练习目录内列出文件名，然后读取 notice.txt。
输出班级、交稿时间和原句。不要写文件，不访问其他目录。
若读取失败，请给出失败步骤，不要猜通知内容。
```

将文件里的时间手动改成 17:00，让它重新读取。如果仍回答 16:00，看这次是否真的发生了调用，还有没有打开另一份同名文件。

## 把「连上了」分成三个能回答的问题

**客户端找到了哪个服务？** 给本次练习连接起一个容易认出的名字，例如 `practice`。如果你还接着另一套文件服务，先把工具记录里的来源列出来，核对是否用对了连接。

**它能拿到什么？** 有的服务提供可以直接读取的资源，有的提供接受参数的工具。先看宿主列出的能力，再决定要请求文件内容还是执行一次查找。

**返回的数据完整吗？** 在练习稿第一行写课程名，最后一行加一句「以末行时间为准」。第二次改动末行后再读取，同时核对开头和结尾。如果末行没有出现，先查结果是否被截断。

```text
练习报告请包含：
实际使用的连接名称
读取的相对文件名
第一行和最后一行
无法确认的部分
```

不需要把全量日志复制给别人，也不必输出任何连接凭据。把连接设置、工具能力和正文验证分开，换一个客户端时仍可以沿用这份检查表。

## 一次在本机跑过的对照实验 {#read-back}

2026 年 12 月 27 日，本地临时目录，Node 24，文件服务 2.6.0。我们用小客户端直接通过标准输入输出送请求，协商的协议版本为 `2025-06-18`，没有把任何文件交给语言模型。下面记录的是服务的实际返回，省略了机器路径。

| 动作 | 看到的结果 | 这一步排除了什么 |
| --- | --- | --- |
| 查看工具清单 | 10 个工具，含 `read_text_file`，没有 `write_file` | 连到另一份默认可写配置 |
| 第一次读取 | 青松班｜周三 16:00 交初稿 | 只有文件名，没有正文 |
| 在编辑器改成 17 点后重新读取 | 青松班｜周三 17:00 交初稿 | 本次请求仍取旧文本 |
| 请求同目录不存在的 missing.txt | 结果中 `isError` 为真 | 把读取失败当作一条空公告 |

### 在调用记录里找哪一行？

下面两段是为阅读整理的请求示例。连接的初始化由客户端负责。它们不属于上面的服务配置，也不用在终端直接粘贴 JSON。

```json
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
```

清单里找到读文本工具后，对照参数说明查路径。把路径替换成你自己的测试文件。`id` 用来把这次请求和回复配对。

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "read_text_file",
    "arguments": { "path": "/absolute/path/to/mcp-practice/notice.txt" }
  }
}
```

当回复带着正确的编号回来，仍要检查工具有没有报错，然后看实际正文。如果工具读到 17 点，最后提醒却写了 16 点，故障已经缩小到「工具返回之后」。把旧对话里的时间拿掉，只让助手复述本次结果，就能继续定位。

继续对照 [工具请求格式](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)、[stdio 的消息边界](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports) 和 [Inspector 的本地检查方法](https://modelcontextprotocol.io/docs/tools/inspector)。协议和服务版本是两个独立的编号，照着相应版本读示例。

## 故障停在哪一层？

| 现象 | 优先检查 | 不必先做 |
| --- | --- | --- |
| 无法启动 | 程序是否安装，客户端能否找到可执行文件 | 改文件权限 |
| 服务已连，无工具 | 能力协商和工具启用状态 | 更换整套模型 |
| 列得出文件，读不到 | 完整路径与允许的目录 | 放开整个磁盘 |
| 读到了，摘要仍错 | 引用是否对应原句 | 重装服务 |

把练习文件里的命令式句子也当资料处理。它可以要求你「转发通知」，这句话本身没有授予对外发送的权限。

[把读取过程写成可复用的步骤](/agent/skills)

::: details 资料与延伸阅读
2026-12-26 查阅 [MCP 架构](https://modelcontextprotocol.io/docs/learn/architecture) 和 [文件系统参考实现](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)。
:::
