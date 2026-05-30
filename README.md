# Twig: A Modern Git Visual Client

Twig is a lightweight, beautifully designed desktop Git client built for developers who think visually. It wraps the full power of Git into a clean, intuitive Electron application, abstracting away the command line for day-to-day operations without sacrificing control.

![Main Dashboard Placeholder](<!-- TODO: Insert screenshot of the main dashboard here -->)

---

## 🚀 Overview

Twig is designed to streamline your Git workflow. Whether you're navigating complex commit histories, managing branches, or reviewing code changes, Twig provides a fluid and visually rich interface. It is built on modern web technologies, ensuring a fast and responsive experience.

## ✨ Key Features

### Visual Commit History
Navigate your repository's timeline with ease. The history view provides a comprehensive list of commits, complete with author avatars, commit messages, branch indicators, and timestamps.

![History View Placeholder](<!-- TODO: Insert screenshot of the History view here -->)

* **Detailed Inspection:** Click any commit to view a list of changed files and a side-by-side or unified line-by-line diff.
* **Advanced Filtering:** Instantly filter the commit history by branch or author.
* **Contextual Navigation:** The local branches sidebar allows you to quickly isolate the history of specific branches.

### Interactive Commit Graph
Understand the structure of your repository at a glance. Twig features a custom-built SVG commit graph that visually represents branches, merges, and diverging paths.

![Commit Graph Placeholder](<!-- TODO: Insert screenshot of the Commit Graph here -->)

* **Smooth Routing:** Cubic Bézier curves ensure that branch paths are drawn smoothly and clearly.
* **Interactive Nodes:** Click on any node in the graph to instantly inspect the corresponding commit details.
* **Comprehensive View:** Supports viewing the entire repository structure, including remote branches, to give you a complete picture of your project's history.

### Streamlined Staging & Committing
Prepare your commits with precision. The staging area provides a clear separation between unstaged and staged changes.

![Staging Area Placeholder](<!-- TODO: Insert screenshot of the Staging area here -->)

* **Granular Control:** Stage individual files or stage all changes with a single click.
* **Inline Diffs:** Review exactly what has changed in any working-tree file before committing.
* **Quick Checkout:** Seamlessly switch branches directly from the staging view before making a commit.

### Remote Operations & Synchronization
Manage your interactions with remote repositories safely and clearly.

![Push/Pull Panel Placeholder](<!-- TODO: Insert screenshot of the Push/Pull confirmation panel here -->)

* **Safe Execution:** Clicking Push, Pull, or Fetch opens a confirmation panel detailing the upcoming action.
* **Preview Changes:** See exactly how many commits you are ahead or behind, and preview the incoming or outgoing commits before confirming the operation.
* **Configuration:** Easily set up or modify your remote tracking URLs directly within the app.

### Comprehensive Branch Management
Create, merge, and delete branches without leaving the UI.

![Branch Management Placeholder](<!-- TODO: Insert screenshot of the Branch Management modal here -->)

* **Compare Branches:** Visualize the differences between any two branches, including ahead/behind counts and a chronologically merged commit list.
* **Stash Management:** Quickly save your work-in-progress with stashes, and easily apply, pop, or drop them later.

### Git Identity Settings
Configure your Git identity globally or per-repository directly within the application settings.

![Settings Placeholder](<!-- TODO: Insert screenshot of the Settings screen here -->)

---

## 🛠️ Technology Stack

Twig leverages a modern web stack embedded within a desktop shell:

| Component | Technology |
| :--- | :--- |
| **Desktop Environment** | Electron |
| **User Interface** | React 18 + TypeScript |
| **Build System** | Vite 7 |
| **Git Integration** | `simple-git` (Node.js) |
| **Styling** | Vanilla CSS (Custom Design System) |
| **Security & IPC** | Electron `contextBridge` + `preload` script |

---

## 🏗️ Architecture & Design

### Secure IPC Bridge
To maintain strict security boundaries, the React frontend never interacts directly with the Node.js environment or the file system. All Git operations are executed in the Electron main process and exposed to the renderer via a secure `contextBridge` API defined in `preload.cjs`.

### Custom Design System
Twig features a bespoke design system focusing on clarity and developer ergonomics. It utilizes a warm neutral palette, modern typography (Inter for UI, JetBrains Mono for code), and subtle motion to create a premium feel inspired by modern developer tools.

### Graph Layout Engine
The interactive commit graph is powered by a custom, pure JavaScript layout algorithm (`buildGraphLayout`). This engine handles lane assignment and SVG path generation without relying on external graphing libraries, ensuring maximum performance and customization.

---

## 💻 Development Setup

To build and run Twig locally:

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Twig
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   *This command compiles the Electron preload script and launches Vite and Electron concurrently with Hot Module Replacement (HMR).*

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## 🗺️ Roadmap

We are continuously working to improve Twig. Upcoming features include:

- [ ] **Packaging & Distribution:** Standalone `.exe` and `.dmg` installers via `electron-builder`.
- [ ] **Dark Mode:** A meticulously crafted dark theme for late-night coding sessions.
- [ ] **Keyboard Shortcuts:** Comprehensive shortcut support (e.g., J/K navigation, S to stage) for power users.
- [ ] **Advanced Search:** Search through commit messages and diffs.
- [ ] **Tag Management:** Create, view, and delete Git tags.
- [ ] **Rebase Support:** Interactive rebase capabilities within the Branch management interface.
- [ ] **Multi-Repository Support:** Manage multiple repositories simultaneously using a tabbed interface.

