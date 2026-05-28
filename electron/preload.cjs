const { contextBridge, ipcRenderer } = require("electron");
const simpleGit = require("simple-git");

function repoGit(repoPath) {
  return simpleGit({ baseDir: repoPath });
}

function statusFromCode(code) {
  if (code === "A" || code === "?") {
    return "added";
  }

  if (code === "D") {
    return "deleted";
  }

  if (code === "R") {
    return "renamed";
  }

  return "modified";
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
      return {
        path,
        status: statusFromCode(statusCode)
      };
    });
}

function parseLog(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [hash, author_name, date, message] = line.split("\x1f");

      return {
        hash,
        author_name,
        author_email: "",
        date,
        message,
        refs: ""
      };
    });
}

function mapStatusFiles(status) {
  return {
    staged: status.files
      .filter((file) => file.index && file.index !== " " && file.index !== "?")
      .map((file) => ({
        path: file.path,
        status: statusFromCode(file.index)
      })),
    unstaged: status.files
      .filter((file) => file.working_dir && file.working_dir !== " ")
      .map((file) => ({
        path: file.path,
        status: statusFromCode(file.working_dir)
      }))
  };
}

async function getStatusDetails(repoPath) {
  const status = await repoGit(repoPath).status();
  return {
    ...status,
    ...mapStatusFiles(status)
  };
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
    async workingDiff(repoPath, filePath, staged) {
      const args = staged ? ["--cached", "--", filePath] : ["--", filePath];
      return await repoGit(repoPath).diff(args);
    },
    async statusDetails(repoPath) {
      return await getStatusDetails(repoPath);
    },
    async stage(repoPath, filePath) {
      await repoGit(repoPath).add(filePath ? [filePath] : ".");
      return await getStatusDetails(repoPath);
    },
    async unstage(repoPath, filePath) {
      const args = ["reset", "HEAD"];
      if (filePath) {
        args.push("--", filePath);
      }
      await repoGit(repoPath).raw(args);
      return await getStatusDetails(repoPath);
    },
    async commit(repoPath, summary, description) {
      const message = description ? `${summary}\n\n${description}` : summary;
      return await repoGit(repoPath).commit(message);
    },
    fetch(repoPath) {
      return repoGit(repoPath).fetch();
    },
    pull(repoPath) {
      return repoGit(repoPath).pull();
    },
    push(repoPath) {
      return repoGit(repoPath).push();
    },
    async compareBranches(repoPath, baseBranch, compareBranch) {
      const git = repoGit(repoPath);
      const range = `${baseBranch}...${compareBranch}`;
      const counts = await git
        .raw(["rev-list", "--left-right", "--count", range])
        .catch(() => "0\t0");
      const [behindRaw, aheadRaw] = counts.trim().split(/\s+/);
      const baseOnly = await git
        .raw([
          "log",
          "--pretty=format:%H%x1f%an%x1f%ad%x1f%s",
          "--date=iso",
          `${compareBranch}..${baseBranch}`
        ])
        .catch(() => "");
      const compareOnly = await git
        .raw([
          "log",
          "--pretty=format:%H%x1f%an%x1f%ad%x1f%s",
          "--date=iso",
          `${baseBranch}..${compareBranch}`
        ])
        .catch(() => "");

      return {
        baseBranch,
        compareBranch,
        behind: Number(behindRaw || 0),
        ahead: Number(aheadRaw || 0),
        baseOnly: parseLog(baseOnly),
        compareOnly: parseLog(compareOnly)
      };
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
        status,
        ...mapStatusFiles(status)
      };
    }
  }
});
