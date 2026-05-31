const { contextBridge, ipcRenderer, shell } = require("electron");
const simpleGit = require("simple-git");
const fs = require("fs");
const os = require("os");
const path = require("path");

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

// Parse the decorated log format: hash\x1fauthor\x1fdate\x1fmessage\x1frefs
function parseDecoratedLog(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("\x1f");
      const [hash, author_name, date, message, refs = ""] = parts;
      return { hash, author_name, author_email: "", date, message, refs };
    });
}

contextBridge.exposeInMainWorld("electron", {
  platform: process.platform,
  openExternal(url) {
    return shell.openExternal(url);
  },
  openRepositoryFolder() {
    return ipcRenderer.invoke("repo:open-folder");
  },
  selectCloneTarget() {
    return ipcRenderer.invoke("repo:select-clone-target");
  },
  selectFile(defaultPath) {
    return ipcRenderer.invoke("file:select-single", defaultPath);
  },
  selectFolder(defaultPath) {
    return ipcRenderer.invoke("folder:select-single", defaultPath);
  },
  git: {
    async readGitignore(repoPath) {
      const gitignorePath = path.join(repoPath, ".gitignore");
      try {
        return fs.readFileSync(gitignorePath, "utf8");
      } catch (err) {
        return "";
      }
    },
    async writeGitignore(repoPath, content) {
      const gitignorePath = path.join(repoPath, ".gitignore");
      fs.writeFileSync(gitignorePath, content, "utf8");
    },
    log(repoPath) {
      return repoGit(repoPath).log();
    },
    branches(repoPath) {
      return repoGit(repoPath).branch();
    },
    status(repoPath) {
      return repoGit(repoPath).status();
    },
    async clone(url, localPath) {
      await simpleGit().clone(url, localPath);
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
    async fetch(repoPath) {
      await repoGit(repoPath).fetch();
    },
    async pull(repoPath) {
      await repoGit(repoPath).pull();
    },
    async push(repoPath) {
      await repoGit(repoPath).push(["--set-upstream", "origin", "HEAD"]);
    },
    async checkout(repoPath, branch) {
      await repoGit(repoPath).checkout(branch);
    },
    async createBranch(repoPath, name, checkoutImmediately) {
      const git = repoGit(repoPath);
      if (checkoutImmediately) {
        await git.checkoutLocalBranch(name);
      } else {
        await git.branch([name]);
      }
    },
    async mergeBranch(repoPath, source) {
      await repoGit(repoPath).merge([source, "--no-edit"]);
    },
    async deleteBranch(repoPath, name) {
      await repoGit(repoPath).branch(["-d", name]);
    },
    // Returns remote tracking info for the current branch without mutating the repo.
    // Runs: fetch --dry-run (so remote refs are up-to-date), then queries ahead/behind
    // counts and pending commit lists in both directions.
    async remoteInfo(repoPath) {
      const git = repoGit(repoPath);

      // 1. Silently update remote refs so counts are accurate
      await git.fetch(["--dry-run"]).catch(() => {});

      // 2. Current branch and its upstream
      const status = await git.status();
      const currentBranch = status.current || "";
      const trackingBranch = status.tracking || "";
      const remotesStr = await git.raw(["remote"]).catch(() => "");
      const remotes = remotesStr.split("\n").map(r => r.trim()).filter(Boolean);

      if (!trackingBranch) {
        return {
          currentBranch,
          trackingBranch: "",
          remotes,
          ahead: 0,
          behind: 0,
          incoming: [],
          outgoing: []
        };
      }

      // 3. Ahead / behind counts
      const countRaw = await git
        .raw(["rev-list", "--left-right", "--count", `${trackingBranch}...HEAD`])
        .catch(() => "0\t0");
      const [behindRaw, aheadRaw] = countRaw.trim().split(/\s+/);
      const ahead = Number(aheadRaw || 0);
      const behind = Number(behindRaw || 0);

      const FMT = "--pretty=format:%H\x1f%an\x1f%ad\x1f%s";

      // 4. Outgoing: local commits not on remote (what push would send)
      const outRaw = await git
        .raw(["log", FMT, "--date=iso", `${trackingBranch}..HEAD`])
        .catch(() => "");

      // 5. Incoming: remote commits not yet local (what pull would bring)
      const inRaw = await git
        .raw(["log", FMT, "--date=iso", `HEAD..${trackingBranch}`])
        .catch(() => "");

      return {
        currentBranch,
        trackingBranch,
        remotes,
        ahead,
        behind,
        incoming: parseLog(inRaw),
        outgoing: parseLog(outRaw)
      };
    },
    // Returns commits filtered by an optional branch ref and/or author pattern.
    // Both filters are applied at the git layer for accuracy.
    async filteredLog(repoPath, branch, author) {
      const args = [
        "log",
        "--pretty=format:%H\x1f%an\x1f%ad\x1f%s\x1f%D",
        "--date=iso",
        "--max-count=500"
      ];
      if (author) {
        args.push(`--author=${author}`);
      }
      if (branch) {
        args.push(branch);
      }
      const output = await repoGit(repoPath).raw(args).catch(() => "");
      return parseDecoratedLog(output);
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
    // Graph log: same as inspect log but includes parent hashes so the UI can
    // draw branch/merge lines.  Format: hash SP parent1 SP parent2 ... \x1f author \x1f date \x1f subject \x1f refs
    async graphLog(repoPath) {
      const git = repoGit(repoPath);
      const raw = await git
        .raw([
          "log",
          "--all",
          "--pretty=format:%H %P\x1f%an\x1f%ad\x1f%s\x1f%D",
          "--date=iso",
          "--max-count=300"
        ])
        .catch(() => "");

      return raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [hashParents, author_name = "", date = "", message = "", refs = ""] =
            line.split("\x1f");
          const [hash, ...parentArr] = hashParents.trim().split(/\s+/);
          return {
            hash,
            parents: parentArr.filter(Boolean),
            author_name,
            author_email: "",
            date,
            message,
            refs
          };
        });
    },
    async inspect(repoPath) {
      const git = repoGit(repoPath);
      // Use decorated log so each commit carries its branch/tag refs
      const [rawLog, branches, status] = await Promise.all([
        git.raw([
          "log",
          "--pretty=format:%H\x1f%an\x1f%ad\x1f%s\x1f%D",
          "--date=iso",
          "--max-count=500"
        ]),
        git.branch(["-a"]),
        git.status()
      ]);

      const allCommits = parseDecoratedLog(rawLog);
      const log = {
        all: allCommits,
        latest: allCommits[0] ?? null,
        total: allCommits.length
      };

      return {
        repoPath,
        log,
        branches,
        status,
        ...mapStatusFiles(status)
      };
    },

    // ── Stash operations ──────────────────────────────────────────
    // stashList returns every entry in the stash as a structured object.
    // git stash list --format uses %gd (ref), %gs (subject), %ai (date).
    async stashList(repoPath) {
      const output = await repoGit(repoPath)
        .raw(["stash", "list", "--format=%gd\x1f%gs\x1f%ai"])
        .catch(() => "");

      return output
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
          const [ref = "", subject = "", date = ""] = line.split("\x1f");
          // ref looks like "stash@{0}"
          const indexMatch = ref.match(/\{(\d+)\}/);
          const index = indexMatch ? Number(indexMatch[1]) : 0;
          // subject looks like "On main: my message" or "WIP on main: abc123 commit"
          const branchMatch = subject.match(/^(?:WIP )?[Oo]n ([^:]+):/);
          const branch = branchMatch ? branchMatch[1].trim() : "";
          // strip the "On branch: " prefix to get just the user message
          const msgMatch = subject.match(/^(?:WIP )?[Oo]n [^:]+: (.+)$/);
          const message = msgMatch ? msgMatch[1].trim() : subject.trim();
          return { index, ref, message, branch, date };
        });
    },

    async stashSave(repoPath, message) {
      const args = ["stash", "push"];
      if (message && message.trim()) {
        args.push("-m", message.trim());
      }
      await repoGit(repoPath).raw(args);
    },

    async stashPop(repoPath, index) {
      await repoGit(repoPath).raw(["stash", "pop", `stash@{${index}}`]);
    },

    async stashApply(repoPath, index) {
      await repoGit(repoPath).raw(["stash", "apply", `stash@{${index}}`]);
    },

    async stashDrop(repoPath, index) {
      await repoGit(repoPath).raw(["stash", "drop", `stash@{${index}}`]);
    },

    async init(repoPath) {
      const git = repoGit(repoPath);
      await git.init();
      // Create an empty initial commit to ensure log commands work
      await git.raw(["commit", "--allow-empty", "-m", "Initial commit"]);
    },

    async addRemote(repoPath, name, url) {
      const git = repoGit(repoPath);
      // Remove existing remote with same name if present (idempotent)
      await git.raw(["remote", "remove", name]).catch(() => {});
      await git.raw(["remote", "add", name, url]);
    },

    async setRemoteUrl(repoPath, name, url) {
      const git = repoGit(repoPath);
      const existing = await git.raw(["remote"]).catch(() => "");
      if (existing.split("\n").map(r => r.trim()).includes(name)) {
        await git.raw(["remote", "set-url", name, url]);
      } else {
        await git.raw(["remote", "add", name, url]);
      }
    },

    async getRemoteUrl(repoPath, name) {
      try {
        const url = await repoGit(repoPath).raw(["remote", "get-url", name]);
        return url.trim();
      } catch {
        return "";
      }
    },

    async getConfig(repoPath, key) {
      try {
        const val = await repoGit(repoPath).raw(["config", key]);
        return val.trim();
      } catch {
        return "";
      }
    },

    async setConfig(repoPath, key, value) {
      await repoGit(repoPath).raw(["config", key, value]);
    },

    async getUniqueAuthors(repoPath) {
      try {
        const output = await repoGit(repoPath).raw(["log", "--format=%an\x1f%ae", "--all"]);
        const lines = output.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const unique = new Set(lines);
        return Array.from(unique).map(line => {
          const [name, email] = line.split("\x1f");
          return { name, email };
        });
      } catch {
        return [];
      }
    },

    async rewriteAuthors(repoPath, mappings) {
      const git = repoGit(repoPath);
      // Fetch origin url
      let originUrl = "";
      try {
        originUrl = (await git.raw(["remote", "get-url", "origin"])).trim();
      } catch {}
      
      // Build mailmap content
      const mailmapLines = mappings.map(m => `${m.newName} <${m.newEmail}> ${m.oldName} <${m.oldEmail}>`);
      const mailmapContent = mailmapLines.join("\n");
      
      const mailmapPath = path.join(os.tmpdir(), "twig-mailmap-" + Date.now() + ".txt");
      fs.writeFileSync(mailmapPath, mailmapContent, "utf8");
      
      // Run filter-repo
      await git.raw(["filter-repo", "--mailmap", mailmapPath, "--force"]);
      
      // Add remote back and push
      if (originUrl) {
        await git.raw(["remote", "add", "origin", originUrl]);
        await git.raw(["push", "--force", "origin", "main"]);
      }
    }
  }
});
