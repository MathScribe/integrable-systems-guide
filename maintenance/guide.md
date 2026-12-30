# 指南维护说明

## 地址与页面

| 网站根目录下的路径 | 内容 |
|---|---|
| `/` | 首页 |
| `/papers/` | 研究论文、分类及筛选 |
| `/brief/` | 研究简报 |
| `/topics/` | 研究专题 |
| `/resources/` | 学术资源 |
| `/group-work/` | 由凌黎明的研究者主页进入个人论文目录 |
| `/about/` | 收录与来源、使用说明及统计开关 |
| `/sources/`、`/editorial-policy/` | 定位到数据来源及筛选方法 |
| `/radar-all.html` | 不依赖 JavaScript 的完整论文列表 |

在 GitHub Pages 上，以上路径均接在 `/integrable-systems-guide/` 后。新增栏目只需在 `scripts/pages.py` 的 `ROUTES` 和标题配置中注册路径，并在前端提供对应视图。`src/navigation.js` 负责目录地址与内部定位符之间的转换。浏览器后退、收藏、复制链接和刷新共用相同的定位规则。

论文继续使用 `#paper-…`。六篇专题仍使用 `#problem?id=…`，章节和文献定位沿用 `part`。旧站 `/topics/#half-line-nls` 等三个可对应的锚点仍能定位。旧版首页的 `?paper=`、`?q=` 及日期、方向、批次、分页参数会转到论文列表。原来每页 20 条，现为 25 条，页码按原页首条所在位置折算。需要长期引用时请复制论文固定链接。

## 内容与数据

- `data/papers.yml`、`data/editions.yml`、`data/tags.yml` 是研究论文的书目、展示事件和四个研究方向的依据。处理新稿、实质修订与正式发表的规则见[日常更新流程](daily-radar-workflow.md)。
- `data/paper-catalog.json` 按稳定论文编号保存 `cn`、`tags`，可选 `units` 及与文献日期绑定的 `review`。修订时重新确认数学术语、题名、署名和相应结论。`data/taxonomy.json` 保存五组主题与检索别名，`src/literature.js` 按这些标注显示可选列。
- `data/author-names.json` 中每个 `refs` 元素记录论文编号、从 1 开始的作者位置和原始拼写。`en` 采用名在前的标准拼写，`other` 收录有公开依据的全拼和变体。姓名顺序、连字符、声调与空格用于检索。新论文须重新核实身份，避免把中文姓名自动应用于同名作者。原文署名及 BibTeX 不作替换。
- `data/group-work.yml` 与 `data/bibliography.json` 保存个人书目的公开身份及逐条核实的书目。按 DOI 和 arXiv 编号与研究论文去重。历史书目在本人目录内检索，新增的近期论文可根据已确认的署名关联。
- `content/briefs.js` 维护简报。`rows` 每行包含 arXiv 固定版本或 DOI、所引版本的 UTC 提交日或期刊上线日及主要结果。若简报引用的是另一版，需保留对应版本的日期，构建时会逐条核对。`earlier` 保存问题背景和原始出处。选题以问题与主要结果为依据，可跨月组织。`content/reading.js` 放论文短注。首页选读顺序在 `src/research.js` 中设置。
- `content/questions.js`、`content/waves.js`、`content/benjamin-ono.js` 维护专题。`origins` 记录作者年份、出处类型与原文位置。`finding` 与 `scope` 分别用于紧凑和详细列表。每篇正文分三节，使用 `[[key]]` 引用 `refs` 文献，计算或图示放入 `supplement`，`aliases` 保留旧锚点。`src/profiles.js` 绘制示例。
- `content/resources.json` 只收公开书签。读者自建的链接与收藏保存在本机。不得以整目录复制的方式引入调研文件。

## 日期与版本

首页、研究论文、静态列表和日期筛选共用 `paperDate`。首发取 `submitted`，实质修订取 `signal_version` 所对应的 `version_date`，期刊发表取正式上线日。arXiv 版本日期按 UTC。期刊卷年仍用于期刊引文与 BibTeX。

`signal_date` 仍记录来源公告或期刊上线日，用于更新记录。arXiv 公告日在有对应来源时随展开信息显示。不能从论文的提交时间推算公告日。简报月份按该简报实际引用的版本计算。

## 构建流程

```powershell
.venv\Scripts\python.exe scripts\render_radar.py
.venv\Scripts\python.exe scripts\check_project.py
```

第一条生成 `guide/`。新增记录和实质修订会更新 `maintenance/radar-intake.json`。该文件保存已收录编号、最近的实质修订识别信息和最近批次的编号。每批事件核对完后统一生成，随数据一并审阅。单纯刷新、书目修正及外观调整不会产生新批次。`--check` 只验证，`--standalone <文件名.html>` 可生成独立离线版。

第二条检查身份去重、期刊日期、阅读说明、来源进度、双语署名、简报与专题引用、短网址及统计边界。`maintenance/journal-baseline.json` 仅存期刊核验制度启用前的旧书目及对应记录的摘要值。保持该基准固定，日常收录时不要重建。新期刊记录或变更过的期刊条目仍需完整的首次在线证据。

正式构建通过 `python scripts/check_project.py --pages-output guide-site` 写入一个新的空路径。构建只读取列明的源码和数据，无需读取 Git 历史。公开目录含首页、八个栏目入口、静态列表、带内容版本的样式和两份脚本。入口共用静态资源。未在白名单中的工作稿、筛选记录与临时文件均不进入发布包。

## 本地复核

本地 HTTP 预览仅绑定本机地址，服务根目录为生成后的 `guide/`。

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory guide
```

使用 Playwright 与 Edge 测试。`check_pages.py` 模拟正式域名并拦截全部请求，检查地址、返回行为、旧链接、无脚本版本和访问统计。`check_browser.py` 另有 2026 年 12 月 29 日快照的详细交互与排版样例，数据量改变时需复核其篇数预期。

```powershell
python scripts/check_pages.py guide-site
python scripts/check_browser.py
```

每次发布后，`scripts/verify_radar_deployment.py` 对照实际构建产物逐个校验全部网页和其引用的资源。访问统计仅在正式域名上运行。关闭统计、DNT、GPC 和既有的 `skipgc` 设置有效。离线版不含访问统计脚本。
