# DSH Tag reference

## Behavior

One tag per session or workspace. Picking another replaces it; picking the checked one clears it. A tag on a workspace covers its whole group, which is what the filter uses.

The tag filter has two visible placements, or can be hidden. **Above the list** keeps the colour bar above the workspace list:

- Click a color to show only sessions carrying that tag
- A tag on a workspace brings out its whole group; matching groups open automatically and show the count
- Groups with no matches are hidden
- Click the same color again, or the rainbow **All**, to restore everything, including groups the filter opened

**Beside the view menu** hides the bar and adds a tag button next to the Workspaces header's view-options button; the menu it opens filters the same way. The active tag appears as one chip beside the title, and its × clears the filter. When no sessions match, the list area shows the filter-empty placeholder with a Clear filter action. **Hidden** removes the filter UI and clears any active filter.

Settings → DSH Tag chooses the placement and is a card list: rename inline, recolor from unused colors, delete with one confirmation, add at the bottom. Up to 10 tags, each with a unique color.

State lives in `<DSH_HOME>/state/dsh-tag.json`; windows and devices sync over SSE. The active filter selection is browser-local, stored in `localStorage` under `dsh.tag.filter.v1`, and survives a reload. The rail suspends the row-hiding rules until the wide sidebar returns.

## Colors

| Name | Hex | Name | Hex |
|---|---|---|---|
| `green` | `#22C55E` | `amber` | `#F59E0B` |
| `blue` | `#3B82F6` | `red` | `#EF4444` |
| `purple` | `#A855F7` | `gray` | `#6B7280` |
| `teal` | `#06B6D4` | `pink` | `#EC4899` |
| `indigo` | `#4F46E5` | `brown` | `#8D5B3E` |

Swatches, the filter bar and the active chip use these fixed values. Title text uses a separate pair per theme (light ≥ 4.8:1, dark ≥ 6.1:1) and switches with the theme without a reload.

## API

Everything sits under `/tags`; there is no `/session-tags`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/tags` | Full snapshot (public) |
| GET | `/tags/events` | SSE: snapshot on connect, then on every change |
| GET | `/tags/health` | Capability probe |
| POST | `/tags` | Create `{ label, color }` |
| PATCH | `/tags/settings` | Interface preferences `{ filterPlacement?: "bar" \| "menu" \| "hidden", showFilter?: boolean }` |
| PATCH | `/tags/:id` | Rename / recolor / reorder `{ label?, color?, order? }` |
| DELETE | `/tags/:id` | Delete the tag and clear its assignments |
| PUT | `/tags/sessions/:id` | `{ tagId: string \| null }` |
| PUT | `/tags/workspaces/:id` | `{ tagId, path? }` |
| GET | `/tags/reads` | Read watermarks only (public) |
| PUT | `/tags/reads/:id` | Mark one Session `{ readAt?, unread?, at? }` |
| POST | `/tags/reads` | Merge a device's map `{ sessions: { id: { readAt, unread, at } } }` |

`reads` travels in the `/tags` snapshot, so a Session's colour and unread weight come from one place. Merges keep the newest `at`; dsh-door forwards the phone's writes after device authentication. `showFilter` is kept as a legacy mirror of `filterPlacement !== "hidden"`; old clients may still write it, where `false` maps to `hidden` and `true` restores `bar`.

Reads are public. Writes require a same-origin browser request, a loopback address, or an authenticated DSH connection.

```json
{
  "version": 4,
  "updatedAt": 1760000000000,
  "settings": { "filterPlacement": "bar", "showFilter": true },
  "tags": [
    { "id": "design", "label": "Design", "color": "purple", "order": 10 },
    { "id": "code", "label": "Code", "color": "blue", "order": 20 }
  ],
  "sessions": { "session-xxx": "design" },
  "workspaces": [
    { "id": "workspace-id", "path": "D:\\work\\demo", "tagId": "code" }
  ]
}
```

## Compatibility

```json
"engines": { "dsh": ">=0.2.2-rc.1 <0.4.0-0" }
```

DSH enforces this field through semver (prereleases included), so it is a real gate. The floor is the version this plugin is developed and tested against. The desktop app and the `dsh` CLI on PATH can be different builds; test menu placement against the desktop runtime, not a standalone older CLI.

On dsh 0.3+ the `/tags` route registers with `auth: 'anonymous'` so dsh-tag keeps its own public-read and write-check policy (dsh 0.3 otherwise defaults WebServer routes to required browser authentication), and remote write admission resolves `connection` through a context that injects `connection.authentication`. On dsh 0.2.x those fields are ignored and the legacy route and connection calls continue to work unchanged.

Most of the coupling is in the browser side: `locale`, `contextMenus`, `slots`, and the `workspaces` / `sessions` snapshots for the cascade filter. Menu placement injects a plugin-owned tag button before the header actions, using the stable `data-sidebar-workspace-header` marker when present and the header class on older builds, then opens a plugin-owned menu; it does not need a DSH slot or a Harness Client package. A host where neither anchor is found keeps the colour bar so the filter never disappears. Title coloring and filtering also depend on internal DOM attributes (`data-row-key`, `[class*="_title"]`, and the workspace header marker for the active chip). When the optional services are missing, the filter degrades to the rows currently rendered; when a slot is absent, that entry never appears.

0.2.1 does not have the settings icon slot and only ships `zh` / `en` UI catalogs, which is why the floor is not lower. After upgrading DSH, re-check title coloring, filter mounting, the settings page, and language switching.

## Languages

The UI ships with English, 简体中文, 日本語, Español, Français, Deutsch, Русский and Português. Dictionaries register through `ctx.locale.register` and fall back to English key by key. Default tag labels follow the host language on first run.

## Install troubleshooting

If the plugin center says **"This package declares no bundle"**, pnpm installed the old `0.0.1` placeholder instead of the current release. pnpm restricts packages published in the last day, so `pnpm add dsh-tag` can resolve the placeholder.

Install the version explicitly:

```sh
dsh plugin --profile web add dsh-tag@0.1.1
```

If the profile keeps the old entry, remove it from the profile directory first:

```sh
cd ~/.dsh/profiles/web
pnpm remove dsh-tag
pnpm add dsh-tag@0.1.1
```

Then restart the profile.

## Development

```sh
npm install
npm run build      # declarations + esbuild bundle + client syntax check
npm run typecheck
npm run test:host  # /tags smoke test against a temporary DSH_HOME
```

`npm run dev` is a one-shot `build.mjs`; it is not a watcher. After a build, refresh the web page for the client half. The host half (`lib/index.js`) reloads only when the plugin entry restarts: disable and re-enable the plugin, or restart the app.

```
cordis.patch.yml   bundle insert
src/index.ts       host: /tags routes, SSE, auth
src/store.ts       JSON state, settings, default tags
src/protocol.ts    wire contract
client/client.js   browser half: coloring, menus, filter, settings, 8 dictionaries
locale/*.json      plugin listing copy
scripts/clean.mjs  removes lib/ before a build so stale files never ship
```

`npm run build` emits declarations with `tsc` and bundles the runtime host
modules with esbuild, so the package does not contain duplicate copies of
`src/*.js`.

Known limits:

- Title coloring relies on DSH's `[class*="_title"]` CSS module convention
- Archived sessions stay gray
- Search result rows have no `data-row-key`, so they are neither colored nor filtered
- Menu placement follows the wide sidebar: the injected tag button and its active chip are absent while the sidebar is collapsed to the rail
- The ungrouped group has no workspace id and cannot be tagged

## License

MIT
