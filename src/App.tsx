import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const repoPath = "E:\\portfolio-projects\\Twig";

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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

function App() {
  const [repo, setRepo] = useState<GitInspectResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.electron.git
      .inspect(repoPath)
      .then((output) => {
        setRepo(output);
      })
      .catch((error) => {
        setError(String(error?.stack ?? error));
      });
  }, []);

  const headHash = repo?.log.latest?.hash;

  return (
    <main className="app-shell">
      <section className="repo-output">
        <p className="eyebrow">Electron + React</p>
        <h1>Branch Tree</h1>
        <p>Reading <code>{repoPath}</code></p>

        {error ? (
          <p className="error-message">{error}</p>
        ) : repo ? (
          <ol className="commit-tree" aria-label="Commit history">
            {repo.log.all.map((commit) => {
              const isHead = commit.hash === headHash;

              return (
                <li
                  className={isHead ? "commit-item commit-item-head" : "commit-item"}
                  key={commit.hash}
                >
                  <span className="commit-dot" aria-hidden="true" />
                  <article className="commit-details">
                    <div className="commit-topline">
                      <h2>{commit.message}</h2>
                      {isHead ? <span className="head-pill">HEAD</span> : null}
                    </div>
                    <p className="commit-meta">
                      {commit.author_name} · {formatDate(commit.date)}
                    </p>
                    <p className="commit-hash">{commit.hash.slice(0, 7)}</p>
                  </article>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="loading-message">Loading commit history...</p>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
