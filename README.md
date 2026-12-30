# 可积系统指南 · Integrable Systems Guide

[首页](https://mathscribe.github.io/integrable-systems-guide/) · [研究论文](https://mathscribe.github.io/integrable-systems-guide/papers/) · [研究简报](https://mathscribe.github.io/integrable-systems-guide/brief/) · [研究专题](https://mathscribe.github.io/integrable-systems-guide/topics/) · [学术资源](https://mathscribe.github.io/integrable-systems-guide/resources/)

本站整理可积系统及相关数学物理的近期研究。研究论文支持中英文题名、作者、主题、编号和日期检索。研究简报按问题选读近期工作，研究专题介绍问题的由来、已有结果及仍待解决的部分。学术资源收录文献索引、课程、讲义、学术活动和研究者主页。

选目与中文说明含 AI 辅助整理。具体结论、假设和优先权以原文为准。本站独立维护，内容不代表任何机构或课题组。

The guide connects recent research papers with related results, research questions and primary sources. Chinese translations and summaries are reading aids. For citations and theorem statements, consult the original publications.

## 本地预览

需要 Python 3.11 或更新版本、PyYAML 和 Node.js。已有虚拟环境时可直接使用其中的 Python。以下命令在仓库根目录运行。

```powershell
python -m pip install -r requirements.txt
python scripts/render_radar.py
python -m http.server 8765 --bind 127.0.0.1 --directory guide
```

打开 [本地首页](http://127.0.0.1:8765/) 即可使用与正式网站相同的栏目路径。也可以直接打开 `guide/index.html` 离线阅读。离线文件保留页内链接，浏览器无需本地服务。

## 目录

| 路径 | 用途 |
|---|---|
| `data/` | 论文、研究事件、分类、题名翻译、逐篇核实的中文署名、个人书目 |
| `content/` | 研究简报、专题正文及参考文献、学术资源 |
| `src/` | 页面模板、样式、交互、路由及本地公式排版资源 |
| `scripts/` | 论文发现、校验、构建、浏览器测试及部署验证 |
| `maintenance/` | 选目标准、各来源检查进度、最近收录批次和期刊核验基准 |
| `.github/workflows/` | 变更检查、候选补查与 Pages 部署 |

`guide/` 是本地生成目录。`guide-site/` 是待发布的构建输出。两者均不提交。旧论文与专题的固定链接继续有效，静态论文列表见 [radar-all.html](https://mathscribe.github.io/integrable-systems-guide/radar-all.html)。

## 更新与校验

日常论文更新见[维护流程](maintenance/daily-radar-workflow.md)，专题、姓名和栏目维护见[指南说明](maintenance/guide.md)。更新论文时先核对研究事件和书目，再补中文题名及主题。运行以下命令生成预览并完成离线检查。

```powershell
python scripts/render_radar.py
python scripts/check_project.py
```

CI 直接从源文件构建新站。PR 和日常更新分支只运行检查。合入 `main` 后，Pages 工作流构建并上传公开目录，随后逐一核对入口页、静态列表和共享资源。发布权限与审阅流程见 [AGENTS.md](AGENTS.md)。

## 访问统计与许可

正式站点使用 [GoatCounter](https://www.goatcounter.com/help/privacy) 统计栏目访问量。请求中不传检索词、论文题名、作者姓名、来源页面或个人书签。可在“收录与来源”中关闭统计。本地预览与独立离线文件不发送统计。

原创内容与注释采用 [CC BY-SA 4.0](CONTENT_LICENSE.md)，代码及配置采用 [MIT](LICENSE)。外部文献和资源遵循各自的许可。
