# 🌿 Twig — Git Visual Client

A lightweight desktop Git client built for developers who think visually. Twig transforms the complexity of Git into a clean, intuitive interface — no terminal required.

---

## Tech Stack

- **Electron** — desktop app wrapper
- **React + TypeScript** — UI
- **Vite** — build tool
- **simple-git** — git operations via Node.js
- **Tailwind CSS** — styling

---

## Project Structure

```
Twig/
├── electron/               # Electron main process
│   ├── main.ts             # App entry, window creation
│   └── preload.ts          # Bridge between main and renderer
├── src/                    # React frontend
│   ├── App.tsx             # Root component, routing between screens
│   ├── components/
│   │   ├── History.tsx     # Commit timeline screen
│   │   ├── Staging.tsx     # Stage/unstage files + commit screen
│   │   ├── Compare.tsx     # Branch comparison screen
│   │   └── Welcome.tsx     # Open repo screen
│   └── styles.css
├── stitch/                 # Original UI designs from stitch.ai (HTML)
│   ├── twig_dashboard_main_history_view/
│   ├── twig_staging_area/
│   ├── twig_branch_comparison/
│   └── twig_welcome_open_repository/
├── git.js                  # Early git logic test file (can ignore)
├── package.json
└── vite.config.ts
```

---

## Current Features

### ✅ Working
- **Open Repository** — browse and select any local git repo via native folder picker
- **Commit History** — visual timeline of all commits with message, author, date, hash
- **HEAD indicator** — current commit clearly highlighted
- **Changed Files** — click any commit to see files changed (added/modified/deleted) with color coding
- **Line Diff Viewer** — click any file to see exact line by line changes (green = added, red = removed)
- **Staging Area** — shows unstaged and staged files from the opened repo
- **Stage / Unstage** — move files between unstaged and staged with + / - buttons
- **Commit** — type commit message and commit directly from UI
- **Branch Compare** — compare any two branches, see ahead/behind counts

### 🚧 In Progress / Bugs to Fix
- [ ] Staging area showing wrong repo files (should always use currently opened repo path)
- [ ] Branch compare dropdowns only showing 'main' — needs to fetch all branches
- [ ] File paths in staging should show full relative path from repo root
- [ ] Stash tab not implemented — needs to be removed or built
- [ ] History filter by branch and by author not yet implemented
- [ ] Commit card design needs improvement for readability

### 📋 Planned
- [ ] Push / Pull / Fetch with real remote
- [ ] Create new branch from UI
- [ ] Recently opened repos on welcome screen (localStorage)
- [ ] Welcome screen with repo picker

---

## Git Logic (simple-git)

All git operations go through the **Electron preload bridge**:

- `window.git.getLog(repoPath)` — full commit history
- `window.git.getBranches(repoPath)` — all local branches
- `window.git.getStatus(repoPath)` — staged/unstaged files
- `window.git.getCommitFiles(repoPath, hash)` — files changed in a commit
- `window.git.getDiff(repoPath, hash, filePath)` — line diff for a file
- `window.git.stageFile(repoPath, filePath)` — git add
- `window.git.unstageFile(repoPath, filePath)` — git reset HEAD
- `window.git.commit(repoPath, message)` — git commit
- `window.git.compareBranches(repoPath, base, compare)` — ahead/behind

---

## Design

- **Theme:** Warm white, cream sidebar (`#f5f4ef`), terracotta accent (`#8B3A2A`)
- **Font:** Inter
- **Inspired by:** Claude.ai (warm whites), Linear (dense developer UI)
- **Original designs:** made in stitch.ai, exported as HTML to `/stitch` folder

---

## Dev Setup

```bash
npm install
npm run dev
```

Runs Electron + Vite dev server together.

---

## State Management

Currently using React local state (`useState`) per component. No global state manager yet. When repo path is selected it gets passed down as a prop or stored in App.tsx state.

---

## Known Issues

1. Preload bridge must expose all simple-git functions — if a feature isn't working check `electron/preload.ts` first
2. Repo path must always come from the user's folder selection — never hardcode paths
3. simple-git operations are async — always await and handle errors

---

## Roadmap (priority order)

1. Fix staging area repo path bug
2. Fix branch dropdowns in compare
3. Add history filters (branch + author)
4. Improve commit card UI
5. Welcome screen with recent repos
6. Push / Pull / Fetch
7. Create branch from UI
8. Package and distribute as .exe / .dmg
