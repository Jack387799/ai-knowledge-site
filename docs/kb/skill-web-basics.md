# HTML、CSS、JavaScript 基础认知（AI 协作视角）

> 按钮能看见，也能变色，点了却没反应。你已经找到了区分 HTML、CSS 和 JavaScript 的好例子。

## 从一个按钮找三份证据

先在 Elements 面板找到按钮，核对 id；再看 Styles 中控制颜色的规则；最后回源码搜这个 id，查点击事件。

若元素已经存在，控制台却提示读取空值，检查脚本运行时按钮是否已经生成，以及名字的大小写。

## 两个重置按钮，为什么一个真的会暂停？

<a href="/practice/two-resets.html" target="_blank" rel="noopener">打开故障版</a>。点开始，看到 `00:03` 时点第一个「重置」。等一拍。再点右边那个。

有意思的地方在于，第一个按钮的名字错了，行为却恰好是我们想保留的。试着把页面拆开看。

### 先找写着「重置」的两行

在桌面 Chrome 里右键点中间那个按钮，选「检查」。在「元素 / Elements」面板中找到被选中的行。展开它的父节点，看看旁边是谁。

```html
<button id="start">开始</button>
<button id="pause">重置</button>
<button id="reset">重置</button>
```

<figure class="xp-field">
  <a href="/images/field/eng-inspect.png" target="_blank" rel="noopener" aria-label="打开原图，Chrome 元素面板搜出 pause 按钮，文字与下一行 reset 一样都是重置"><img src="/images/field/eng-inspect.png" width="1320" height="930" alt="Chrome 元素面板搜出 pause 按钮，文字与下一行 reset 一样都是重置" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 在元素面板中搜索 #pause。右侧的 button 样式说明，三颗按钮还共用同一份外观。</figcaption>
</figure>

尖括号中间的字给使用者看。`id` 给脚本和样式定位元素。点第一个「重置」时，代码可以通过 `#pause` 找到它，不必在两个相同的汉字串里猜。

试着双击第一个「重置」的文字，临时把它改成「留在这里」，按回车。这个标签页马上变了。刷新后文字又会回来。你刚才改动的是正在显示的页面，下载到本地的源码没有变化。

### 用一条样式照亮目标

<a href="/practice/two-resets.html" download="index.html">下载这一份 HTML</a>，用文本编辑器打开。找到 `</style>`，在它前一行加入下面这条。保存后双击打开本地文件。

```css
#pause {
  outline: 3px solid #2563eb;
  outline-offset: 3px;
}
```

蓝框应该只套住中间的按钮。先试一次暂停，确认蓝框没有改变计时行为。再把 `#pause` 换成 `button`，观察蓝框怎么变。

| 选择器 | 选中了谁 |
| --- | --- |
| `#pause` | 编号为 pause 的那个元素 |
| `button` | 页面里所有按钮 |
| `button:disabled` | 此刻不可用的按钮，开始计时后留意第一颗 |

这条蓝框适合定位。正式页面仍要保留清晰的键盘焦点提示，别让一圈常亮的边线冒充焦点。

### 顺着编号找到最后一个动作

在同一个文件里搜 `'#pause'`，会遇到下面的脚本。

```js
document.querySelector('#pause').onclick = () => {
  if (timer !== null) tick()
  stop()
}
```

把它读成一句话。点击这个按钮时，如果计时器还在运行，先按当前时刻重算余量，再结束定时更新。接着搜 `function stop`，你会看到程序还把开始按钮恢复成可点击状态。

现在回头改 HTML，把中间按钮的文字改成「暂停」，保留它的编号。用 Tab 移动到按钮，再按空格，看看能否用键盘操作。最后和<a href="/practice/timer.html" target="_blank" rel="noopener">正常版</a>对照。

### 再制造一次能看得懂的红字

只在练习副本里把 HTML 的 `id="pause"` 暂改成 `id="paus"`，保持脚本原样。刷新后打开「控制台 / Console」，找第一条和 `null`、`onclick` 有关的报错。

定位器没有找到对应元素，得到一个空值。接着程序试图在空值上设置点击动作，执行就在这里中断了。排在后面的重置绑定也可能没机会执行。一处拼写错误会让两颗按钮一起失效。

把字母 e 补回去，保存、刷新，重试两颗按钮。现在你有了一份能写给助手的描述，包含出错前后的唯一改动、第一条报错和复测结果。

[对照 Chrome 的元素检查说明](https://developer.chrome.com/docs/devtools/dom) · [样式检查](https://developer.chrome.com/docs/devtools/css) · [MDN 对 querySelector 的说明](https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelector)

## 盖房子的 3 个工种

| 技术 | 盖房子类比 | 在网页里负责什么 | 你找 AI 改效果时怎么说 |
| :--- | :--- | :--- | :--- |
| **HTML** | **毛坯骨架** | 标题、段落、按钮、图片、表格在哪里 | “在顶部加一个搜索框” |
| **CSS** | **室内装修** | 颜色、字体大小、圆角、间距、手机端排几列 | “卡片圆角改大一点，手机上改成单列” |
| **JavaScript (JS)** | **水电开关** | 点按钮倒计时、筛选卡片、保存数据到浏览器 | “点击复制按钮后显示‘已复制 ✓’” |

## 怎么借 AI 精准定位要改哪一层？

下面是第一轮检查的起点。框架可能用脚本生成文字，透明遮罩也可能拦住点击。先取证，再决定改哪一层。

1. **文字错了 / 少了个按钮** → 让它改 **HTML 结构**。
2. **颜色丑 / 手机端字挤在一起** → 让它改 **CSS 样式**（特别是媒体查询或 Grid 布局）。
3. **按钮点下去没反应 / 数据刷新没了** → 让它改 **JS 交互逻辑**（或按 `F12` 看 Console 红字报错）。

## 改按钮样式不动逻辑

<ChatCompare
  bad-prompt="这个页面不好看，帮我重新写一下。"
  bad-result="AI 把整个 HTML、CSS、JS 全重写了一遍，原来好用的倒计时按钮也被改坏了。"
  good-prompt="功能逻辑不要动，只修改 CSS 样式：把主按钮改成圆角 999px、悬停时稍微上浮 2px，并确保在手机 375px 宽度下文字不换行。"
  good-result="AI 只精准调整几行 CSS，原有全部功能完好无损。"
/>

## 可以这样问

```text
请帮我修改当前网页的【外观样式 / 交互逻辑】：
- 明确范围：只调整【CSS 样式 / JS 点击事件】，不要改动其他正常代码
- 具体要求：【例如：把工具卡片在电脑端改成 3 列，手机端自动变成 1 列】
```

## 遇到问题先查哪里

1. **错误：把“样式丑”说成“功能有问题”** → 先说清是“长得不好看”还是“点不动”，AI 改得更准。
2. **错误：不敢打开浏览器 `F12` 开发者工具** → 你不需要看懂所有代码，只要学会看 `Console` 里的红字报错和用左上角箭头点选页面元素看大小。

## 接下来可以试

* [前端、后端与数据库的区别](/kb/skill-architecture)

::: details 参考资料

* 《TRAE AI 高校通识课》（模块 D2 三层结构认知参考）｜https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d ｜核验日期：2026-12-25
* MDN Web Docs 基础概念｜https://developer.mozilla.org/zh-CN/docs/Learn ｜核验日期：2026-12-25
:::
