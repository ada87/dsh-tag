# Compatibility

Generated from [`compat.json`](../compat.json). Do not edit by hand; run `pnpm compat` in the monorepo root.

| | |
|---|---|
| Plugin | `dsh-tag` **0.1.3** |
| dsh range | `>=0.2.2-rc.1 <0.4.0-0` |
| Protocol | 4 |
| App minimum | 0.1.0 |
| Updated | 2026-12-17 |

## Tested

| dsh | Result | Tested | Notes |
|---|---|---|---|
| `0.2.2-rc.1` | pass | 2026-11-17 | Sidebar colours, filter bar, reads shared with the phone. Menu placement falls back to the bar on this older header DOM. |
| `0.2.2-rc.3` | pending | — | Additive API only; runtime matrix pending. |
| `0.2.2-rc.5` | pass | 2026-12-07 | Desktop runtime; Host + client, menu button, chip and fallback verified manually. |
| `0.3.0-rc.3` | pass | 2026-12-17 | Real-host smoke: anonymous route reads, writes, modern connection auth, and dsh-hello read-state bridge. |

`pass` = automated tests and a real-host smoke run; `partial` = static review only;
`pending` = not run yet; `fail` = known incompatibility.

Install: `dsh plugin --profile web add dsh-tag@0.1.3`
