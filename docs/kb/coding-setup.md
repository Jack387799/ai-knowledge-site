# 第一次打开编程助手，先认清文件夹

> 助手说代码已写好，浏览器里却还是昨天的页面。先别重装软件，检查你们俩改的是不是同一份文件。

## 只给它一个练习目录

新建一个空目录 `timer-practice`。在编辑器里选择打开文件夹，或在终端进入这个目录。先不要打开整个桌面。

<FlowSteps :steps="[
  {step: '01', title: '确认范围', desc: '让助手只列当前目录的文件名。'},
  {step: '02', title: '写一行字', desc: '创建 index.html，页面只写一个不会认错的标题。'},
  {step: '03', title: '对照路径', desc: '打开文件，对比浏览器地址与编辑器路径。'}
]" />

```html
<!doctype html>
<meta charset="utf-8">
<title>我的计时练习</title>
<h1>这是练习副本 A</h1>
```

把 A 改成 B。保存后刷新浏览器，看到 B 再继续。若没看到，先确认标签页是否指向副本、编辑器有没有未保存标记。

## 选一个入口体验一轮

喜欢在编辑器里看文件，可以练 [TRAE 点名器](/kb/tool-trae) 或 [Cursor 简介卡](/kb/tool-cursor)。如果用终端，试 [Codex 深色切换](/kb/tool-codex) 或 [Claude Code 查链接](/kb/tool-claude-code)。

第一次使用先查官方安装说明和当前账户权限。系统找不到命令，先重新打开终端查安装位置；打开后看不到文件，优先检查项目目录。

## 哪些规则值得写进仓库？

项目脚本、允许动的目录和验收命令会反复用到，可以放在项目说明里。不同工具读取规则的位置不同。第一次让它复述生效的约束，核对后再要求修改。

```markdown
# 项目协作规则

1. 全程使用简体中文回复我，解释步骤时尽量通俗。
2. 每次改动代码前，先用 3 句话说明你要改哪些文件、为什么要改。
3. 未经我同意，不要删除原有注释或无关页面的内容。
4. 优先用最简单、零复杂依赖的方式实现功能，确保电脑和手机端都能正常显示。
5. 修改完成后，告诉我怎么打开或运行命令来验收效果。
```

## 存下能打开的版本

如果练习目录还没启用 Git，可以在这个目录运行 `git init`。已有仓库直接查状态。在暂存之前先确认没有私人文件。

```bash
git status --short
git add -- index.html
git diff --cached
```

确认只包含练习页面，再提交这份快照。后面做 [第一个计时器](/kb/02-quick-start) 时，每改好一件事就可以照这个办法留一份记录。

::: details 资料与延伸阅读
[Git 暂存操作](https://git-scm.com/docs/git-add) · [Codex 项目说明](https://developers.openai.com/codex/guides/agents-md/) · [Claude Code 项目说明](https://code.claude.com/docs/en/memory) · 2026-12-26 查阅。
:::
