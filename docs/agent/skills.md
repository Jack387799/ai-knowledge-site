# 03 什么是 Agent Skills？（目录结构、编写规范与跨工具使用）

**一句话解释：如果说 MCP 是给 AI 装上的手脚工具，那 Agent Skills 就是写给它的《岗位标准操作手册（SOP）》，教它遇到某类任务时先做什么、后做什么。**

> Agent Skills 是一种开放的技能封装规范（常见入口为 `SKILL.md`），通过结构化说明、参考资料和可选脚本，让支持 Skills 的智能体按既定经验稳定完成复杂任务。

---

## 一、标准 Skill 的目录结构长什么样？

一个标准的个人 Skill 通常放在一个独立文件夹里（例如 `.claude/skills/my-review-skill/` 或工具对应的 skills 目录）：

```text
my-review-skill/
├── SKILL.md           # 必选：技能名称、触发条件、执行步骤与红线
├── examples/          # 可选：优秀输入输出参考样例
└── scripts/           # 可选：确定性检查脚本（如链接检查脚本）
```

---

## 二、`SKILL.md` 编写规范（附可直接参考的模板）

好的 `SKILL.md` 不需要长篇大论，关键写清 **“什么时候触发（description）”“怎么做（步骤）”“什么不能做（红线）”**：

```markdown
---
name: site-release-check
description: 在知识库网站准备发布上线前执行构建、死链与内容规范检查。当用户说“发布前检查”或“准备上线”时使用。
---

# 网站发布前检查规范

## 执行步骤
1. 检查新增或修改的 Markdown 页面，确认文末已注明参考来源与核验日期。
2. 检查是否有硬编码的“未证实百分比”或“尚未实现的演示链接”。
3. 在项目根目录运行 `npm run docs:build`，确保构建退出码为 0。
4. 汇报检查结果清单；未经用户明确确认，不执行 git push。
```

---

## 三、怎么在 Codex、Claude Code、TRAE 等工具中使用？

1. **放到对应读取路径**：
   * 在项目级目录（如 `.agents/skills/`、`.claude/skills/` 或 `.trae/skills/`）或个人全局目录放置你的 Skill 文件夹。
2. **自然语言或斜杠触发**：
   * 当你在对话里提到与 `description` 匹配的任务（如“帮我做一次发布前检查”），支持 Agent Skills 的工具会自动读取 `SKILL.md` 并按步骤执行。
3. **开源社区参考**：可以去 `khazix-skills`、`ljg-skills`、`baoyu-skills` 等公开仓库学习优秀创作者是怎么把写作、调研、配图规范写进 `SKILL.md` 的（参考 [50 全网开源宝库](/prompts/awesome-repos)）。

---

## 四、新手最常踩的 3 个误区

1. **误区一：一次装几十个用不上的 Skill** → 装太多会增加上下文负担和触发干扰，只留高频刚需的 2～4 个。
2. **误区二：把一次性小需求也写成 Skill** → 重复做了 5 次以上的复杂流程才值得沉淀成 Skill。
3. **误区三：不看源码直接运行来历不明的 `scripts/`** → 如果 Skill 带可执行脚本，务必先让 AI 帮你审一遍脚本有没有危险操作。

---

## 参考资料

* Agent Skills 开放规范与社区实践｜https://agentskills.io ｜核验日期：2026-12-25
* 《TRAE AI 高校通识课》（模块 C5 Skills 沉淀参考）｜https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d ｜核验日期：2026-12-25
