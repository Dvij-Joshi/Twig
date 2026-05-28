import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const defaultRepoPath = "E:\\portfolio-projects\\Twig";

type Commit = {
  hash: string;
  date: string;
  message: string;
  refs: string;
  author_name: string;
  author_email: string;
};

type GitInspectResult = {
  repoPath: string;
  log: {
    all: Commit[];
    latest: Commit | null;
    total: number;
  };
};

type ChangedFile = {
  path: string;
  status: "added" | "modified" | "deleted";
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

function App() {
  const [repoPath, setRepoPath] = useState(defaultRepoPath);
  const [repo, setRepo] = useState<GitInspectResult | null>(null);
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null);
  const [changedFiles, setChangedFiles] = useState<ChangedFile[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [fileDiff, setFileDiff] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [diffError, setDiffError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [isDiffLoading, setIsDiffLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setFileError(null);
    setDiffError(null);
    setSelectedCommit(null);
    setChangedFiles([]);
    setSelectedFilePath(null);
    setFileDiff("");

    window.electron.git
      .inspect(repoPath)
      .then((output) => {
        setRepo(output);
      })
      .catch((error) => {
        setRepo(null);
        setError(String(error?.stack ?? error));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [repoPath]);

  function selectCommit(commit: Commit) {
    setSelectedCommit(commit);
    setChangedFiles([]);
    setSelectedFilePath(null);
    setFileDiff("");
    setFileError(null);
    setDiffError(null);
    setIsFileLoading(true);

    window.electron.git
      .changedFiles(repoPath, commit.hash)
      .then((files) => {
        setChangedFiles(files);
      })
      .catch((error) => {
        setFileError(String(error?.stack ?? error));
      })
      .finally(() => {
        setIsFileLoading(false);
      });
  }

  function selectFile(filePath: string) {
    if (!selectedCommit) {
      return;
    }

    setSelectedFilePath(filePath);
    setFileDiff("");
    setDiffError(null);
    setIsDiffLoading(true);

    window.electron.git
      .diff(repoPath, selectedCommit.hash, filePath)
      .then((diff) => {
        setFileDiff(diff);
      })
      .catch((error) => {
        setDiffError(String(error?.stack ?? error));
      })
      .finally(() => {
        setIsDiffLoading(false);
      });
  }

  function getDiffLineClass(line: string) {
    if (line.startsWith("+") && !line.startsWith("+++")) {
      return "diff-line diff-line-added";
    }

    if (line.startsWith("-") && !line.startsWith("---")) {
      return "diff-line diff-line-removed";
    }

    return "diff-line diff-line-context";
  }

  function openFolder() {
    window.electron
      .openRepositoryFolder()
      .then((selectedPath) => {
        if (selectedPath) {
          setRepoPath(selectedPath);
        }
      })
      .catch((error) => {
        setError(String(error?.stack ?? error));
      });
  }

  const headHash = repo?.log.latest?.hash;

  return (
    <main className="app-shell">
      <section className="repo-output">
        <p className="eyebrow">Electron + React</p>
        <div className="page-header">
          <div>
            <h1>Branch Tree</h1>
            <p>Reading <code>{repoPath}</code></p>
          </div>
          <button className="folder-button" type="button" onClick={openFolder}>
            Open Folder
          </button>
        </div>

        <div className="workspace-grid">
          <div>
            {isLoading ? (
              <p className="loading-message">Loading commit history...</p>
            ) : error ? (
              <p className="error-message">{error}</p>
            ) : repo && repo.log.all.length > 0 ? (
              <ol className="commit-tree" aria-label="Commit history">
                {repo.log.all.map((commit) => {
                  const isHead = commit.hash === headHash;
                  const isSelected = commit.hash === selectedCommit?.hash;
                  const className = [
                    "commit-item",
                    isHead ? "commit-item-head" : "",
                    isSelected ? "commit-item-selected" : ""
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <li className={className} key={commit.hash}>
                      <span className="commit-dot" aria-hidden="true" />
                      <button
                        className="commit-details"
                        type="button"
                        onClick={() => selectCommit(commit)}
                        aria-pressed={isSelected}
                      >
                        <span className="commit-topline">
                          <span className="commit-message">{commit.message}</span>
                          {isHead ? <span className="head-pill">HEAD</span> : null}
                        </span>
                        <span className="commit-meta">
                          {commit.author_name} - {formatDate(commit.date)}
                        </span>
                        <span className="commit-hash">{commit.hash.slice(0, 7)}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="loading-message">No commits found in this repository.</p>
            )}
          </div>

          <aside className="files-panel" aria-label="Changed files">
            <h2>Changed Files</h2>
            {selectedCommit ? (
              <p className="panel-subtitle">{selectedCommit.message}</p>
            ) : (
              <p className="panel-subtitle">Select a commit to inspect its files.</p>
            )}

            {fileError ? (
              <p className="error-message">{fileError}</p>
            ) : isFileLoading ? (
              <p className="loading-message">Loading changed files...</p>
            ) : selectedCommit && changedFiles.length > 0 ? (
              <ul className="changed-file-list">
                {changedFiles.map((file) => (
                  <li
                    className={`changed-file changed-file-${file.status}`}
                    key={file.path}
                  >
                    <button
                      className="changed-file-button"
                      type="button"
                      onClick={() => selectFile(file.path)}
                      aria-expanded={selectedFilePath === file.path}
                    >
                      <span className="file-status">{file.status}</span>
                      <span className="file-path">{file.path}</span>
                    </button>

                    {selectedFilePath === file.path ? (
                      <div className="diff-viewer">
                        {diffError ? (
                          <p className="error-message">{diffError}</p>
                        ) : isDiffLoading ? (
                          <p className="loading-message">Loading diff...</p>
                        ) : fileDiff ? (
                          <pre className="diff-lines">
                            {fileDiff.split(/\r?\n/).map((line, index) => (
                              <span className={getDiffLineClass(line)} key={`${index}-${line}`}>
                                {line || " "}
                              </span>
                            ))}
                          </pre>
                        ) : (
                          <p className="loading-message">No diff found for this file.</p>
                        )}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : selectedCommit ? (
              <p className="loading-message">No file changes found for this commit.</p>
            ) : null}
          </aside>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
