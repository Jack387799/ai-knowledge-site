# 暂停按钮坏了，怎么只撤掉那一次修改？

> 你刚写好深色主题，才发现上一轮把番茄钟的暂停弄坏了。如果把整个文件夹换回昨天的备份，今天调好的颜色也会丢。

先在图里撤一次。这里的 A、B、C 是简写，实际操作要看自己仓库里的提交编号。

<AiConceptsLab mode="git-revert" />

<figure class="xp-field">
  <a href="/images/field/restore.png" target="_blank" rel="noopener" aria-label="打开原图，提交 A 可用、B 暂停失效、C 撤销 B 后暂停恢复"><img src="/images/field/restore.png" width="1032" height="566" alt="提交 A 可用、B 暂停失效、C 撤销 B 后暂停恢复" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 站内模拟器只演示三个版本的关系，不会动你的仓库。</figcaption>
</figure>

## 真动手，做一条可以放心撤的提交

在站点项目之外新建一个**空的练习文件夹**，把<a href="/practice/timer.html" download="index.html">五秒钟源码</a>存成 `index.html`。以下练习假设你已安装 Git、配置好自己的本地提交身份。打开这个新文件夹的终端。先确认路径，尤其不要在手头的正式项目里跟着做。

```bash
git init
git add -- index.html
git diff --cached --stat
git commit -m "A: timer"
```

现在故意改坏一处。在编辑器里找到暂停按钮的绑定，把单击改成双击。右侧的函数体一行也别碰。

```diff
-document.querySelector('#pause').onclick = () => {
+document.querySelector('#pause').ondblclick = () => {
```

保存并刷新网页。点开始，再单击暂停。如果数字继续走，你就有了一份可复现的故障。回到刚才的终端。

```bash
git diff -- index.html
git add -- index.html
git commit -m "B: double click"
git status --short
git log -2 --oneline
```

确认状态没有列出意外文件，且第一条是刚才的 B。下面的 `HEAD` 指当前提交，**只在 B 确实排第一的这份练习里使用**。

```bash
git revert --no-edit HEAD
git log -3 --oneline
git diff HEAD~2 HEAD -- index.html
```

这组命令在独立练习仓库跑过一遍。最上面出现 `Revert "B: double click"`，下面依次是 B 和 A。最后一条命令没有输出。它比较了两步之前和现在的同一个文件，内容相同，历史上却多了两件事。

再开一次网页试单击。代码差异、版本历史、用户能不能按暂停，三个问题分别验完了。

| 结果和预期不同 | 优先查什么 |
| --- | --- |
| 日志只有一条 | 看第二次提交是否提示没有可提交的内容，确认编辑器保存的是本目录的文件 |
| 第一条已经是别的改动 | 停下，按下面的方法找 B 的具体编号 |
| 比较没有输出，浏览器还是坏的 | 核对地址栏中的文件名，关闭旧副本再打开刚恢复的文件 |

[对照 Git 的撤销说明](https://git-scm.com/docs/git-revert) · [查比较两个版本的写法](https://git-scm.com/docs/git-diff)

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

## 如果同一条提交里有两种改动

假设 B 既改了暂停逻辑，也做了你喜欢的颜色。整条撤销会同时撤掉两项。先不要执行撤销，试着查看 A 和 B 之间这一份文件的差异。

```bash
git log --oneline -- index.html
git diff A_COMMIT B_COMMIT -- index.html
```

把 `A_COMMIT` 和 `B_COMMIT` 换成你的两个实际编号。找出负责按钮点击的那几行，再对照当前文件，手动恢复需要的部分。此时 `git diff` 应该只出现行为变化。

### 如果还没有提交

`git revert` 需要一个已经存在的提交。未保存到历史里的工作，先保留一份副本，再把你想留和想放弃的部分分清楚。新建未跟踪文件尤其容易被忽略。

::: details 可以把哪几行交给助手看？
给出目标行为、相关函数、脱敏后的差异片段和复现步骤就够了。如果差异里含有读者资料、凭据或私人路径，先手工移除。无需交出整个仓库或本机环境文件。
:::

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
