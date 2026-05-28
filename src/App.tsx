import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const fallbackRepoPath = "E:\\portfolio-projects\\Twig";

type View = "history" | "staging" | "compare";
type FileStatus = "added" | "modified" | "deleted" | "renamed";

type Commit = {
  hash: string;
  date: string;
  message: string;
  refs: string;
  author_name: string;
  author_email: string;
};

type ChangedFile = {
  path: string;
  status: FileStatus;
};

type GitInspectResult = {
  repoPath: string;
  log: {
    all: Commit[];
    latest: Commit | null;
    total: number;
  };
  branches: {
    all: string[];
    current: string;
  };
  staged: ChangedFile[];
  unstaged: ChangedFile[];
};

type CompareResult = {
  baseBranch: string;
  compareBranch: string;
  ahead: number;
  behind: number;
  baseOnly: Commit[];
  compareOnly: Commit[];
};

type DiffRow = {
  id: string;
  oldNumber: string;
  newNumber: string;
  text: string;
  kind: "added" | "removed" | "context";
};

function repoName(path: string) {
  return path.split(/[\\/]/).filter(Boolean).pop() ?? path;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(parsed);
}

function statusLabel(status: FileStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusLetter(status: FileStatus) {
  return status.charAt(0).toUpperCase();
}

function parseDiffRows(diff: string): DiffRow[] {
  let oldLine = 0;
  let newLine = 0;

  return diff.split(/\r?\n/).map((line, index) => {
    const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);

    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      return {
        id: `${index}-hunk`,
        oldNumber: "",
        newNumber: "",
        text: line,
        kind: "context"
      };
    }

    if (line.startsWith("+") && !line.startsWith("+++")) {
      const row = {
        id: `${index}-add`,
        oldNumber: "",
        newNumber: String(newLine),
        text: line,
        kind: "added" as const
      };
      newLine += 1;
      return row;
    }

    if (line.startsWith("-") && !line.startsWith("---")) {
      const row = {
        id: `${index}-remove`,
        oldNumber: String(oldLine),
        newNumber: "",
        text: line,
        kind: "removed" as const
      };
      oldLine += 1;
      return row;
    }

    const isHeader = line.startsWith("diff --git") || line.startsWith("index ");
    const row = {
      id: `${index}-context`,
      oldNumber: isHeader ? "" : oldLine ? String(oldLine) : "",
      newNumber: isHeader ? "" : newLine ? String(newLine) : "",
      text: line || " ",
      kind: "context" as const
    };

    if (!isHeader && !line.startsWith("---") && !line.startsWith("+++")) {
      oldLine += oldLine ? 1 : 0;
      newLine += newLine ? 1 : 0;
    }

    return row;
  });
}

function fileIcon(status: FileStatus) {
  if (status === "added") {
    return "note_add";
  }

  if (status === "deleted") {
    return "delete";
  }

  return "description";
}

