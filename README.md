# DSH Tag

English | [中文](https://github.com/ada87/dsh-tag/blob/main/README.zh.md) | [日本語](https://github.com/ada87/dsh-tag/blob/main/README.ja.md) | [Español](https://github.com/ada87/dsh-tag/blob/main/README.es.md) | [Français](https://github.com/ada87/dsh-tag/blob/main/README.fr.md) | [Deutsch](https://github.com/ada87/dsh-tag/blob/main/README.de.md) | [Русский](https://github.com/ada87/dsh-tag/blob/main/README.ru.md) | [Português](https://github.com/ada87/dsh-tag/blob/main/README.pt.md)

[![npm version](https://img.shields.io/npm/v/dsh-tag?color=3d7bfd)](https://www.npmjs.com/package/dsh-tag)
[![license](https://img.shields.io/npm/l/dsh-tag?color=3d7bfd)](https://github.com/ada87/dsh-tag/blob/main/LICENSE)
[![dsh](https://img.shields.io/badge/dsh-0.2.x--0.3.x-3d7bfd)](https://github.com/ada87/dsh-tag/blob/main/docs/COMPATIBILITY.md)

1. Color tags for DeepSeek Harness sessions and workspaces.
2. Filter sessions and workspaces on the page by tag.
3. Unread session titles stay bold until you open them.

![Tag filtering](https://raw.githubusercontent.com/ada87/dsh-tag/main/docs/images/sidebar.png)

## Install

Plugins → Add plugin → `dsh-tag`

![Add plugin](https://raw.githubusercontent.com/ada87/dsh-tag/main/docs/images/install.png)

## Usage

- Right-click a session or a workspace header → **Tag** → pick a color
- A tag on a workspace covers its whole group
- Choose the colour bar above the workspace list or **Beside the view menu**; the tag button sits next to the header's filter button and the active tag replaces the Workspaces title with a × to clear it
- The tag menu is owned by the plugin; it uses the stable header marker on newer DSH builds and a class fallback on older ones, without changing the host
- If the selected tag has no matches, the list area shows the empty result with a Clear filter action
- The selected filter is remembered in this browser; in the collapsed rail the row hiding is suspended until it expands again
- Settings → **DSH Tag**: rename, recolor, delete, add. Up to 10 tags, one color each

![DSH Tag settings](https://raw.githubusercontent.com/ada87/dsh-tag/main/docs/images/settings.png)

API, palette, compatibility and development: [docs/REFERENCE.md](https://github.com/ada87/dsh-tag/blob/main/docs/REFERENCE.md).

MIT
