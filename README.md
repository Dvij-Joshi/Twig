# 🌿 Twig — Git Visual Client

A lightweight, beautiful desktop Git client built for developers who think visually. Twig wraps the full power of Git into a clean, intuitive Electron app — no terminal required for day-to-day operations.

![Twig Screenshot](./stitch/twig_dashboard_main_history_view/index.html)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Electron |
| UI framework | React 18 + TypeScript |
| Build tool | Vite 7 |
| Git operations | simple-git (Node.js) |
| Styling | Vanilla CSS (custom design system) |
| IPC bridge | Electron contextBridge + preload |

---

## Project Structure

```
Twig/
├── electron/
│   ├── main.cjs              # Electron main process, window creation
│   └── preload.cjs           # contextBridge — exposes git API to renderer
├── src/
│   ├── App.tsx               # Single-file app: all components + routing
│   ├── styles.css            # Design system + all component styles
│   └── vite-env.d.ts         # TypeScript types for window.electron bridge
├── scripts/
│   └── copy-electron-assets.cjs
├── package.json
└── vite.config.ts
```

---

## Features

### History
- Full commit timeline with author avatar (colored initials), message, branch pills, hash, and date
- **HEAD** badge on the latest commit
- Click any commit to open the **Commit Inspector** — changed files list + line-by-line diff viewer
- **Filter bar** — filter by branch and by author simultaneously; filters run at the git layer via `git log`
- **Local branches sidebar** — click any branch to instantly filter history to that branch; active branch highlighted

### Commit Graph
- Visual SVG commit graph with colored parallel lanes (one color per branch)
- Cubic Bézier curves for merge and diverge edges — lines smoothly split and reconnect
- Dots are interactive — click any node to inspect that commit in the right panel
- Supports up to 300 commits with `--all` so remote branches are included
- Shows parent hashes in the inspector so merge origins are visible

### Staging
- Split view: **Unstaged** and **Staged** file sections
- Stage individual files or all at once; unstage the same way
- Branch selector dropdown — choose which branch to commit to (with auto-checkout)
- Commit message + optional description textarea
- Inline diff viewer for any working-tree file

### Stash
- Lists all stashes with index badge, message, branch pill, and date
- **New Stash** — type an optional message and stash current changes with one click
- **Pop** — apply stash and remove it from the stash list
- **Apply** — apply stash and keep it (useful for applying to multiple branches)
- **Drop** — delete a stash (requires inline confirmation to prevent accidents)
- All operations refresh the stash list and repo state automatically

### Compare
- Select any two branches from dropdowns
- Shows ahead/behind count with a summary sentence
- Unified chronological commit list — each commit tagged with which branch it belongs to

### Branch Management
- **Branch modal** (top bar) with three tabs:
  - **Create** — name a new branch, optionally check it out immediately
  - **Merge** — select a source branch and merge into the current branch
  - **Delete** — list of branches with delete button; current branch is disabled; requires confirmation

### Remote Operations (Pull / Push / Fetch)
- Clicking Pull, Push, or Fetch opens a **confirmation side panel** instead of running immediately
- Panel shows: current local branch → remote tracking branch, ahead/behind counts
- **Outgoing commits** preview for Push, **incoming commits** preview for Pull
- Confirm button executes the operation; Cancel dismisses safely
- Loads with a spinner; shows warning if no tracking branch is configured

### Welcome Screen
- Recently opened repos saved to `localStorage` (up to 5)
- One-click reopen from the list
- Native folder picker to open any new repository

### UX
- Auto-dismissing toast notifications for all background operations (⏳ / ✅ / ❌)
- Escape key closes all modals and panels
- Backdrop click dismisses panels
- All git errors surface as readable messages, never raw stack traces

---

## Git Bridge API (`window.electron.git`)

All git operations run in the Electron main process via `simple-git` and are exposed to the renderer through the `contextBridge` in `preload.cjs`.

| Method | Description |
|--------|-------------|
| `inspect(repoPath)` | Full repo snapshot: log, branches, staged/unstaged files |
| `changedFiles(repoPath, hash)` | Files changed in a commit |
| `diff(repoPath, hash, filePath)` | Line diff for a specific file in a commit |
| `workingDiff(repoPath, filePath, staged)` | Diff of a working-tree file |
| `stage(repoPath, path?)` | Stage one file or all files |
| `unstage(repoPath, path?)` | Unstage one file or all files |
| `commit(repoPath, summary, description)` | Create a commit |
| `filteredLog(repoPath, branch, author)` | Filtered commit log |
| `graphLog(repoPath)` | Commits with parent hashes for graph rendering |
| `compareBranches(repoPath, base, compare)` | Ahead/behind + commit lists |
| `checkout(repoPath, branch)` | Checkout a branch |
| `createBranch(repoPath, name, checkout)` | Create (and optionally checkout) a branch |
| `mergeBranch(repoPath, source)` | Merge source into current branch |
| `deleteBranch(repoPath, name)` | Delete a local branch |
| `pull(repoPath)` | Pull from remote |
| `push(repoPath)` | Push to remote |
| `fetch(repoPath)` | Fetch remote refs |
| `remoteInfo(repoPath)` | Ahead/behind + incoming/outgoing commit lists |
| `stashList(repoPath)` | All stash entries (index, message, branch, date) |
| `stashSave(repoPath, message)` | Create a new stash |
| `stashPop(repoPath, index)` | Apply and remove a stash |
| `stashApply(repoPath, index)` | Apply a stash without removing it |
| `stashDrop(repoPath, index)` | Delete a stash |

---

## Design System

- **Palette:** Warm white surface (`#fcf9f8`), terracotta primary (`#8f482f`), cream variants
- **Font:** Inter (UI) + JetBrains Mono (code/hashes)
- **Lane colors (graph):** 10-color cycling palette — orange, blue, teal, purple, amber, red, green, yellow, dark-blue, lavender
- **Motion:** Subtle spring animations on modals/panels, hover transitions on all interactive elements
- **Inspiration:** Claude.ai (warm neutrals), Linear (dense developer UI)

---

## Dev Setup

```bash
npm install
npm run dev
```

This runs `build:electron` (TypeScript compile of the preload) then launches Vite + Electron concurrently with HMR.

```bash
npm run build      # production build
```

---

## Architecture Notes

- **Single-file frontend:** All React components live in `src/App.tsx` for simplicity at this stage. The file is large but fully type-safe and organized with section comments.
- **No global state manager:** React `useState` only. All state lives in the top-level `App` component and is passed down as props.
- **Electron IPC:** All git operations go through `contextBridge` — the renderer never has direct access to Node.js or the filesystem.
- **Preload bridge pattern:** Every new git feature requires an entry in `preload.cjs` (implementation) and `src/vite-env.d.ts` (type signature). The renderer calls `window.electron.git.*`.
- **Graph layout engine:** Pure JavaScript algorithm in `App.tsx` (`buildGraphLayout`). No external graph library. Uses lane assignment + Bézier SVG paths.

---

## Roadmap

- [ ] Package and distribute as `.exe` / `.dmg` (electron-builder)
- [ ] Dark mode
- [ ] Keyboard shortcuts (J/K navigation, S to stage, etc.)
- [ ] Search commits by message
- [ ] Tag management (create / delete tags)
- [ ] `git rebase` support in Branch modal
- [ ] Multiple repository tabs