function WelcomeScreen({
  recentRepos,
  onOpen,
  onSelectRecent,
  onClearRecent
}: {
  recentRepos: string[];
  onOpen: () => void;
  onSelectRecent: (path: string) => void;
  onClearRecent: () => void;
}) {
  return (
    <main className="welcome-screen">
      <section className="welcome-card" aria-label="Open repository">
        <div className="welcome-logo">
          <span className="material-symbols-outlined filled">account_tree</span>
        </div>
        <h1>
          <span>Twig</span>
          <small>Version Control, Clarified.</small>
        </h1>

        <button className="primary-wide-button" type="button" onClick={onOpen}>
          <span className="material-symbols-outlined">folder_open</span>
          Open Repository
        </button>

        <div className="recent-header">
          <h2>Recently Opened</h2>
          <button type="button" onClick={onClearRecent}>
            Clear
          </button>
        </div>

        <ul className="recent-list">
          {recentRepos.map((path, index) => (
            <li key={path}>
              <button type="button" onClick={() => onSelectRecent(path)}>
                <span className="material-symbols-outlined">
                  {index === 0 ? "dashboard" : index === 1 ? "terminal" : "public"}
                </span>
                <span>
                  <strong>{repoName(path)}</strong>
                  <code>{path}</code>
                </span>
                <span className="material-symbols-outlined recent-arrow">
                  arrow_forward_ios
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="welcome-links">
          <button type="button">
            <span className="material-symbols-outlined">add</span>
            Clone Repository
          </button>
          <i />
          <button type="button">
            <span className="material-symbols-outlined">settings</span>
            Preferences
          </button>
        </div>
      </section>
    </main>
  );
}

function Sidebar({
  repoPath,
  repo,
  activeView,
  onViewChange,
  onOpen
}: {
  repoPath: string;
  repo: GitInspectResult | null;
  activeView: View;
  onViewChange: (view: View) => void;
  onOpen: () => void;
}) {
  const branches = repo?.branches.all.filter((branch) => !branch.startsWith("remotes/")) ?? [];

  return (
    <aside className="app-sidebar">
      <div className="brand-row">
        <div className="brand-mark">{activeView === "history" ? "T" : "T"}</div>
        <div>
          <strong>Twig Git</strong>
          <span>{repo ? `Current Repo: ${repo.branches.current || "main"}` : "v1.0.4"}</span>
        </div>
      </div>

      <button className="new-repo-button" type="button" onClick={onOpen}>
        <span className="material-symbols-outlined">add</span>
        New Repository
      </button>

      <nav className="side-nav" aria-label="Main navigation">
        <button
          className={activeView === "history" ? "active" : ""}
          type="button"
          onClick={() => onViewChange("history")}
        >
          <span className="material-symbols-outlined">history</span>
          History
        </button>
        <button
          className={activeView === "staging" ? "active" : ""}
          type="button"
          onClick={() => onViewChange("staging")}
        >
          <span className="material-symbols-outlined">move_to_inbox</span>
          Staging
        </button>
        <button
          className={activeView === "compare" ? "active" : ""}
          type="button"
          onClick={() => onViewChange("compare")}
        >
          <span className="material-symbols-outlined">call_split</span>
          Compare
        </button>
        <button type="button">
          <span className="material-symbols-outlined">inventory_2</span>
          Stash
        </button>
      </nav>

      {activeView === "history" ? (
        <div className="branch-group">
          <p>Local Branches</p>
          {branches.slice(0, 4).map((branch) => (
            <span className={branch === repo?.branches.current ? "checked" : ""} key={branch}>
              {branch}
              {branch === repo?.branches.current ? (
                <span className="material-symbols-outlined">check_circle</span>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}

      <div className="sidebar-footer">
        <button type="button">
          <span className="material-symbols-outlined">settings</span>
          Settings
        </button>
        <button type="button">
          <span className="material-symbols-outlined">help</span>
          Support
        </button>
      </div>
    </aside>
  );
}

function TopBar({
  repo,
  activeView,
  onViewChange,
  onRefresh,
  onGitAction
}: {
  repo: GitInspectResult | null;
  activeView: View;
  onViewChange: (view: View) => void;
  onRefresh: () => void;
  onGitAction: (action: "pull" | "push" | "fetch") => void;
}) {
  return (
    <header className="top-bar">
      <div className="top-left">
        {activeView === "staging" ? (
          <span className="branch-chip">
            <span className="material-symbols-outlined">account_tree</span>
            {repo?.branches.current || "main"}
          </span>
        ) : null}
        <nav>
          <button type="button" onClick={() => onViewChange("history")}>
            History
          </button>
          <button
            className={activeView === "staging" ? "selected" : ""}
            type="button"
            onClick={() => onViewChange("staging")}
          >
            Staging
          </button>
          <button
            className={activeView === "compare" ? "selected" : ""}
            type="button"
            onClick={() => onViewChange("compare")}
          >
            Compare
          </button>
        </nav>
      </div>

      <div className="top-actions">
        <button type="button" onClick={() => onGitAction("pull")}>
          Pull
        </button>
        <button type="button" onClick={() => onGitAction("push")}>
          Push
        </button>
        <button type="button" onClick={() => onGitAction("fetch")}>
          Fetch
        </button>
        <span className="divider" />
        <button className="icon-button" type="button">
          <span className="material-symbols-outlined">terminal</span>
        </button>
        <button className="icon-button" type="button" onClick={onRefresh}>
          <span className="material-symbols-outlined">refresh</span>
        </button>
        <span className="divider" />
        <button className="secondary-button" type="button">
          Branch
        </button>
        <button className="primary-button" type="button" onClick={() => onViewChange("staging")}>
          Commit
        </button>
        <span className="avatar-dot" />
      </div>
    </header>
  );
}

function HistoryScreen({
  repo,
  selectedCommit,
  changedFiles,
  selectedFile,
  diffRows,
  loadingFiles,
  loadingDiff,
  fileError,
  onSelectCommit,
  onSelectFile
}: {
  repo: GitInspectResult;
  selectedCommit: Commit | null;
  changedFiles: ChangedFile[];
  selectedFile: string | null;
  diffRows: DiffRow[];
  loadingFiles: boolean;
  loadingDiff: boolean;
  fileError: string | null;
  onSelectCommit: (commit: Commit) => void;
  onSelectFile: (file: ChangedFile) => void;
}) {
  const headHash = repo.log.latest?.hash;

  return (
    <div className="history-grid">
      <main className="history-main">
        <h2>Commit History</h2>
        <ol className="timeline-list">
          {repo.log.all.map((commit) => {
            const isHead = commit.hash === headHash;
            const isSelected = commit.hash === selectedCommit?.hash;

            return (
              <li className={isSelected ? "timeline-item selected" : "timeline-item"} key={commit.hash}>
                <span className={isHead ? "timeline-node head" : "timeline-node"} />
                <button type="button" onClick={() => onSelectCommit(commit)}>
                  <span className="commit-card-title">
                    <strong>{commit.message}</strong>
                    <span>
                      {isHead ? <em>HEAD</em> : null}
                      <code>{commit.hash.slice(0, 7)}</code>
                    </span>
                  </span>
                  <span className="commit-author-row">
                    <b>{initials(commit.author_name)}</b>
                    {commit.author_name}
                    <i />
                    {formatDate(commit.date)}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </main>

      <aside className="commit-inspector">
        <div className="inspector-header">
          <h2>Commit Details</h2>
          <button className="icon-button" type="button">
            <span className="material-symbols-outlined">more_vert</span>
          </button>
        </div>
        <div className="inspector-files">
          <h3>Changed Files ({changedFiles.length})</h3>
          {loadingFiles ? <p className="muted">Loading changed files...</p> : null}
          {fileError ? <p className="error-card">{fileError}</p> : null}
          {changedFiles.map((file) => (
            <button
              className={selectedFile === file.path ? "file-row selected" : "file-row"}
              key={file.path}
              type="button"
              onClick={() => onSelectFile(file)}
            >
              <span className={`status-square ${file.status}`}>{statusLetter(file.status)}</span>
              <code>{file.path}</code>
            </button>
          ))}
        </div>
        <DiffPanel
          diffRows={diffRows}
          filePath={selectedFile}
          isLoading={loadingDiff}
        />
      </aside>
    </div>
  );
}

function DiffPanel({
  diffRows,
  filePath,
  isLoading
}: {
  diffRows: DiffRow[];
  filePath: string | null;
  isLoading: boolean;
}) {
  return (
    <div className="diff-panel">
      <div className="diff-toolbar">
        <code>{filePath ?? "Select a file"}</code>
        <span>{diffRows.find((row) => row.text.startsWith("@@"))?.text ?? ""}</span>
      </div>
      {isLoading ? (
        <p className="muted">Loading diff...</p>
      ) : diffRows.length > 0 ? (
        <div className="diff-table">
          {diffRows.map((row) => (
            <div className={`diff-row ${row.kind}`} key={row.id}>
              <span>{row.oldNumber}</span>
              <span>{row.newNumber}</span>
              <code>{row.text}</code>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">Choose a changed file to view its diff.</p>
      )}
    </div>
  );
}

function StagingScreen({
  repo,
  summary,
  description,
  message,
  workingDiffRows,
  selectedStageFile,
  onSummaryChange,
  onDescriptionChange,
  onStage,
  onUnstage,
  onCommit,
  onSelectWorkingFile
}: {
  repo: GitInspectResult;
  summary: string;
  description: string;
  message: string | null;
  workingDiffRows: DiffRow[];
  selectedStageFile: string | null;
  onSummaryChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onStage: (path?: string) => void;
  onUnstage: (path?: string) => void;
  onCommit: () => void;
  onSelectWorkingFile: (file: ChangedFile, staged: boolean) => void;
}) {
  return (
    <main className="staging-screen">
      <div className="stage-columns">
        <StageBox
          actionLabel="Stage All"
          files={repo.unstaged}
          title="Unstaged Changes"
          tone="unstaged"
          onAction={() => onStage()}
          onFileAction={(path) => onStage(path)}
          onSelectFile={(file) => onSelectWorkingFile(file, false)}
        />
        <div className="stage-divider" />
        <StageBox
          actionLabel="Unstage All"
          files={repo.staged}
          title="Staged Changes"
          tone="staged"
          onAction={() => onUnstage()}
          onFileAction={(path) => onUnstage(path)}
          onSelectFile={(file) => onSelectWorkingFile(file, true)}
        />
      </div>

      {selectedStageFile ? (
        <div className="stage-diff-card">
          <DiffPanel diffRows={workingDiffRows} filePath={selectedStageFile} isLoading={false} />
        </div>
      ) : null}

      <section className="commit-box">
        <span className="avatar-dot large" />
        <div className="commit-inputs">
          <input
            placeholder="Summary (required)"
            value={summary}
            onChange={(event) => onSummaryChange(event.target.value)}
          />
          <textarea
            placeholder="Description..."
            rows={3}
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
          />
        </div>
        <div className="commit-box-footer">
          <span>
            <span className="material-symbols-outlined">history</span>
            Amend
          </span>
          <div>
            <button className="secondary-button" type="button">
              Cancel
            </button>
            <button className="primary-button" type="button" onClick={onCommit}>
              <span className="material-symbols-outlined">done</span>
              Commit
            </button>
          </div>
        </div>
        {message ? <p className="status-message">{message}</p> : null}
      </section>
    </main>
  );
}

function StageBox({
  title,
  files,
  actionLabel,
  tone,
  onAction,
  onFileAction,
  onSelectFile
}: {
  title: string;
  files: ChangedFile[];
  actionLabel: string;
  tone: "staged" | "unstaged";
  onAction: () => void;
  onFileAction: (path: string) => void;
  onSelectFile: (file: ChangedFile) => void;
}) {
  return (
    <section className="stage-box">
      <header>
        <h2>
          <i className={tone} />
          {title}
          <span>{files.length}</span>
        </h2>
        <button type="button" onClick={onAction}>
          {actionLabel}
        </button>
      </header>
      <ul>
        {files.map((file) => (
          <li key={`${tone}-${file.path}`}>
            <button className="stage-file-main" type="button" onClick={() => onSelectFile(file)}>
              <span className={`material-symbols-outlined file-icon ${file.status}`}>
                {fileIcon(file.status)}
              </span>
              <span>
                <code>{file.path}</code>
                <small>{statusLabel(file.status)}</small>
              </span>
            </button>
            <button className="stage-file-action" type="button" onClick={() => onFileAction(file.path)}>
              <span className="material-symbols-outlined">{tone === "staged" ? "remove" : "add"}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CompareScreen({
  repo,
  compare,
  baseBranch,
  compareBranch,
  onBaseChange,
  onCompareChange
}: {
  repo: GitInspectResult;
  compare: CompareResult | null;
  baseBranch: string;
  compareBranch: string;
  onBaseChange: (branch: string) => void;
  onCompareChange: (branch: string) => void;
}) {
  const branches = repo.branches.all.filter((branch) => !branch.startsWith("remotes/"));
  const baseCommits = compare?.baseOnly ?? [];
  const compareCommits = compare?.compareOnly ?? [];

  return (
    <main className="compare-screen">
      <div className="compare-heading">
        <div>
          <h2>Compare Branches</h2>
          <p>
            Comparing{" "}
            <select value={compareBranch} onChange={(event) => onCompareChange(event.target.value)}>
              {branches.map((branch) => (
                <option key={branch}>{branch}</option>
              ))}
            </select>{" "}
            to base{" "}
            <select value={baseBranch} onChange={(event) => onBaseChange(event.target.value)}>
              {branches.map((branch) => (
                <option key={branch}>{branch}</option>
              ))}
            </select>
          </p>
        </div>
        <div className="compare-counts">
          <strong>
            {compare?.ahead ?? 0}
            <span>Ahead</span>
          </strong>
          <strong>
            {compare?.behind ?? 0}
            <span>Behind</span>
          </strong>
        </div>
      </div>

      <section className="compare-board">
        <header>
          <div>
            <span className="material-symbols-outlined">call_split</span>
            <code>{baseBranch}</code>
            <b>Base</b>
          </div>
          <div>
            <span className="material-symbols-outlined">call_split</span>
            <code>{compareBranch}</code>
            <b>Compare</b>
          </div>
        </header>
        <div className="compare-lanes">
          <div className="lane left">
            {baseCommits.length === 0 ? <p className="muted">No base-only commits.</p> : null}
            {baseCommits.map((commit) => (
              <CompareCommit align="right" commit={commit} key={commit.hash} />
            ))}
          </div>
          <div className="center-line">
            <span />
            <em>Diverged</em>
            {compareCommits.map((commit) => (
              <span key={commit.hash} />
            ))}
          </div>
          <div className="lane right">
            {compareCommits.length === 0 ? <p className="muted">No compare-only commits.</p> : null}
            {compareCommits.map((commit) => (
              <CompareCommit align="left" commit={commit} key={commit.hash} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function CompareCommit({ commit, align }: { commit: Commit; align: "left" | "right" }) {
  return (
    <article className={`compare-commit ${align}`}>
      <div>
        <code>{commit.hash.slice(0, 7)}</code>
        <span>{formatDate(commit.date)}</span>
      </div>
      <p>{commit.message}</p>
      <small>
        <span className="avatar-mini">{initials(commit.author_name).slice(0, 1)}</span>
        {commit.author_name}
      </small>
    </article>
  );
}

function App() {
  const [repoPath, setRepoPath] = useState<string | null>(() => {
    return localStorage.getItem("twig-current-repo");
  });
  const [recentRepos, setRecentRepos] = useState<string[]>(() => {
    const saved = localStorage.getItem("twig-recent-repos");
    return saved ? JSON.parse(saved) : [fallbackRepoPath];
  });
  const [repo, setRepo] = useState<GitInspectResult | null>(null);
  const [activeView, setActiveView] = useState<View>("history");
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null);
  const [changedFiles, setChangedFiles] = useState<ChangedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [diffRows, setDiffRows] = useState<DiffRow[]>([]);
  const [workingDiffRows, setWorkingDiffRows] = useState<DiffRow[]>([]);
  const [selectedStageFile, setSelectedStageFile] = useState<string | null>(null);
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [loadingRepo, setLoadingRepo] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [loadingDiff, setLoadingDiff] = useState(false);
  const [baseBranch, setBaseBranch] = useState("");
  const [compareBranch, setCompareBranch] = useState("");
  const [compare, setCompare] = useState<CompareResult | null>(null);

  const git = window.electron.git;

  function rememberRepo(path: string) {
    setRepoPath(path);
    localStorage.setItem("twig-current-repo", path);
    setRecentRepos((current) => {
      const next = [path, ...current.filter((item) => item !== path)].slice(0, 5);
      localStorage.setItem("twig-recent-repos", JSON.stringify(next));
      return next;
    });
  }

  function openRepository() {
    window.electron.openRepositoryFolder().then((path) => {
      if (path) {
        rememberRepo(path);
      }
    });
  }

  function refreshRepo() {
    if (!repoPath) {
      return;
    }

    setLoadingRepo(true);
    setError(null);
    git
      .inspect(repoPath)
      .then((result) => {
        setRepo(result);
        setSelectedCommit(result.log.latest);
        setChangedFiles([]);
        setSelectedFile(null);
        setDiffRows([]);
        const branches = result.branches.all.filter((branch) => !branch.startsWith("remotes/"));
        const current = result.branches.current || branches[0] || "main";
        setBaseBranch((value) => value || branches.find((branch) => branch !== current) || current);
        setCompareBranch((value) => value || current);
      })
      .catch((loadError) => {
        setError(String(loadError?.stack ?? loadError));
      })
      .finally(() => setLoadingRepo(false));
  }

  useEffect(() => {
    refreshRepo();
  }, [repoPath]);

  useEffect(() => {
    if (!repoPath || !baseBranch || !compareBranch || baseBranch === compareBranch) {
      setCompare(null);
      return;
    }

    git.compareBranches(repoPath, baseBranch, compareBranch).then(setCompare).catch(() => {
      setCompare(null);
    });
  }, [repoPath, baseBranch, compareBranch]);

  useEffect(() => {
    if (!repoPath) {
      return;
    }

    if (!selectedCommit) {
      return;
    }

    setChangedFiles([]);
    setSelectedFile(null);
    setDiffRows([]);
    setFileError(null);
    setLoadingFiles(true);
    git
      .changedFiles(repoPath, selectedCommit.hash)
      .then(setChangedFiles)
      .catch((loadError) => setFileError(String(loadError?.stack ?? loadError)))
      .finally(() => setLoadingFiles(false));
  }, [repoPath, selectedCommit?.hash]);

  function selectCommit(commit: Commit) {
    setSelectedCommit(commit);
  }

  function selectHistoryFile(file: ChangedFile) {
    if (!repoPath || !selectedCommit) {
      return;
    }

    setSelectedFile(file.path);
    setDiffRows([]);
    setLoadingDiff(true);
    git
      .diff(repoPath, selectedCommit.hash, file.path)
      .then((diff) => setDiffRows(parseDiffRows(diff)))
      .finally(() => setLoadingDiff(false));
  }

  function selectWorkingFile(file: ChangedFile, staged: boolean) {
    if (!repoPath) {
      return;
    }

    setSelectedStageFile(file.path);
    git.workingDiff(repoPath, file.path, staged).then((diff) => setWorkingDiffRows(parseDiffRows(diff)));
  }

  function stage(path?: string) {
    if (!repoPath) {
      return;
    }

    git.stage(repoPath, path).then(refreshRepo);
  }

  function unstage(path?: string) {
    if (!repoPath) {
      return;
    }

    git.unstage(repoPath, path).then(refreshRepo);
  }

  function commit() {
    if (!repoPath || !summary.trim()) {
      setMessage("Write a commit summary first.");
      return;
    }

    git
      .commit(repoPath, summary.trim(), description.trim())
      .then(() => {
        setSummary("");
        setDescription("");
        setMessage("Commit created.");
        refreshRepo();
      })
      .catch((commitError) => setMessage(String(commitError?.message ?? commitError)));
  }

  function gitAction(action: "pull" | "push" | "fetch") {
    if (!repoPath) {
      return;
    }

    git[action](repoPath)
      .then(() => {
        setMessage(`${action} completed.`);
        refreshRepo();
      })
      .catch((actionError) => setMessage(String(actionError?.message ?? actionError)));
  }

  const historyScreen = useMemo(() => {
    if (!repo) {
      return null;
    }

    return (
      <HistoryScreen
        changedFiles={changedFiles}
        diffRows={diffRows}
        fileError={fileError}
        loadingDiff={loadingDiff}
        loadingFiles={loadingFiles}
        repo={repo}
        selectedCommit={selectedCommit}
        selectedFile={selectedFile}
        onSelectCommit={selectCommit}
        onSelectFile={selectHistoryFile}
      />
    );
  }, [repo, changedFiles, diffRows, fileError, loadingDiff, loadingFiles, selectedCommit, selectedFile]);

  if (!repoPath) {
    return (
      <WelcomeScreen
        recentRepos={recentRepos}
        onClearRecent={() => {
          setRecentRepos([]);
          localStorage.removeItem("twig-recent-repos");
        }}
        onOpen={openRepository}
        onSelectRecent={rememberRepo}
      />
    );
  }

  return (
    <div className="twig-app">
      <Sidebar
        activeView={activeView}
        repo={repo}
        repoPath={repoPath}
        onOpen={openRepository}
        onViewChange={setActiveView}
      />
      <div className="app-workspace">
        <TopBar
          activeView={activeView}
          repo={repo}
          onGitAction={gitAction}
          onRefresh={refreshRepo}
          onViewChange={setActiveView}
        />
        {error ? <p className="error-banner">{error}</p> : null}
        {loadingRepo || !repo ? (
          <main className="loading-canvas">Loading repository...</main>
        ) : activeView === "history" ? (
          historyScreen
        ) : activeView === "staging" ? (
          <StagingScreen
            description={description}
            message={message}
            repo={repo}
            selectedStageFile={selectedStageFile}
            summary={summary}
            workingDiffRows={workingDiffRows}
            onCommit={commit}
            onDescriptionChange={setDescription}
            onSelectWorkingFile={selectWorkingFile}
            onStage={stage}
            onSummaryChange={setSummary}
            onUnstage={unstage}
          />
        ) : (
          <CompareScreen
            baseBranch={baseBranch}
            compare={compare}
            compareBranch={compareBranch}
            repo={repo}
            onBaseChange={setBaseBranch}
            onCompareChange={setCompareBranch}
          />
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
