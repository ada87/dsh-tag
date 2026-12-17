# DSH Tag

[English](https://github.com/ada87/dsh-tag/blob/main/README.md) | 中文 | [日本語](https://github.com/ada87/dsh-tag/blob/main/README.ja.md) | [Español](https://github.com/ada87/dsh-tag/blob/main/README.es.md) | [Français](https://github.com/ada87/dsh-tag/blob/main/README.fr.md) | [Deutsch](https://github.com/ada87/dsh-tag/blob/main/README.de.md) | [Русский](https://github.com/ada87/dsh-tag/blob/main/README.ru.md) | [Português](https://github.com/ada87/dsh-tag/blob/main/README.pt.md)

[![npm version](https://img.shields.io/npm/v/dsh-tag?color=3d7bfd)](https://www.npmjs.com/package/dsh-tag)
[![license](https://img.shields.io/npm/l/dsh-tag?color=3d7bfd)](https://github.com/ada87/dsh-tag/blob/main/LICENSE)
[![dsh](https://img.shields.io/badge/dsh-0.2.x--0.3.x-3d7bfd)](https://github.com/ada87/dsh-tag/blob/main/docs/COMPATIBILITY.md)

1. 给 DeepSeek Harness 的会话和工作区加彩色标签。
2. 支持按标签，对页面上的会话和工作区进行过滤。
3. 未读会话标题加粗，打开即清除

![标签过滤](https://raw.githubusercontent.com/ada87/dsh-tag/main/docs/images/sidebar.png)

## 安装

插件 → 添加插件 → `dsh-tag`

![添加插件](https://raw.githubusercontent.com/ada87/dsh-tag/main/docs/images/install.png)

## 使用

- 右键会话或工作区标题 → **标签** → 选颜色
- 标在工作区上的标签覆盖整组
- 可选列表上方的色条，或 **视图菜单旁**；标签按钮位于标题栏过滤按钮旁，当前标签会替换 Workspaces 标题，点 × 清除
- 标签菜单由插件自己提供，不依赖 DSH 新增 slot；新版本使用稳定 header 标记，旧版本回退到 header class，不改宿主
- 选中的标签没有匹配项时，列表区域显示空结果，并提供“清除过滤”操作
- 当前过滤选择会记在这个浏览器里；侧栏收起成 rail 时会暂停隐藏行，展开后恢复
- 设置 → **DSH Tag**：改名、换色、删除、新建。最多 10 个标签，颜色互不重复

![DSH Tag 设置](https://raw.githubusercontent.com/ada87/dsh-tag/main/docs/images/settings.png)

API、颜色、兼容性和开发说明：[docs/REFERENCE.md](https://github.com/ada87/dsh-tag/blob/main/docs/REFERENCE.md)。

MIT
