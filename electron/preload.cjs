const { contextBridge, ipcRenderer } = require("electron");
const simpleGit = require("simple-git");

function repoGit(repoPath) {
  return simpleGit({ baseDir: repoPath });
}

function parseChangedFiles(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [rawStatus, ...paths] = line.split(/\s+/);
      const statusCode = rawStatus.charAt(0);
      const path = paths[paths.length - 1] ?? "";
      const status =
        statusCode === "A" ? "added" : statusCode === "D" ? "deleted" : "modified";

      return {
        path,
        status
      };
    });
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
    async changedFiles(repoPath, commitHash) {
      const output = await repoGit(repoPath).raw([
        "show",
        "--name-status",
        "--format=",
        commitHash
      ]);

      return parseChangedFiles(output);
    },
    async diff(repoPath, commitHash, filePath) {
      return await repoGit(repoPath).diff([`${commitHash}^!`, "--", filePath]);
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
