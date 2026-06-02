<div align="center">
  <img src="https://raw.githubusercontent.com/Dvij-Joshi/Twig/main/twig-website/public/logo.png" alt="Twig Logo" width="120" height="120" />
  <h1>Twig</h1>
  <p><b>Git, finally visual. An enterprise-grade Git client built for professional developers.</b></p>
</div>

---

Twig is a comprehensive, visually-driven desktop Git client engineered for professional developers and teams. By abstracting command-line operations into an intuitive, high-performance interface, Twig accelerates daily version control workflows without compromising on advanced capabilities or granular control.

Built on modern web technologies and encapsulated within a secure Electron environment, Twig offers unparalleled responsiveness, a stunning aesthetic, and rock-solid reliability.

## 🚀 The Twig Ecosystem

Twig is now a complete ecosystem consisting of three core pillars within this monorepo:

1. **`twig-app` (Desktop Client):** The core Electron-based visual Git client.
2. **`twig-website` (Web & Dashboard):** The official landing page and the Admin Analytics Dashboard for managing the Twig ecosystem.
3. **`twig-server` (Backend API):** The Node.js Express server powering real-time analytics, bug reporting, waitlists, and Pro tier surveys.

## ✨ Core Features

### 🔍 Visual Commit History & Graph
* **Interactive Commit Graph:** Understand the architectural structure of your repository at a glance with a custom-built, interactive vector graph.
* **Detailed Inspection:** Select any commit to view a list of changed files alongside a side-by-side or unified line-by-line diff.
* **Point-in-Time Checkout:** Instantly checkout previous commits directly from the inspector.

### 🛠️ Streamlined Staging & Committing
* **Granular Control:** Stage individual files or stage all working-tree changes simultaneously.
* **Inline Diffs:** Review exact line-by-line modifications in any working-tree file prior to committing.
* **AI-Assisted Commits:** Generate intelligent, context-aware commit messages using integrated AI tools.

### 🌐 Remote Operations & Synchronization
* **Safe Execution:** Operations such as Push, Pull, and Fetch initiate a confirmation panel detailing the exact scope of the upcoming action.
* **Preview Changes:** Audit incoming and outgoing commits, and view precise ahead/behind metrics before finalizing network operations.

### 🛡️ Advanced `.gitignore` Manager
* **Native File Pickers:** Utilize native operating system dialogs to visually select files and folders to ignore.
* **Quick-Add Inputs:** Instantly type and add common wildcard patterns directly from a toolbar.

### 📈 Twig Admin Dashboard
* **Real-time Analytics:** Track daily visits, app downloads, and waitlist signups in real-time.
* **Pro Tier Surveys:** Analyze user feedback for the upcoming Twig Pro features directly from the web dashboard.
* **Bug Reports:** Seamlessly manage user bug reports submitted directly from the desktop app.
* **Secure Access:** The dashboard is protected via JWT authentication and securely interfaces with our MongoDB Atlas backend.

## 🏗️ Technology Stack

Twig leverages an embedded modern web stack within a desktop shell to deliver native-like performance.

* **Desktop Environment:** Electron
* **Web Frontend:** React 18, Vite, Vanilla CSS
* **Backend API:** Node.js, Express, MongoDB Atlas, Mongoose
* **Git Integration:** Node.js `simple-git`
* **Secure IPC Bridge:** Strict contextBridge API for secure communication between React and the local file system.

## 📥 Installation

Twig is currently in private beta. Join the waitlist on our [website](https://twig-website.vercel.app/) to get early access!

---

<div align="center">
  <p>Built with ❤️ by <a href="https://github.com/Dvij-Joshi">Dvij Joshi</a></p>
</div>
