# 动手做一个番茄钟

> 连点两下开始，秒数就跑得飞快。这个小毛病很适合当第一课。你可以亲手抓住它，告诉 AI 怎么改，再自己证明它改对了。

先把计时缩到 **5 秒**。验证一轮只要数五下，做完再调回 25 分钟。第一版只关心三个动作。

<FlowSteps :steps="[
  {step:'开始',title:'只跑一个计时器',desc:'再点一次，数字不会跳着走。'},
  {step:'暂停',title:'时间留在原地',desc:'等两秒，再开始，接着剩余时间走。'},
  {step:'重置',title:'回到开头',desc:'显示 00:05，不会自行开始。'}
]" />

## 先跑一回，看七秒怎么变成五秒

<a href="/practice/timer.html" target="_blank" rel="noopener">在浏览器里打开成品</a>，点「开始」。看到 `00:03` 就暂停，数两拍，点「开始」继续。想跟着改，可以<a href="/practice/timer.html" download="timer.html">下载单文件源码</a>。

<figure class="xp-field">
  <a href="/images/field/timer.png" target="_blank" rel="noopener" aria-label="打开原图，开始、暂停、重置三个按钮，暂停时显示三秒"><img src="/images/field/timer.png" width="726" height="405" alt="开始、暂停、重置三个按钮，暂停时显示三秒" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 暂停之后，「开始」已经可以再点。按下去应该从剩下的时间继续。</figcaption>
</figure>

再做一遍，这回拿手机上的秒表从头计到尾。你会发现屏幕上的五秒走了大约七秒。多出来的两秒恰好是你主动停下来的时间。

<figure class="xp-field">
  <a href="/images/field/timer-map.svg" target="_blank" rel="noopener" aria-label="打开原图，倒计时先走两秒，暂停两秒，再走三秒，累计只扣五秒"><img src="/images/field/timer-map.svg" width="760" height="434" alt="倒计时先走两秒，暂停两秒，再走三秒，累计只扣五秒" loading="lazy" decoding="async" /></a>
  <figcaption>原创图解 · 两段绿色才计入专注时间。图中用的是正好停在整秒的例子。</figcaption>
</figure>

有个小陷阱。屏幕写着 3，内部可能只剩 2.3 秒。每次暂停都把屏幕上的整数存回去，你就能靠反复点暂停「续命」。下面的实现把毫秒留给程序，把整数秒留给眼睛。

## 给自己的桌面添一个文件

新建文件夹 `my-timer`，用纯文本编辑器打开它，创建 `index.html`。确认文件名末尾没有多出来的 `.txt`。

把下面这段发给你惯用的对话工具。代码块外的解释不需要复制到文件里。

```text
请写一个能离线运行的专注计时器，只交付一个完整的 index.html。
第一版默认 5 秒，显示 mm:ss。按钮依次为开始、暂停、重置。
正在运行时禁止重复开始；暂停保留剩余时间；重置后停住。
切出标签页再回来，按实际经过时间计算。到零停止，不显示负数。
不访问网络，不申请权限，不加载外部脚本。
先给出三个手测步骤，随后用一个 html 代码块给出完整文件。
```

保存后双击文件。若浏览器显示一页尖括号，先查后缀和编辑器的纯文本模式。如果第一行出现三个反引号，说明把 Markdown 围栏一起粘进去了。

## 拿这份短代码当对照

只想先看到结果，可以把这一份直接保存到空文件里。它故意没有配色和声音，方便你找到每个动作。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>五秒钟实验</title>
<style>
  body { text-align:center; padding:15vh 0; font-family:system-ui }
  output { display:block; font-size:4rem; font-variant-numeric:tabular-nums }
  button { padding:12px 20px; font-size:1rem }
</style>
<output>00:05</output>
<button id="start">开始</button>
<button id="pause">暂停</button>
<button id="reset">重置</button>
<script>
  const duration = 5000
  const screenTime = document.querySelector('output')
  const startButton = document.querySelector('#start')
  let left = duration, end = 0, timer = null
  const two = n => String(n).padStart(2, '0')
  function paint() {
    const s = Math.ceil(left / 1000)
    screenTime.textContent = two(Math.floor(s / 60)) + ':' + two(s % 60)
  }
  function stop() {
    clearInterval(timer)
    timer = null
    startButton.disabled = false
  }
  function tick() {
    left = Math.max(0, end - Date.now())
    paint()
    if (!left) stop()
  }
  startButton.onclick = () => {
    if (timer !== null) return
    if (!left) left = duration
    end = Date.now() + left
    startButton.disabled = true
    timer = setInterval(tick, 100)
    paint()
  }
  document.querySelector('#pause').onclick = () => {
    if (timer !== null) tick()
    stop()
  }
  document.querySelector('#reset').onclick = () => {
    stop()
    left = duration
    paint()
  }
  paint()
