---
pageClass: xp-topic-page
description: 弄清从本地文件、静态构建到 Cloudflare Pages / Workers、域名绑定与回退的完整链路，一秒看穿假报错和真故障。
---

# 网站开发与部署：把作品稳稳送上互联网

> 文章读得好好的，一点登录却弹出红字 404——多半不是你代码写烂了，而是拿错了上桌的端盘。

写完网页只是把食材切好了，接下来这一步决定别人能不能通过一条公开网址顺顺利利点进来看你做出来的东西。

这里不堆吓人的运维黑话，就帮理顺四件事：文件怎么打进发布包、什么时候用纯静态托管、什么时候该开 Workers + D1 数据库，以及万一上线翻车后怎么用一分钟安全撤回。

## 按具体问题直接挑着看

- [文章能打开，为什么登录接口报 404？先看静态 Pages 与构建目录](/kb/deploy-github-cloudflare#静态知识库走-pages)
- [带用户登录、收藏和数据库同步的混合站点怎么搭 Workers？](/kb/deploy-github-cloudflare#带账户的站点看-workers)
- [看到 404 HTML 回退页、200 JSON 和 favicon 误报分别说明什么？](/kb/deploy-github-cloudflare#听懂浏览器的报错)
- [新版本上线发现有 Bug？更新失败和回退是两件完全不同的事](/kb/deploy-domain-ops#更新失败和回退是两件事)

## 按顺序通读整套上线路线

<TopicReading />

## 关联阅读专题

[需求设计与成本控制](/kb/topics/product) · [新手排错 FAQ 合集](/kb/topics/faq) · [回到全部专题总目录](/kb/)
