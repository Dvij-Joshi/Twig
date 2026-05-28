const { contextBridge, ipcRenderer } = require("electron");
const simpleGit = require("simple-git");

function repoGit(repoPath) {
  return simpleGit({ baseDir: repoPath });
}

contextBridge.exposeInMainWorld("electron", {
  platform: process.platform,
  openRepositoryFolder() {
    return ipcRenderer.invoke("repo:open-folder");
  },
  git: {
    log(repoPath) {
      return repoGit(repoPath).log();
    },
    branches(repoPath) {
      return repoGit(repoPath).branch();
    },
    status(repoPath) {
      return repoGit(repoPath).status();
    },
    async inspect(repoPath) {
      const git = repoGit(repoPath);
      const [log, branches, status] = await Promise.all([
        git.log(),
        git.branch(),
        git.status()
      ]);

      return {
        repoPath,
        log,
        branches,
        status
      };
    }
  }
});
