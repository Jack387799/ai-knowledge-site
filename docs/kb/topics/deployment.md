---
pageClass: xp-topic-page
description: 弄清从本机文件到公开网址的每一步，定位网页和接口故障。
---

# 网站开发与部署

> 首页能打开，为什么登录还报 404？

浏览器请求首页时，可以直接拿到构建好的 HTML。点击登录后会再向接口发请求。

如果只启动了静态预览，就可能出现文章读得好好的，接口却找不到的情况。先在网络面板里找到失败的那条路径。

## 按问题直达

- [静态站点看 Pages 的构建目录](/kb/deploy-github-cloudflare#静态知识库走-pages)
- [带账户的站点看 Workers 的接口分工](/kb/deploy-github-cloudflare#带账户的站点看-workers)
- [状态码和返回内容分别说明什么？](/kb/deploy-github-cloudflare#听懂浏览器的报错)
- [更新失败后应该检查什么？](/kb/deploy-domain-ops#更新失败和回退是两件事)

## 按顺序阅读

<TopicReading />

## 相关专题

[需求设计与成本估算](/kb/topics/product) · [新手答疑与故障排查](/kb/topics/faq) · [全部专题](/kb/)
