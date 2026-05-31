# Twig: Enterprise Git Visual Client Dashboard

Twig is a comprehensive, visually-driven desktop Git client engineered for professional developers and teams. By abstracting command-line operations into an intuitive, high-performance interface, Twig accelerates daily version control workflows without compromising on advanced capabilities or granular control.

Built on modern web technologies and encapsulated within a secure Electron environment, Twig offers unparalleled responsiveness, a stunning dark-mode aesthetic, and rock-solid reliability.

---

## Overview

Twig provides a unified dashboard to manage local and remote repositories. It is designed to handle complex branch structures, facilitate precise code reviews, and streamline the staging and committing process. The platform is optimized for both speed and visual clarity, ensuring that project history and state are instantly comprehensible.

## Core Features

### Visual Commit History
Navigate your repository's timeline with a comprehensive and highly readable interface.
* **Detailed Inspection:** Select any commit to view a list of changed files alongside a side-by-side or unified line-by-line diff.
* **Point-in-Time Checkout:** Instantly checkout previous commits to view the repository at an exact point in time (Detached HEAD state) directly from the inspector.
* **Advanced Filtering:** Filter the commit history by specific branches or authors to isolate relevant changes.
* **Contextual Navigation:** Utilize the local branches sidebar to quickly isolate and review the history of specific branches.

### Interactive Commit Graph
Understand the architectural structure of your repository at a glance with a custom-built, interactive vector graph.
* **Visual Topology:** Clearly illustrates branches, merges, and diverging paths using smooth, optimized rendering.
* **Interactive Nodes:** Click on any commit node within the graph to instantly inspect detailed commit metadata and file diffs.
* **Comprehensive View:** Supports viewing the entire repository structure, including remote branches, for a holistic overview of the project lifecycle.

### Seamless Repository Management
Onboard and switch between projects with zero friction using the centralized dashboard.
* **Interactive Cloning Wizard:** Clone repositories via HTTPS or SSH using a guided, multi-step process directly from the Welcome Screen.
* **Quick Access:** The dashboard retains recently accessed projects, allowing for immediate context switching and workspace restoration.

### Streamlined Staging & Committing
Prepare and finalize commits with absolute precision.
* **Granular Control:** Stage individual files or stage all working-tree changes simultaneously.
* **Inline Diffs:** Review exact line-by-line modifications in any working-tree file prior to committing.
* **AI-Assisted Commits:** Generate intelligent, context-aware commit messages using integrated AI tools.
* **Quick Checkout:** Switch branches directly from the staging view to ensure changes are applied to the correct environment.

### Remote Operations & Synchronization
Manage remote interactions safely and transparently.
* **Safe Execution:** Operations such as Push, Pull, and Fetch initiate a confirmation panel detailing the exact scope of the upcoming action.
* **Preview Changes:** Audit incoming and outgoing commits, and view precise ahead/behind metrics before finalizing network operations.
* **Configuration:** Configure and modify remote tracking URLs directly within the application interface.

### Comprehensive Branch & Stash Management
Execute complex Git operations without leaving the visual interface.
* **Branch Comparison:** Visually compare any two branches, reviewing ahead/behind counts and a chronologically merged list of commits.
* **Lifecycle Management:** Create, checkout, and delete branches seamlessly.
* **Stash Management:** Temporarily save work-in-progress via stashes, with intuitive controls to apply, pop, or drop them as needed.

### Advanced `.gitignore` Manager
Maintain a pristine repository using a dedicated interface for intentionally untracked files.
* **Native File & Folder Pickers:** Utilize native operating system dialogs to visually select files and folders. Twig automatically computes the exact relative path and safely appends it to your `.gitignore`.
* **Quick-Add Inputs:** Instantly type and add common wildcard patterns (e.g., `*.env`, `node_modules/`) directly from a toolbar.
* **Raw Code Editor:** Retains full support for standard text-based `.gitignore` editing, allowing power users to format rules and leave comments as needed.

### Integrated Bug Reporting & Support
Submit feedback effortlessly without ever leaving your workflow.
* **In-App Modal:** A beautifully styled Bug Report modal allows users to specify issues, severity, and context messages directly from the sidebar.
* **Live Database Integration:** Submissions are securely routed through a live Node.js Express backend (`twig-server`) and instantly persisted to a remote MongoDB Atlas cluster for administrative review.

### Over-The-Air (OTA) Updates
Ensure you are always running the latest version of Twig.
* **Live Version Checking:** The application securely pings the production Render backend to compare your local software version with the latest release.
* **Smart Prompts:** If an update is detected, an Update Modal alerts you and provides a direct, secure external link to download the newest patch.

### Configuration, Identity & Lifecycle
* **Identity Management:** Configure your Git author identity (name and email) on a global level or override it on a per-repository basis directly within the settings dashboard.
* **Backend Keepalive Architecture:** A silent background polling system runs persistently in the React frontend, ensuring that the cloud-hosted backend server (Render free-tier) never spins down during active development sessions.

---

## Technology Stack & Architecture

Twig leverages an embedded modern web stack within a desktop shell to deliver native-like performance.

* **Desktop Environment:** Electron
* **User Interface:** React 18, TypeScript
* **Build System:** Vite
* **Git Integration:** Node.js `simple-git`
* **Styling & Layout:** Custom Design System (Vanilla CSS, CSS Variables)
* **Backend API:** Node.js, Express, MongoDB Atlas, Mongoose (Hosted on Render)

### Secure IPC Bridge
To maintain strict security boundaries, the React frontend operates in isolation and never interacts directly with the Node.js environment or the host file system. All Git operations and native file dialogs are securely executed in the Electron main process and exposed to the renderer exclusively via a highly restrictive `contextBridge` API.

### Custom Graph Engine
The interactive commit graph is powered by a proprietary, pure JavaScript layout algorithm. This engine handles lane assignment, node positioning, and SVG path generation natively, eliminating reliance on external graphing libraries to guarantee maximum rendering performance.

---

## License

This software is proprietary. Refer to the [LICENSE](file:///e:/portfolio-projects/Twig/LICENSE) file for details.
