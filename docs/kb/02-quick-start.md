# 第一个网页，做个能暂停的番茄钟

> 连点两下开始，秒数就跑得飞快。这个小毛病很适合当第一课。你可以亲手抓住它，告诉 AI 怎么改，再自己证明它改对了。

先把计时缩到 **5 秒**。验证一轮只要数五下，做完再调回 25 分钟。第一版只关心三个动作。

<FlowSteps :steps="[
  {step:'开始',title:'只跑一个计时器',desc:'再点一次，数字不会跳着走。'},
  {step:'暂停',title:'时间留在原地',desc:'等两秒，再开始，接着剩余时间走。'},
  {step:'重置',title:'回到开头',desc:'显示 00:05，不会自行开始。'}
]" />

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

## 把五秒钟改成自己的工具

把 `duration` 的值改成 `25 * 60 * 1000`。刷新后核对初始值是 `25:00`。保留一份五秒版，后面加休息模式时还用得上。

想记住今日完成次数，先确定**什么算一次**。只有专注计时自然归零才计数，暂停、重置、休息都不计。直接打开本机文件时，浏览器对存储的处理有差异，别把刷新后一定保留当成承诺。

[下一步，把功能拆成几个可验证的版本](/kb/coding-vibe-core) · [完整路线](/kb/coding-roadmap)

::: details 计时和存储的浏览器文档
[定时器回调](https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval) · [本地文件的存储限制](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
:::
