# 暂停按钮坏了，怎么只撤掉那一次修改？

> 你刚写好深色主题，才发现上一轮把番茄钟的暂停弄坏了。如果把整个文件夹换回昨天的备份，今天调好的颜色也会丢。

先在图里撤一次。这里的 A、B、C 是简写，实际操作要看自己仓库里的提交编号。

<AiConceptsLab mode="git-revert" />

## 看看修改现在在哪一层

<FlowSteps :steps="[
  {step:'工作区',title:'手里这份文件',desc:'git diff 看还没有暂存的行。'},
  {step:'暂存区',title:'下一份快照的候选',desc:'git diff --cached 检查准备提交的改动。'},
  {step:'本地历史',title:'有编号的快照',desc:'git log 查看提交。推送是另一件事。'}
]" />

Git 负责记录项目历史。GitHub 可以托管仓库，但一次本地提交不会自己跑到 GitHub。站点是否随推送发布，还要看接入的构建服务和分支设置。

在项目根目录打开终端，从只读检查开始。

```bash
git status --short --branch
git diff --stat
git diff --cached --stat
git log -5 --oneline
```

看到 `??` 是尚未跟踪的文件，普通 `git diff` 看不到其内容。碰到 `not a git repository` 先确认当前目录，别在陌生目录里顺手初始化另一个仓库。

## 给能运行的版本存档

在独立练习仓库里，把一次改动缩到一个目的。例如只修暂停按钮，不动颜色。先确认没有别人已经暂存的文件。

```bash
git switch -c practice/fix-pause
git add -- index.html
git diff --cached
```

读完差异，确认只有要存的内容，再执行 `git commit -m "fix: pause the timer once"`。如果同一个文件混着两件事，用 `git add -p` 分块查看，遇到不懂的块先跳过。

## 在自己的练习分支撤回一条提交

工作区干净、已确认目标是普通提交时，先用 `git show` 看它到底做了什么。以下命令里的 `BAD_COMMIT` 要换成真实编号。

```bash
git show --stat BAD_COMMIT
git show BAD_COMMIT -- index.html
```

确认只需要撤那一次，再运行 `git revert BAD_COMMIT`。它尝试生成反向修改并新增一条记录。之后的提交仍在，但如果两次碰了同一行，Git 可能需要你解决冲突。

遇到冲突先看 `git status`。不确定该保留哪段，且这次撤销仍在进行中，可以用 `git revert --abort` 退出本次操作。不要把合并提交或未保存的改动照搬进这个练习。

## 回来查两件事

重新打开页面，暂停后等两秒。再切深色，检查今天做的颜色还在。只做第一项就看不出有没有误伤。

```text
先只读检查分支、工作区、暂存区和最近五次提交。
我的目标是恢复【按钮行为】，保留【后续修改】。
请指出可能相关的提交、涉及文件和冲突风险。
未经确认，不修改文件、不提交、不推送。
```

[接着写一份项目规则](/kb/skill-prd-rules) · [看发布前的检查](/kb/deploy-github-cloudflare)

::: details Git 命令依据
[git add](https://git-scm.com/docs/git-add) · [git revert](https://git-scm.com/docs/git-revert)
:::
