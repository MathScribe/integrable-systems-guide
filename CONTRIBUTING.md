# 参与维护

可通过 GitHub Issues 推荐论文、提供公开资料或报告链接问题。请附题名、作者、原文地址或 DOI，以及这项工作与具体研究问题的联系。修正中文姓名时，请同时给出对应论文、署名位置和可靠的公开出处。不要提交个人档案、私人通信或未经公开的研究材料。

直接修改仓库时，论文记录见 `data/`，研究简报、专题和书签见 `content/`，界面见 `src/`。学术资源维护在 `content/resources.json`，请核对原始来源、用途和可访问性。修改前后保留同一资源的编号，以免影响读者的收藏。

在项目根目录运行 `python scripts/render_radar.py` 和 `python scripts/check_project.py`。请在 PR 中区分书目更正、研究事件和界面更新。具体约定见[维护说明](maintenance/guide.md)。

## Contributions

Please include a DOI or primary public source with a paper suggestion. For corrections to a Chinese name, identify the paper and author position and provide public evidence. Propose resource changes in `content/resources.json` and keep stable IDs when updating existing links. Run the local build and project checks before opening a pull request.