</script>
</html>
```

`end` 记下预计结束的时刻。浏览器忙到隔了两秒才刷新一次，屏幕上的剩余时间仍按截止时刻重新计算。这个简化例子假定系统时钟没有被手动调整。

## 找出第一个坏掉的动作

| 亲手试 | 应该看到 | 如果不对，先检查 |
| --- | --- | --- |
| 连点开始 | 仍约五秒走完 | 创建计时器前是否判断已经在运行 |
| 数两秒再暂停 | 等待期间数字不动 | 暂停是否取消定时器、保存余量 |
| 开始后立即重置 | 00:05 保持不动 | 旧定时器是否仍在更新数字 |
| 走完又按开始 | 可以从头再跑 | 到零时是否解除禁用 |

如果页面毫无反应，在浏览器的开发者工具里打开 Console，先看第一条红字所在的文件和行号。分享前移除本机用户名、私人路径和任何凭据。

<ChatCompare bad-prompt="这个网页有问题，帮我重写。" bad-result="一份新页面，原来的暂停逻辑也被换掉了。" good-prompt="五秒版，开始两秒后点重置，下一秒显示 00:02。请只检查旧计时器在哪里停止，给一处最小修改和复测步骤。" good-result="先在重置入口调用 stop，再恢复时长。重置后等六秒，数字应保持 00:05。" />

### 读懂最值钱的三行

把浏览器想成一位忙碌的值班员。你让他每隔一小会儿看一次表，他很可能迟到。你希望他回来时做一道减法。

```js
end = Date.now() + left
// 等到下一次更新时
left = Math.max(0, end - Date.now())
const s = Math.ceil(left / 1000)
```

假设现在是第 10 000 毫秒，余量是 5 000，那么截止时刻就是 15 000。值班员忙到 12 700 才回来，余量应当是 2 300，显示 3 秒。即便下一眼已经是 15 200，也只会显示 0。

点暂停时先补算一次余量，继续时再算一个新的截止时刻。如果还沿用旧截止时刻，去接杯水的工夫，五秒全扣完了。

### 给它一条能复现的故障报告

在**副本**里做一次故意破坏。找到重置按钮的点击函数，暂时注释掉里面的 `stop()`，保存后刷新。点开始，等数字跳到 3，按重置。

你可能只看到五秒闪了一下，又变回三秒。旧的回调还在，它照着上一次的截止时刻把你刚写的五秒覆盖了。写给助手的消息里，把「闪一下」这个细节留下。

```text
文件是单页 index.html，默认 5000 毫秒。
开始后等到 00:03，按重置。短暂出现 00:05，又继续减少。
不按开始直接点重置时正常。
请沿着两次写入 output 的顺序解释，先给出原因，再给一行修复。
修完后我会等六秒，再检查是否仍为 00:05。
```

把注释去掉，重跑一次。理解这次故障后，你就能解释为什么「页面刚加载看起来没问题」远远不够。

## 把五秒钟改成自己的工具

把 `duration` 的值改成 `25 * 60 * 1000`。刷新后核对初始值是 `25:00`。保留一份五秒版，后面加休息模式时还用得上。

想记住今日完成次数，先确定**什么算一次**。只有专注计时自然归零才计数，暂停、重置、休息都不计。直接打开本机文件时，浏览器对存储的处理有差异，别把刷新后一定保留当成承诺。

### 要交给同桌试用，先把答案藏起来

把做好的五秒版给一个没看过代码的人。只说「请你从五秒开始，停在中间，等我说继续再走完」。别解释按钮位置，记下他第一次停下来的地方。

| 同桌说的话 | 可能要改什么 | 下一次怎么试 |
| --- | --- | --- |
| 暂停后，哪里可以继续？ | 暂停态把「开始」改成「继续」 | 还能不能分清继续与从头开始 |
| 我重置了，怎么还不走？ | 说明重置会停在初始值 | 让对方分别演示重置和重新开一轮 |
| 怎么知道这轮算完成了？ | 只在自然归零时显示完成提示 | 暂停、手动重置都不能误报 |

表里的话是访谈练习题。你真正听到哪句就记哪句。若三步都能独立做完，暂时保留现在的界面，把时间拿来测一次切后台。

准备继续做休息模式时，先保留能用的这一版。用[本地 Git 演练](/kb/skill-git-files)试试如何只撤掉一次坏改动。

[下一步，把功能拆成几个可验证的版本](/kb/coding-vibe-core) · [完整路线](/kb/coding-roadmap)

::: details 计时和存储的浏览器文档
[定时器回调](https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval) · [本地文件的存储限制](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
:::
