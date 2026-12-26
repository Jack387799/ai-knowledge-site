# 零基础 AI 学习路线 {#_02-零基础-ai-学习路线}

> 只给自己一个晚上，先完成一件能亲手核对的小事。下次回来，沿着同一条路线接着学。

## 今晚先试一道题 {#用一份材料走完四步}

假设你收到一条群消息。「周三老师建议周五交初稿，时间等班长确认。小林答应今天发提纲。」

```text
把下面的消息整理成一份待办。
把承诺和提议分开，每项附上原句。
材料如下
周三老师建议周五交初稿，时间等班长确认。
小林答应今天发提纲。
```

先自己圈出「建议」「等确认」「答应」三个词，再去对照回答。能把提议和承诺分开，就找到了第一条可以验证的标准。

::: details 看看容易错在哪里
小林答应今天发提纲。周五交初稿仍是提议。如果要写进日历，还需要知道消息发出的日期，以及班长最后确认的时间。

把「时间等班长确认」换成「班长已确认周五 16 点交」。再问一遍，观察哪些字段应该变化，哪些应该保留。
:::

<div id="_4-阶段学习路线图"></div>

## 从六条路线中挑一条 {#每阶段推荐阅读清单}

每条路线都列出了实际阅读顺序。你可以直接打开感兴趣的一篇，也可以到[个人学习中心](/account/?tab=learning)查看自己已经完成了哪些练习。

<script setup>
import { LEARNING_PATHS } from '../.vitepress/theme/lib/learningPaths'

// Preserve incoming links to the original four stages.
const previousAnchors = {
  basics: '阶段-1-建立认知-第-1-天',
  tools: '阶段-2-选定主力工具-第-2-天',
  prompts: '阶段-3-掌握提问与工作流-第-3-4-天',
  coding: '阶段-4-场景提效-第-5-天起'
}
</script>

<section v-for="path in LEARNING_PATHS" :key="path.key" :id="previousAnchors[path.key] || path.key" class="xp-reading-route">
  <h3 :id="'path-' + path.key">{{ path.title }}</h3>
  <p>{{ path.goal }}</p>
  <ol>
    <li v-for="item in path.items" :key="item.id"><a :href="item.url">{{ item.title }}</a></li>
  </ol>
</section>

## 读完之后，留一道新题 {#给自学者最实在的-3-条建议}

换一份材料，关掉答案再试一遍。学表格就换一行有缺失值的数据，学数学就换一个区间，学编程就试一次重复点击。

[把练习加入计划](/edu/study-planner) · [按专题浏览知识库](/kb/) · [遇到问题时查这里](/kb/topics/faq)
