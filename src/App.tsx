import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import pkg from "../package.json";
import type {
  ChangedFile,
  Commit,
  GitInspectResult,
  RemoteInfo,
  StashEntry
} from "../electron/preload.cjs";

function GitIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto', opacity: 0.8 }}>
      {/* Base line (main branch) */}
      <path d="M 30 60 L 160 60" stroke="#8a5a44" strokeWidth="3" strokeLinecap="round" />
      
      {/* Top branch */}
      <path d="M 60 60 C 80 60 80 30 100 30 L 130 30 C 140 30 145 40 145 50" stroke="#8a5a44" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Arrow for top branch */}
      <path d="M 140 45 L 145 50 L 140 55" stroke="#8a5a44" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* Bottom branch */}
      <path d="M 60 60 C 80 60 80 100 100 100 L 130 100 C 145 100 150 80 160 60" stroke="#8a5a44" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Arrow for bottom branch */}
      <path d="M 155 65 L 160 60 L 150 60" stroke="#8a5a44" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* Middle sub-branch */}
      <path d="M 100 100 C 110 100 110 80 120 80 L 140 80 C 150 80 155 70 160 60" stroke="#8a5a44" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Dashed line top */}
      <path d="M 60 60 L 60 30" stroke="#8a5a44" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
      <path d="M 50 30 L 70 30" stroke="#8a5a44" strokeWidth="2" strokeLinecap="round" />
      <path d="M 50 24 L 70 24" stroke="#8a5a44" strokeWidth="2" strokeLinecap="round" />
      <path d="M 50 18 L 70 18" stroke="#8a5a44" strokeWidth="2" strokeLinecap="round" />

      {/* Dashed line bottom right */}
      <path d="M 140 80 C 150 80 150 100 160 100 L 175 100" stroke="#8a5a44" strokeWidth="2" strokeDasharray="4 4" fill="none" strokeLinecap="round" />
      <path d="M 170 95 L 175 100 L 170 105" stroke="#8a5a44" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Nodes - Main branch */}
      <circle cx="30" cy="60" r="7" fill="#8a5a44" />
      <circle cx="60" cy="60" r="7" fill="#c38e70" stroke="#8a5a44" strokeWidth="2" />
      <circle cx="100" cy="60" r="7" fill="#a46d53" />
      <circle cx="130" cy="60" r="7" fill="#a46d53" />
      <circle cx="170" cy="60" r="8" fill="#f4d4ba" stroke="#8a5a44" strokeWidth="2" />

      {/* Nodes - Top branch */}
      <circle cx="100" cy="30" r="7" fill="#a46d53" />

      {/* Nodes - Bottom branch */}
      <circle cx="100" cy="100" r="7" fill="#f4d4ba" stroke="#8a5a44" strokeWidth="2" />
      <circle cx="130" cy="100" r="7" fill="#f4d4ba" stroke="#8a5a44" strokeWidth="2" />
      
      {/* Nodes - Middle sub-branch */}
      <circle cx="120" cy="80" r="7" fill="#f4d4ba" stroke="#8a5a44" strokeWidth="2" />
      <circle cx="140" cy="80" r="7" fill="#f4d4ba" stroke="#8a5a44" strokeWidth="2" />
    </svg>
  );
}

function TwigLogo({ className, style }: { className?: string, style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="6" height="6" rx="1" fill="currentColor" stroke="none" />
      <rect x="15" y="5" width="6" height="6" rx="1" fill="currentColor" stroke="none" />
      <rect x="15" y="15" width="6" height="6" rx="1" fill="currentColor" stroke="none" />
      <path d="M9 8H15" />
      <path d="M11 8V18H15" />
    </svg>
  );
}

type View = "history" | "staging" | "compare" | "graph" | "stash" | "settings" | "gitignore";
type FileStatus = "added" | "modified" | "deleted" | "renamed";

type StashEntry = {
  index: number;
  ref: string;
  message: string;
  branch: string;
  date: string;
};

type GraphCommit = {
  hash: string;
  parents: string[];
  date: string;
  message: string;
  refs: string;
  author_name: string;
  author_email: string;
};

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

type RemoteInfo = {
  currentBranch: string;
  trackingBranch: string;
  remotes?: string[];
  ahead: number;
  behind: number;
  incoming: Commit[];
  outgoing: Commit[];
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

// Deterministic hue from author name for the avatar circle
const AVATAR_HUES = [8, 28, 48, 165, 200, 230, 258, 285, 320];
function avatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const hue = AVATAR_HUES[h % AVATAR_HUES.length];
  return `hsl(${hue} 55% 44%)`;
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

import { FileIcon, defaultStyles } from "react-file-icon";

function fileIcon(status: FileStatus) {
  if (status === "added") {
    return "note_add";
  }

  if (status === "deleted") {
    return "delete";
  }

  return "description";
}

const vsCodeStyles: Record<string, any> = {
  ts: { color: '#3178c6', type: 'code', labelColor: '#3178c6', labelTextColor: 'white' },
  tsx: { color: '#3178c6', type: 'code', labelColor: '#3178c6', labelTextColor: 'white' },
  js: { color: '#f1e05a', type: 'code', labelColor: '#f1e05a', labelTextColor: '#333' },
  jsx: { color: '#f1e05a', type: 'code', labelColor: '#f1e05a', labelTextColor: '#333' },
  json: { color: '#000000', type: 'code', labelColor: '#000000', labelTextColor: 'white' },
  css: { color: '#264de4', type: 'code', labelColor: '#264de4', labelTextColor: 'white' },
  html: { color: '#e34c26', type: 'code', labelColor: '#e34c26', labelTextColor: 'white' },
  md: { color: '#083fa1', type: 'document', labelColor: '#083fa1', labelTextColor: 'white' },
  py: { color: '#3572A5', type: 'code', labelColor: '#3572A5', labelTextColor: 'white' },
  png: { color: '#a03196', type: 'image', labelColor: '#a03196', labelTextColor: 'white' },
  jpg: { color: '#a03196', type: 'image', labelColor: '#a03196', labelTextColor: 'white' },
  jpeg: { color: '#a03196', type: 'image', labelColor: '#a03196', labelTextColor: 'white' },
  svg: { color: '#ff9900', type: 'image', labelColor: '#ff9900', labelTextColor: 'white' },
  gitignore: { color: '#f14e32', type: 'document', labelColor: '#f14e32', labelTextColor: 'white' },
  env: { color: '#bbd12a', type: 'document', labelColor: '#bbd12a', labelTextColor: '#333' },
  cjs: { color: '#f1e05a', type: 'code', labelColor: '#f1e05a', labelTextColor: '#333' },
  mjs: { color: '#f1e05a', type: 'code', labelColor: '#f1e05a', labelTextColor: '#333' },
  yaml: { color: '#cb171e', type: 'code', labelColor: '#cb171e', labelTextColor: 'white' },
  yml: { color: '#cb171e', type: 'code', labelColor: '#cb171e', labelTextColor: 'white' },
  txt: { color: '#666666', type: 'document', labelColor: '#666666', labelTextColor: 'white' }
};

function getFileExtension(filename: string) {
  if (filename.startsWith('.') && filename.lastIndexOf('.') === 0) {
    return filename.slice(1).toLowerCase();
  }
  const parts = filename.split('.');
  if (parts.length > 1) {
    return parts.pop()?.toLowerCase() || '';
  }
  return '';
}

function FileTypeIcon({ path }: { path: string }) {
  const ext = getFileExtension(path);
  const style = vsCodeStyles[ext] || defaultStyles[ext as keyof typeof defaultStyles] || vsCodeStyles.txt;
  return (
    <div style={{ width: '18px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <FileIcon extension={ext} fold={false} radius={4} {...style} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// BugReport Modal
// ─────────────────────────────────────────────────────────────
function BugReportModal({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [screen, setScreen] = useState("History");
  const [severity, setSeverity] = useState("medium");
  const [steps, setSteps] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("https://twig-server.onrender.com/api/bugs", {
        method: "POST",
        headers: {
          "x-twig-client": "twig-desktop-v1",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title, steps, severity, screen }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit bug report.");
      }
      setStatus("success");
      setMessage("Bug reported, thank you!");
      setTimeout(() => onClose(), 3000);
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message || "An error occurred.");
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="bug-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Report a Bug</h2>
        </div>
        <div className="modal-body">
          <form id="bug-report-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>Bug Title *</label>
              <input
                type="text"
                autoFocus
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Cannot switch branches"
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--outline)", background: "var(--surface)", color: "var(--text)" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>Which screen?</label>
              <select
                value={screen}
                onChange={(e) => setScreen(e.target.value)}
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--outline)", background: "var(--surface)", color: "var(--text)" }}
              >
                {["History", "Graph", "Staging", "Compare", "Branch Modal", "Settings", "Welcome", "Other"].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>Severity</label>
              <div className="severity-toggle">
                {["low", "medium", "critical"].map(s => (
                  <button
                    key={s}
                    type="button"
                    className={severity === s ? "active" : ""}
                    onClick={() => setSeverity(s)}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 500, color: "var(--muted)" }}>Message</label>
              <textarea
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                rows={4}
                placeholder="Please describe the bug in detail..."
                style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--outline)", background: "var(--surface)", color: "var(--text)", resize: "vertical", fontFamily: "inherit" }}
              />
            </div>
          </form>
        </div>
        <div className="modal-actions" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px", borderTop: "1px solid var(--outline)", background: "var(--surface)" }}>
          {status !== "idle" && status !== "submitting" ? (
            <span className={`bug-status-msg ${status}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{status === "success" ? "check_circle" : "error"}</span>
              {message}
            </span>
          ) : <span />}
          <div style={{ display: "flex", gap: "12px" }}>
            <button type="button" className="secondary-button" onClick={onClose} disabled={status === "submitting"}>
              Cancel
            </button>
            <button type="submit" form="bug-report-form" className="primary-button" disabled={!title.trim() || status === "submitting"}>
              {status === "submitting" ? "Submitting..." : "Submit Bug"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Gitignore Manager
// ─────────────────────────────────────────────────────────────
function GitignoreManager({ repoPath, setMessage }: { repoPath: string; setMessage: (m: string) => void }) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [manualInput, setManualInput] = useState("");

  useEffect(() => {
    window.electron.git.readGitignore(repoPath).then((c) => {
      setContent(c);
      setLoading(false);
    });
  }, [repoPath]);

  const handleSave = async () => {
    await window.electron.git.writeGitignore(repoPath, content);
    setMessage("✅ .gitignore saved successfully!");
  };

  const appendToContent = (relPath: string) => {
    setContent((prev) => {
      const p = prev.trimEnd();
      return p ? p + "\n" + relPath + "\n" : relPath + "\n";
    });
  };

  const handleSelectFile = async () => {
    const file = await window.electron.selectFile(repoPath);
    if (!file) return;
    
    let absPath = file.replace(/\\/g, '/');
    let normalizedRepo = repoPath.replace(/\\/g, '/');
    
    let relPath = absPath;
    if (absPath.startsWith(normalizedRepo)) {
      relPath = absPath.slice(normalizedRepo.length).replace(/^\/+/, "");
    }
    appendToContent(relPath);
  };

  const handleSelectFolder = async () => {
    const dest = await window.electron.selectFolder(repoPath);
    if (!dest) return;
    
    let absPath = dest.replace(/\\/g, '/');
    let normalizedRepo = repoPath.replace(/\\/g, '/');
    
    let relPath = absPath;
    if (absPath.startsWith(normalizedRepo)) {
      relPath = absPath.slice(normalizedRepo.length).replace(/^\/+/, "");
    }
    if (!relPath.endsWith("/")) {
      relPath += "/";
    }
    appendToContent(relPath);
  };

  const handleAddManual = () => {
    const trimmed = manualInput.trim();
    if (!trimmed) return;
    appendToContent(trimmed);
    setManualInput("");
  };

  return (
    <div style={{ padding: 24, display: "flex", flexDirection: "column", height: "100%", width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, color: "var(--text)" }}>Manage .gitignore</h2>
          <p style={{ margin: "4px 0 0 0", color: "var(--muted)", fontSize: 14 }}>
            Specify intentionally untracked files to ignore.
          </p>
        </div>
        <button className="primary-button" onClick={handleSave} disabled={loading}>
          Save Changes
        </button>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
        <input
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          placeholder="e.g. node_modules/ or *.env"
          style={{ flex: 1, padding: "8px 12px", borderRadius: 6, border: "1px solid var(--outline)", background: "var(--surface)", color: "var(--text)", fontFamily: "monospace", fontSize: 13 }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleAddManual(); }}
        />
        <button className="secondary-button" onClick={handleAddManual} disabled={!manualInput.trim()}>
          Add
        </button>
        <div style={{ width: 1, height: 24, background: "var(--outline)", margin: "0 4px" }} />
        <button className="secondary-button" onClick={handleSelectFile} title="Browse for a file">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>draft</span>
          Add File
        </button>
        <button className="secondary-button" onClick={handleSelectFolder} title="Browse for a folder">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>folder</span>
          Add Folder
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {loading ? (
          <div style={{ color: "var(--muted)", padding: 24 }}>Loading...</div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{
              flex: 1,
              width: "100%",
              height: "100%",
              padding: 16,
              fontFamily: "monospace",
              fontSize: 14,
              resize: "none",
              borderRadius: 6,
              border: "1px solid var(--outline)",
              background: "var(--surface)",
              color: "var(--text)",
              lineHeight: 1.5,
              whiteSpace: "pre",
              boxSizing: "border-box"
            }}
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Update Modal
// ─────────────────────────────────────────────────────────────
function UpdateModal({
  info,
  currentVersion,
  onClose
}: {
  info: { version: string; downloadUrl: string };
  currentVersion: string;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="bug-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Update Available!</h2>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 14, color: "var(--text)" }}>
            Version <strong>{info.version}</strong> is available! You are currently on version <strong>{currentVersion}</strong>.
          </p>
        </div>
        <div className="modal-actions" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "16px", borderTop: "1px solid var(--outline)", background: "var(--surface)" }}>
          <div style={{ display: "flex", gap: "12px" }}>
            <button type="button" className="secondary-button" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                window.electron.openExternal(info.downloadUrl);
                onClose();
              }}
            >
              Download Update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CloneModal({ onClose, onCloned }: { onClose: () => void; onCloned: (path: string) => void }) {
  const [step, setStep] = useState<"url" | "location" | "cloning" | "done">("url");
  const [url, setUrl] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function pickLocation() {
    const dir = await window.electron.selectCloneTarget();
    if (dir) setLocation(dir);
  }

  async function startClone() {
    if (!url.trim() || !location.trim()) return;
    setStep("cloning");
    setError(null);
    try {
      const repoName = url.trim().replace(/\.git$/, "").split("/").pop() || "repo";
      const dest = `${location}${location.endsWith("\\") || location.endsWith("/") ? "" : "/"}${repoName}`;
      await window.electron.git.clone(url.trim(), dest);
      setStep("done");
      setTimeout(() => onCloned(dest), 800);
    } catch (e: unknown) {
      setError(String((e as Error)?.message ?? e));
      setStep("location");
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box clone-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <span className="material-symbols-outlined">download</span>
            Clone Repository
          </h2>
          <button className="icon-button" type="button" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Step indicators */}
        <div className="clone-steps">
          {(["url", "location", "cloning"] as const).map((s, i) => (
            <div key={s} className={`clone-step ${step === s ? "active" : (step === "done" || (step === "location" && i === 0) || (step === "cloning" && i < 2)) ? "done" : ""}` }>
              <div className="clone-step-dot">{i + 1}</div>
              <span>{s === "url" ? "Repository URL" : s === "location" ? "Clone Location" : "Cloning"}</span>
            </div>
          ))}
        </div>

        {/* Step: URL */}
        {step === "url" && (
          <div className="clone-step-body">
            <label className="clone-label">Repository URL</label>
            <input
              autoFocus
              className="clone-input"
              placeholder="https://github.com/user/repo.git"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && url.trim() && setStep("location")}
            />
            <p className="clone-hint">Paste a HTTPS or SSH repository URL</p>
            <div className="modal-actions">
              <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
              <button className="primary-button" type="button" disabled={!url.trim()} onClick={() => setStep("location")}>
                Next
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
          </div>
        )}

        {/* Step: Location */}
        {step === "location" && (
          <div className="clone-step-body">
            <label className="clone-label">Clone into folder</label>
            <div className="clone-location-row">
              <input
                className="clone-input"
                placeholder="Select a folder…"
                readOnly
                type="text"
                value={location}
              />
              <button className="secondary-button" type="button" onClick={pickLocation}>
                <span className="material-symbols-outlined">folder_open</span>
                Browse
              </button>
            </div>
            <p className="clone-hint">A sub-folder named after the repository will be created here.</p>
            {error && <p className="error-card">{error}</p>}
            <div className="modal-actions">
              <button className="secondary-button" type="button" onClick={() => setStep("url")}>
                <span className="material-symbols-outlined">arrow_back</span>
                Back
              </button>
              <button className="primary-button" type="button" disabled={!location.trim()} onClick={startClone}>
                <span className="material-symbols-outlined">download</span>
                Clone
              </button>
            </div>
          </div>
        )}

        {/* Step: Cloning progress */}
        {(step === "cloning" || step === "done") && (
          <div className="clone-step-body clone-progress">
            <div className={`clone-spinner ${step === "done" ? "done" : ""}`}>
              {step === "done"
                ? <span className="material-symbols-outlined" style={{ fontSize: 48, color: "var(--primary)" }}>check_circle</span>
                : <span className="material-symbols-outlined spin" style={{ fontSize: 48, color: "var(--primary)" }}>progress_activity</span>
              }
            </div>
            <p className="clone-progress-msg">
              {step === "done" ? "Cloned successfully! Opening…" : `Cloning from ${url.trim().split("/").pop()}…`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function WelcomeScreen({
  recentRepos,
  onOpen,
  onClone,
  onSelectRecent,
  onClearRecent,
  onOpenSupport
}: {
  recentRepos: string[];
  onOpen: () => void;
  onClone: () => void;
  onSelectRecent: (path: string) => void;
  onClearRecent: () => void;
  onOpenSupport: () => void;
}) {
  return (
    <main className="welcome-screen-new">
      {/* Left Sidebar */}
      <aside className="welcome-sidebar">
        <div className="welcome-brand">
          <div className="welcome-logo-container">
            <TwigLogo className="twig-logo-icon" />
          </div>
          <h2>Twig</h2>
        </div>

        <div className="welcome-tips">
          <h3>Getting Started</h3>
          
          <div className="tip-item">
            <span className="material-symbols-outlined">account_tree</span>
            <div>
              <strong>Visualize your git tree</strong>
              <p>See your commit history, branches, and merges at a glance in the interactive graph.</p>
            </div>
          </div>

          <div className="tip-item">
            <span className="material-symbols-outlined">rule</span>
            <div>
              <strong>Stage files with ease</strong>
              <p>Review diffs line-by-line and selectively stage lines or entire files quickly.</p>
            </div>
          </div>

          <div className="tip-item">
            <span className="material-symbols-outlined">dashboard</span>
            <div>
              <strong>Manage multiple repositories</strong>
              <p>Quickly jump between your local projects right from the Welcome Screen dashboard.</p>
            </div>
          </div>
        </div>

        <div className="welcome-illustration">
          <GitIllustration />
        </div>
      </aside>

      {/* Right Content */}
      <section className={`welcome-content ${recentRepos.length === 0 ? "empty" : ""}`}>
        {recentRepos.length > 0 ? (
          <>
            <div className="welcome-actions-row">
              <button className="primary-button-lg" type="button" onClick={onOpen}>
                <span className="material-symbols-outlined">folder_open</span>
                Open Repository
              </button>
              <button className="secondary-button-lg" type="button" onClick={onClone}>
                <span className="material-symbols-outlined">download</span>
                Clone Repository
              </button>
            </div>

            <div className="recent-projects-section">
              <div className="recent-header">
                <h2>Recent Projects</h2>
                <button type="button" onClick={onClearRecent}>Clear</button>
              </div>

              <div className="recent-grid">
                {recentRepos.map((path) => (
                  <button 
                    key={path} 
                    className="recent-card" 
                    type="button" 
                    onClick={() => onSelectRecent(path)}
                  >
                    <div className="recent-card-top">
                      <div className="recent-card-icon">
                        <span className="material-symbols-outlined">folder</span>
                      </div>
                      <div className="recent-card-info">
                        <strong>{repoName(path)}</strong>
                        <code>{path}</code>
                      </div>
                    </div>
                    <div className="recent-card-bottom">
                      <span className="recent-branch">
                        <span className="material-symbols-outlined">account_tree</span>
                        main
                      </span>
                      <span className="recent-time">last opened recently</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="welcome-empty-state">
            <div className="welcome-empty-icon">
              <span className="material-symbols-outlined">source_environment</span>
            </div>
            <h2>Welcome to Twig</h2>
            <p>Open an existing Git repository from your computer, or clone one from the web to get started.</p>
            <div className="welcome-actions-row centered">
              <button className="primary-button-lg" type="button" onClick={onOpen}>
                <span className="material-symbols-outlined">folder_open</span>
                Open Repository
              </button>
              <button className="secondary-button-lg" type="button" onClick={onClone}>
                <span className="material-symbols-outlined">download</span>
                Clone Repository
              </button>
            </div>
          </div>
        )}

        <div className="welcome-footer">
          <button type="button" onClick={onOpenSupport}>
            <span className="material-symbols-outlined">bug_report</span>
            Help & Report Bug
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
  activeBranch,
  onViewChange,
  onOpen,
  onBranchClick,
  onGoHome,
  onOpenSupport,
  onCheckForUpdates
}: {
  repoPath: string;
  repo: GitInspectResult | null;
  activeView: View;
  activeBranch: string;
  onViewChange: (view: View) => void;
  onOpen: () => void;
  onBranchClick: (branch: string) => void;
  onGoHome: () => void;
  onOpenSupport: () => void;
  onCheckForUpdates: () => void;
}) {
  const branches = repo?.branches.all.filter((branch) => !branch.startsWith("remotes/")) ?? [];

  return (
    <aside className="app-sidebar">
      <div className="brand-row">
        <div className="brand-mark">
          <TwigLogo className="twig-logo-sidebar" />
        </div>
        <div>
          <strong>Twig Git</strong>
          <span>{repo ? `${repoName(repoPath)} — ${repo.branches.current || "main"}` : "v1.0.4"}</span>
        </div>
      </div>

      <button className="new-repo-button" type="button" onClick={onOpen}>
        <span className="material-symbols-outlined">add</span>
        Open Repository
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
          {(repo?.staged.length ?? 0) > 0 && (
            <span className="sidebar-badge">{repo!.staged.length}</span>
          )}
        </button>
        <button
          className={activeView === "compare" ? "active" : ""}
          type="button"
          onClick={() => onViewChange("compare")}
        >
          <span className="material-symbols-outlined">call_split</span>
          Compare
        </button>
        <button
          className={activeView === "stash" ? "active" : ""}
          type="button"
          onClick={() => onViewChange("stash")}
        >
          <span className="material-symbols-outlined">inventory_2</span>
          Stash
        </button>
        <button
          className={activeView === "gitignore" ? "active" : ""}
          type="button"
          onClick={() => onViewChange("gitignore")}
        >
          <span className="material-symbols-outlined">visibility_off</span>
          .gitignore
        </button>
      </nav>

      {branches.length > 0 ? (
        <div className="branch-group">
          <p>Local Branches</p>
          {branches.slice(0, 10).map((branch) => {
            const isCurrent = branch === repo?.branches.current;
            const isActive = branch === activeBranch;
            return (
              <button
                key={branch}
                type="button"
                className={`branch-item${isCurrent ? " checked" : ""}${isActive && !isCurrent ? " active-filter" : ""}`}
                onClick={() => { onBranchClick(branch); onViewChange("history"); }}
                title={isCurrent ? `Current branch: ${branch}` : `Filter history by ${branch}`}
              >
                <span className="material-symbols-outlined branch-item-icon">
                  {isCurrent ? "check_circle" : "commit"}
                </span>
                <span className="branch-item-name">{branch}</span>
                {isActive && <span className="branch-active-dot" />}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="sidebar-footer">
        <button type="button" className={activeView === "settings" ? "active" : ""} onClick={() => onViewChange("settings")}>
          <span className="material-symbols-outlined">settings</span>
          Settings
        </button>
        <button type="button" onClick={onOpenSupport}>
          <span className="material-symbols-outlined">bug_report</span>
          Report Bug
        </button>
        <button type="button" onClick={onCheckForUpdates}>
          <span className="material-symbols-outlined">update</span>
          Check for Updates
        </button>
        <button type="button" className="sidebar-home-btn" onClick={onGoHome} title="Back to Welcome Screen">
          <span className="material-symbols-outlined">home</span>
          Home
        </button>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────
// SettingsScreen
// ─────────────────────────────────────────────────────────────
function SettingsScreen({ repoPath }: { repoPath: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [remoteUrl, setRemoteUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingRemote, setSavingRemote] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Load current git config on mount
  useEffect(() => {
    Promise.all([
      window.electron.git.getConfig(repoPath, "user.name"),
      window.electron.git.getConfig(repoPath, "user.email"),
      window.electron.git.getRemoteUrl(repoPath, "origin"),
    ]).then(([n, e, url]) => {
      setName(n);
      setEmail(e);
      setRemoteUrl(url);
    });
  }, [repoPath]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  async function saveIdentity() {
    setSaving(true);
    try {
      await window.electron.git.setConfig(repoPath, "user.name", name.trim());
      await window.electron.git.setConfig(repoPath, "user.email", email.trim());
      showToast("✅ Identity saved");
    } catch (e) {
      showToast(`❌ ${String((e as Error)?.message ?? e)}`);
    } finally {
      setSaving(false);
    }
  }

  async function saveRemote() {
    setSavingRemote(true);
    try {
      await window.electron.git.setRemoteUrl(repoPath, "origin", remoteUrl.trim());
      showToast("✅ Remote URL updated");
    } catch (e) {
      showToast(`❌ ${String((e as Error)?.message ?? e)}`);
    } finally {
      setSavingRemote(false);
    }
  }

  return (
    <main className="settings-screen">
      {toast && <div className={`global-toast${toast.startsWith("❌") ? " error" : ""}`}>{toast}</div>}

      <div className="settings-header">
        <span className="material-symbols-outlined">settings</span>
        <h2>Repository Settings</h2>
        <p>{repoPath}</p>
      </div>

      {/* Git Identity */}
      <section className="settings-card">
        <div className="settings-card-title">
          <span className="material-symbols-outlined">person</span>
          Git Identity
        </div>
        <p className="settings-card-desc">Name and email used for commits in this repository.</p>
        <div className="settings-field-row">
          <label className="settings-label" htmlFor="git-name">Name</label>
          <input
            id="git-name"
            className="settings-input"
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>
        <div className="settings-field-row">
          <label className="settings-label" htmlFor="git-email">Email</label>
          <input
            id="git-email"
            className="settings-input"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <button
          className="primary-button"
          type="button"
          disabled={saving || !name.trim() || !email.trim()}
          onClick={saveIdentity}
        >
          <span className="material-symbols-outlined">save</span>
          {saving ? "Saving…" : "Save Identity"}
        </button>
      </section>

      {/* Remote */}
      <section className="settings-card">
        <div className="settings-card-title">
          <span className="material-symbols-outlined">link</span>
          Remote URL (origin)
        </div>
        <p className="settings-card-desc">The GitHub / GitLab / Bitbucket URL this repo pushes and pulls from.</p>
        <div className="settings-field-row">
          <label className="settings-label" htmlFor="remote-url">URL</label>
          <input
            id="remote-url"
            className="settings-input"
            type="text"
            placeholder="https://github.com/user/repo.git"
            value={remoteUrl}
            onChange={e => setRemoteUrl(e.target.value)}
          />
        </div>
        <button
          className="primary-button"
          type="button"
          disabled={savingRemote || !remoteUrl.trim()}
          onClick={saveRemote}
        >
          <span className="material-symbols-outlined">cloud_upload</span>
          {savingRemote ? "Saving…" : "Update Remote"}
        </button>
      </section>
    </main>
  );
}

// ─────────────────────────────────────────────────────────────
// StashScreen
// ─────────────────────────────────────────────────────────────
function StashScreen({
  stashes,
  loading,
  error,
  repoPath,
  onNewStash,
  onPop,
  onApply,
  onDrop,
}: {
  stashes: StashEntry[];
  loading: boolean;
  error: string | null;
  repoPath: string;
  onNewStash: (message: string) => void;
  onPop: (index: number) => void;
  onApply: (index: number) => void;
  onDrop: (index: number) => void;
}) {
  const [newMsg, setNewMsg] = useState("");
  const [confirmDrop, setConfirmDrop] = useState<number | null>(null);

  function submitNewStash(e: React.FormEvent) {
    e.preventDefault();
    onNewStash(newMsg);
    setNewMsg("");
  }

  return (
    <main className="stash-screen">
      {/* ── Header ── */}
      <div className="stash-header">
        <div className="stash-header-title">
          <h2>Stash</h2>
          <span className="commit-count-badge">{stashes.length} stash{stashes.length !== 1 ? "es" : ""}</span>
        </div>

        {/* New-stash form */}
        <form className="stash-new-form" onSubmit={submitNewStash}>
          <input
            className="stash-msg-input"
            type="text"
            placeholder="Optional stash message…"
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            aria-label="New stash message"
          />
          <button className="primary-button" type="submit">
            <span className="material-symbols-outlined">add</span>
            New Stash
          </button>
        </form>
      </div>

      {/* ── Body ── */}
      <div className="stash-body">
        {loading && (
          <div className="stash-empty">
            <span className="material-symbols-outlined stash-empty-icon">hourglass_empty</span>
            <p>Loading stashes…</p>
          </div>
        )}

        {!loading && error && (
          <div className="stash-error">
            <span className="material-symbols-outlined">error</span>
            {error}
          </div>
        )}

        {!loading && !error && stashes.length === 0 && (
          <div className="stash-empty">
            <span className="material-symbols-outlined stash-empty-icon">inventory_2</span>
            <p>No stashes yet.</p>
            <p className="stash-empty-hint">Use <em>New Stash</em> above to save your current changes.</p>
          </div>
        )}

        {!loading && stashes.length > 0 && (
          <ol className="stash-list">
            {stashes.map((s) => (
              <li key={s.ref} className="stash-item">
                <div className="stash-item-left">
                  <div className="stash-index-badge">{s.index}</div>
                  <div className="stash-item-body">
                    <span className="stash-item-msg">{s.message || "WIP changes"}</span>
                    <div className="stash-item-meta">
                      {s.branch && (
                        <span className="stash-branch-pill">
                          <span className="material-symbols-outlined">commit</span>
                          {s.branch}
                        </span>
                      )}
                      <span className="commit-dot" />
                      <span>{formatDate(s.date)}</span>
                    </div>
                  </div>
                </div>

                <div className="stash-item-actions">
                  {confirmDrop === s.index ? (
                    <>
                      <span className="stash-confirm-label">Drop this stash?</span>
                      <button
                        className="stash-action-btn danger"
                        type="button"
                        onClick={() => { onDrop(s.index); setConfirmDrop(null); }}
                      >
                        <span className="material-symbols-outlined">delete</span>
                        Confirm
                      </button>
                      <button
                        className="stash-action-btn"
                        type="button"
                        onClick={() => setConfirmDrop(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="stash-action-btn primary"
                        type="button"
                        title="Apply stash and remove it from the stash list"
                        onClick={() => onPop(s.index)}
                      >
                        <span className="material-symbols-outlined">move_to_inbox</span>
                        Pop
                      </button>
                      <button
                        className="stash-action-btn"
                        type="button"
                        title="Apply stash but keep it in the stash list"
                        onClick={() => onApply(s.index)}
                      >
                        <span className="material-symbols-outlined">file_download</span>
                        Apply
                      </button>
                      <button
                        className="stash-action-btn danger"
                        type="button"
                        title="Delete this stash permanently"
                        onClick={() => setConfirmDrop(s.index)}
                      >
                        <span className="material-symbols-outlined">delete</span>
                        Drop
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  );
}

// ─────────────────────────────────────────────────────────────
// BranchModal — Create / Merge / Delete tabs
// ─────────────────────────────────────────────────────────────
type BranchTab = "checkout" | "create" | "merge" | "delete";

function BranchModal({
  open,
  localBranches,
  currentBranch,
  onClose,
  onCreateBranch,
  onMergeBranch,
  onDeleteBranch,
  onCheckoutBranch,
}: {
  open: boolean;
  localBranches: string[];
  currentBranch: string;
  onClose: () => void;
  onCreateBranch: (name: string, checkout: boolean) => void;
  onMergeBranch: (source: string) => void;
  onDeleteBranch: (name: string) => void;
  onCheckoutBranch: (name: string) => void;
}) {
  const [tab, setTab] = useState<BranchTab>("checkout");
  // Create tab
  const [newName, setNewName] = useState("");
  const [checkoutAfter, setCheckoutAfter] = useState(true);
  // Merge tab
  const [mergeSource, setMergeSource] = useState(localBranches[0] ?? "");
  // Delete tab
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setTab("checkout");
      setNewName("");
      setCheckoutAfter(true);
      setMergeSource(localBranches.find((b) => b !== currentBranch) ?? localBranches[0] ?? "");
      setConfirmDelete(null);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const otherBranches = localBranches.filter((b) => b !== currentBranch);

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="branch-modal" role="dialog" aria-modal="true" aria-label="Branch operations">
        {/* Header */}
        <div className="branch-modal-header">
          <span className="branch-modal-title">
            <span className="material-symbols-outlined">account_tree</span>
            Branch
          </span>
          <button className="branch-modal-close" type="button" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Current branch pill */}
        <div className="branch-modal-current">
          <span className="material-symbols-outlined">check_circle</span>
          Currently on <strong>{currentBranch}</strong>
        </div>

        {/* Tabs */}
        <div className="branch-modal-tabs">
          {(["checkout", "create", "merge", "delete"] as BranchTab[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`branch-tab-btn${tab === t ? " active" : ""}`}
              onClick={() => setTab(t)}
            >
              <span className="material-symbols-outlined">
                {t === "checkout" ? "swap_horiz" : t === "create" ? "add_circle" : t === "merge" ? "merge" : "delete"}
              </span>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab panels */}
        <div className="branch-modal-body">

          {/* ── Checkout ── */}
          {tab === "checkout" && (
            <div className="branch-tab-panel">
              {otherBranches.length === 0 ? (
                <div className="branch-empty">No other local branches</div>
              ) : (
                <div className="branch-list">
                  {otherBranches.map((b) => {
                    return (
                      <div key={b} className="branch-list-item">
                        <div className="branch-list-item-left">
                          <span className="material-symbols-outlined">call_split</span>
                          <span className="branch-name">{b}</span>
                        </div>
                        <button 
                          type="button" 
                          className="secondary-button small"
                          onClick={() => {
                            onCheckoutBranch(b);
                            onClose();
                          }}
                        >
                          Checkout
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Create ── */}
          {tab === "create" && (
            <div className="branch-tab-panel">
              <label className="branch-field-label" htmlFor="new-branch-name">New branch name</label>
              <div className="branch-input-row">
                <span className="material-symbols-outlined branch-input-icon">commit</span>
                <input
                  id="new-branch-name"
                  className="branch-name-input"
                  type="text"
                  placeholder="feature/my-feature"
                  value={newName}
                  autoFocus
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newName.trim()) {
                      onCreateBranch(newName.trim(), checkoutAfter);
                    }
                  }}
                />
              </div>
              <label className="branch-checkbox-row">
                <input
                  type="checkbox"
                  checked={checkoutAfter}
                  onChange={(e) => setCheckoutAfter(e.target.checked)}
                />
                <span>Checkout immediately after creating</span>
              </label>
              <div className="branch-action-row">
                <button
                  className="primary-button"
                  type="button"
                  disabled={!newName.trim()}
                  onClick={() => onCreateBranch(newName.trim(), checkoutAfter)}
                >
                  <span className="material-symbols-outlined">add</span>
                  Create Branch
                </button>
              </div>
            </div>
          )}

          {/* ── Merge ── */}
          {tab === "merge" && (
            <div className="branch-tab-panel">
              <p className="branch-tab-desc">
                Merge a branch into <strong>{currentBranch}</strong>
              </p>
              <label className="branch-field-label" htmlFor="merge-source">Source branch</label>
              {otherBranches.length === 0 ? (
                <p className="branch-empty-note">No other branches to merge from.</p>
              ) : (
                <>
                  <select
                    id="merge-source"
                    className="branch-select"
                    value={mergeSource}
                    onChange={(e) => setMergeSource(e.target.value)}
                  >
                    {otherBranches.map((b) => <option key={b}>{b}</option>)}
                  </select>
                  <div className="branch-merge-preview">
                    <span className="material-symbols-outlined">merge</span>
                    <code>{mergeSource}</code>
                    <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--muted)" }}>arrow_forward</span>
                    <code>{currentBranch}</code>
                  </div>
                  <div className="branch-action-row">
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => onMergeBranch(mergeSource)}
                    >
                      <span className="material-symbols-outlined">merge</span>
                      Merge into {currentBranch}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Delete ── */}
          {tab === "delete" && (
            <div className="branch-tab-panel">
              <p className="branch-tab-desc">
                Delete a local branch. The current branch cannot be deleted.
              </p>
              <ul className="branch-delete-list">
                {localBranches.map((b) => {
                  const isCurrent = b === currentBranch;
                  const isConfirming = confirmDelete === b;
                  return (
                    <li key={b} className={`branch-delete-item${isCurrent ? " current" : ""}`}>
                      <span className="branch-delete-name">
                        <span className="material-symbols-outlined">
                          {isCurrent ? "check_circle" : "commit"}
                        </span>
                        {b}
                        {isCurrent && <span className="branch-current-tag">current</span>}
                      </span>
                      {isConfirming ? (
                        <div className="branch-confirm-row">
                          <span className="branch-confirm-text">Delete <strong>{b}</strong>?</span>
                          <button
                            className="branch-delete-confirm-btn"
                            type="button"
                            onClick={() => { setConfirmDelete(null); onDeleteBranch(b); }}
                          >
                            Delete
                          </button>
                          <button
                            className="secondary-button"
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="branch-delete-btn"
                          type="button"
                          disabled={isCurrent}
                          onClick={() => setConfirmDelete(b)}
                          title={isCurrent ? "Cannot delete the current branch" : `Delete ${b}`}
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// GitActionPanel — right-side drawer for Pull / Push / Fetch confirmation
// ─────────────────────────────────────────────────────────────
function GitActionPanel({
  action,
  repoPath,
  onClose,
  onExecute,
}: {
  action: "pull" | "push" | "fetch" | null;
  repoPath: string;
  onClose: () => void;
  onExecute: (action: "pull" | "push" | "fetch") => void;
}) {
  const [info, setInfo] = useState<RemoteInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [remoteUrl, setRemoteUrl] = useState("");
  const [settingRemote, setSettingRemote] = useState(false);

  useEffect(() => {
    if (!action) return;
    setInfo(null);
    setLoadErr(null);
    setLoading(true);
    Promise.all([
      window.electron.git.remoteInfo(repoPath),
      window.electron.git.getRemoteUrl(repoPath, "origin"),
    ])
      .then(([remoteInfo, originUrl]) => {
        setInfo(remoteInfo);
        setRemoteUrl(originUrl);
      })
      .catch((e) => setLoadErr(String(e?.message ?? e)))
      .finally(() => setLoading(false));
  }, [action, repoPath]);

  // Close on Escape
  useEffect(() => {
    if (!action) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [action, onClose]);

  if (!action) return null;

  const label = action.charAt(0).toUpperCase() + action.slice(1);
  const commits = action === "pull" ? (info?.incoming ?? []) : action === "push" ? (info?.outgoing ?? []) : [];
  const noTracking = info && !info.trackingBranch;

  const actionIcon = action === "pull" ? "download" : action === "push" ? "upload" : "sync";
  const commitListLabel = action === "pull" ? "Incoming commits" : action === "push" ? "Outgoing commits" : null;

  return (
    <>
      {/* Backdrop */}
      <div className="gap-panel-backdrop" onClick={onClose} />

      {/* Drawer */}
      <aside className="gap-panel">
        {/* Header */}
        <div className="gap-panel-header">
          <div className="gap-panel-title">
            <span className="gap-panel-action-icon">
              <span className="material-symbols-outlined">{actionIcon}</span>
            </span>
            <span>{label}</span>
          </div>
          <button className="gap-panel-close" type="button" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="gap-panel-body">
          {loading && (
            <div className="gap-loading">
              <span className="material-symbols-outlined gap-spin">sync</span>
              Loading remote info…
            </div>
          )}

          {loadErr && (
            <div className="gap-error">
              <span className="material-symbols-outlined">error</span>
              {loadErr}
            </div>
          )}

          {info && (
            <>
              {/* Branch row */}
              <div className="gap-section">
                <div className="gap-branch-row">
                  <div className="gap-branch-block">
                    <span className="gap-branch-label">Local</span>
                    <span className="gap-branch-name">
                      <span className="material-symbols-outlined">commit</span>
                      {info.currentBranch || "(unknown)"}
                    </span>
                  </div>
                  <span className="material-symbols-outlined gap-branch-arrow">arrow_forward</span>
                  <div className="gap-branch-block">
                    <span className="gap-branch-label">Remote</span>
                    <span className="gap-branch-name">
                      <span className="material-symbols-outlined">cloud</span>
                      {info.trackingBranch || <em style={{ color: "var(--muted)" }}>none set</em>}
                    </span>
                  </div>
                </div>
              </div>

              {/* Remote URL — always show for push so user can set/change it */}
              {(action === "push" || (info.remotes ?? []).length === 0) && (
                <div className="gap-section">
                  <div className={`gap-${(info.remotes ?? []).length === 0 ? "warning" : "remote-config"}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                    <span className="gap-remote-label">
                      <span className="material-symbols-outlined">{(info.remotes ?? []).length === 0 ? "link_off" : "link"}</span>
                      {(info.remotes ?? []).length === 0 ? "No remote configured" : "Remote URL (origin)"}
                    </span>
                    <div style={{ display: "flex", width: "100%", gap: 8 }}>
                      <input
                        type="text"
                        value={remoteUrl}
                        onChange={e => setRemoteUrl(e.target.value)}
                        placeholder="https://github.com/user/repo.git"
                        className="gap-remote-input"
                      />
                      <button
                        className="secondary-button"
                        type="button"
                        disabled={!remoteUrl.trim() || settingRemote}
                        onClick={async () => {
                          try {
                            setSettingRemote(true);
                            setLoadErr(null);
                            await window.electron.git.setRemoteUrl(repoPath, "origin", remoteUrl.trim());
                            const updatedInfo = await window.electron.git.remoteInfo(repoPath);
                            setInfo(updatedInfo);
                          } catch (e) {
                            setLoadErr(String((e as Error)?.message ?? e));
                          } finally {
                            setSettingRemote(false);
                          }
                        }}
                      >
                        {settingRemote ? "Adding..." : "Add Remote"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Ahead / Behind */}
              {!noTracking && (
                <div className="gap-section">
                  <div className="gap-sync-row">
                    <div className={`gap-sync-chip ${info.behind > 0 ? "behind" : "even"}`}>
                      <span className="material-symbols-outlined">download</span>
                      <strong>{info.behind}</strong>
                      <span>behind</span>
                    </div>
                    <div className="gap-sync-divider" />
                    <div className={`gap-sync-chip ${info.ahead > 0 ? "ahead" : "even"}`}>
                      <span className="material-symbols-outlined">upload</span>
                      <strong>{info.ahead}</strong>
                      <span>ahead</span>
                    </div>
                  </div>
                </div>
              )}

              {/* No tracking branch warning */}
              {noTracking && (info.remotes ?? []).length > 0 && (
                <div className="gap-warning">
                  <span className="material-symbols-outlined">warning</span>
                  No remote tracking branch found. {action === "push" ? "The push will set the upstream automatically." : "Pull/Fetch may not work as expected."}
                </div>
              )}

              {/* Commit list */}
              {commitListLabel && (
                <div className="gap-section">
                  <div className="gap-commit-list-header">
                    <span className="material-symbols-outlined">{action === "pull" ? "download" : "upload"}</span>
                    {commitListLabel}
                    <span className="gap-count-pill">{commits.length}</span>
                  </div>

                  {commits.length === 0 ? (
                    <div className="gap-empty">
                      <span className="material-symbols-outlined">check_circle</span>
                      {action === "pull" ? "Already up to date." : "Nothing to push."}
                    </div>
                  ) : (
                    <ol className="gap-commit-list">
                      {commits.map((c) => (
                        <li key={c.hash} className="gap-commit-item">
                          <div
                            className="gap-commit-avatar"
                            style={{ background: avatarColor(c.author_name) }}
                          >
                            {initials(c.author_name)}
                          </div>
                          <div className="gap-commit-detail">
                            <span className="gap-commit-msg">{c.message}</span>
                            <div className="gap-commit-meta">
                              <span>{c.author_name}</span>
                              <span className="commit-dot" />
                              <code>{c.hash.slice(0, 7)}</code>
                              <span className="commit-dot" />
                              <span>{formatDate(c.date)}</span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}

              {/* Fetch info */}
              {action === "fetch" && (
                <div className="gap-section">
                  <div className="gap-empty" style={{ color: "var(--text)" }}>
                    <span className="material-symbols-outlined" style={{ color: "var(--primary)" }}>sync</span>
                    Fetch updates remote tracking branches without merging any changes into your local branches.
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="gap-panel-footer">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="primary-button gap-confirm-btn"
            type="button"
            disabled={loading || !!loadErr}
            onClick={() => { onExecute(action); onClose(); }}
          >
            <span className="material-symbols-outlined">{actionIcon}</span>
            {label}
          </button>
        </div>
      </aside>
    </>
  );
}

function TopBar({
  repo,
  activeView,
  onViewChange,
  onRefresh,
  onGitAction,
  onBranchModal,
}: {
  repo: GitInspectResult | null;
  activeView: View;
  onViewChange: (view: View) => void;
  onRefresh: () => void;
  onGitAction: (action: "pull" | "push" | "fetch") => void;
  onBranchModal: () => void;
}) {
  const [showComingSoon, setShowComingSoon] = useState(false);

  const handleTerminalClick = () => {
    if (showComingSoon) return;
    setShowComingSoon(true);
    setTimeout(() => setShowComingSoon(false), 2000);
  };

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
          <button
            className={activeView === "history" ? "selected" : ""}
            type="button"
            onClick={() => onViewChange("history")}
          >
            History
          </button>
          <button
            className={activeView === "graph" ? "selected" : ""}
            type="button"
            onClick={() => onViewChange("graph")}
          >
            Graph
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
        <div className="coming-soon-wrap">
          <button className="icon-button" type="button" onClick={handleTerminalClick}>
            <span className="material-symbols-outlined">terminal</span>
          </button>
          {showComingSoon && (
            <div className="coming-soon-badge" role="tooltip">
              Coming soon
            </div>
          )}
        </div>
        <button className="icon-button" type="button" onClick={onRefresh}>
          <span className="material-symbols-outlined">refresh</span>
        </button>
        <span className="divider" />
        <button className="secondary-button" type="button" onClick={onBranchModal}>
          <TwigLogo style={{ width: 16, height: 16 }} />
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

// Parse the `%D` git ref string into a compact list of branch/tag names,
// stripping noisy remote refs that duplicate local ones.
function parseRefs(refs: string): string[] {
  if (!refs.trim()) return [];
  return refs
    .split(",")
    .map((r) => r.trim())
    .filter((r) => r && r !== "HEAD" && !r.startsWith("HEAD ->"))
    .map((r) => (r.startsWith("origin/") ? r.slice(7) : r))
    .filter(
      (r, i, arr) => arr.indexOf(r) === i // deduplicate
    )
    .slice(0, 3); // cap at 3 pills
}

// ─────────────────────────────────────────────────────────────────────────────
// Graph layout engine
// Assigns each commit a "lane" (column index) based on parent relationships.
// Returns positioned nodes + edges for SVG rendering.
// ─────────────────────────────────────────────────────────────────────────────

// Palette of lane colours — cycles if more lanes than colours
const LANE_COLORS = [
  "#e67e4d", // primary (brand orange)
  "#4d9de0", // blue
  "#2ec4b6", // teal
  "#a855f7", // purple
  "#f4a261", // amber
  "#e63946", // red
  "#06d6a0", // green
  "#ffd166", // yellow
  "#118ab2", // dark blue
  "#c77dff", // lavender
];

type GraphNode = {
  commit: GraphCommit;
  row: number;    // vertical position (0-indexed)
  lane: number;   // horizontal lane (0-indexed)
  color: string;
};

type GraphEdge = {
  fromRow: number;
  fromLane: number;
  toRow: number;
  toLane: number;
  color: string;
};

type GraphLayout = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  laneCount: number;
};

function buildGraphLayout(commits: GraphCommit[]): GraphLayout {
  if (commits.length === 0) return { nodes: [], edges: [], laneCount: 1 };

  // Map hash → index for quick lookup
  const indexByHash = new Map<string, number>();
  commits.forEach((c, i) => indexByHash.set(c.hash, i));

  // Lane assignment: maintain a list of "open lanes",
  // each slot holds the hash of the commit that "owns" that lane
  // (i.e. whose child is still waiting to be connected).
  const lanes: (string | null)[] = [];  // lanes[i] = hash of expected next commit

  const nodeAt: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  commits.forEach((commit, row) => {
    // 1. Find the lane this commit goes into
    //    — it must be a lane that is waiting for this commit (from a child)
    //    — or a new lane if none is waiting
    let lane = lanes.indexOf(commit.hash);
    if (lane === -1) {
      // find first empty slot
      lane = lanes.indexOf(null);
      if (lane === -1) { lane = lanes.length; lanes.push(null); }
    }

    const color = LANE_COLORS[lane % LANE_COLORS.length];
    nodeAt.push({ commit, row, lane, color });

    // 2. Update lanes: remove this commit's claim, add parent claims
    lanes[lane] = null; // release this slot

    commit.parents.forEach((parentHash, pi) => {
      // Does this parent already have a lane claimed by someone else?
      const existingLane = lanes.indexOf(parentHash);
      if (existingLane !== -1) {
        // Another branch is already pointing to this parent — draw a converge edge
        edges.push({ fromRow: row, fromLane: lane, toRow: row + 0.5, toLane: existingLane, color });
        return;
      }
      if (pi === 0) {
        // Main parent: inherit this lane
        lanes[lane] = parentHash;
      } else {
        // Merge parent: open a new lane or reuse an empty one
        let newLane = lanes.indexOf(null);
        if (newLane === -1) { newLane = lanes.length; lanes.push(null); }
        lanes[newLane] = parentHash;
        edges.push({ fromRow: row, fromLane: lane, toRow: row + 0.5, toLane: newLane, color });
      }
    });

    // 3. Add edges: for every lane still open, draw a straight continuation line
    lanes.forEach((expectedHash, l) => {
      if (expectedHash === null) return;
      const ownerNode = nodeAt.find(n => n.commit.hash === expectedHash);
      const edgeColor = ownerNode ? ownerNode.color : LANE_COLORS[l % LANE_COLORS.length];
      edges.push({
        fromRow: row,
        fromLane: l,
        toRow: row + 1,
        toLane: l,
        color: edgeColor
      });
    });
  });

  const laneCount = Math.max(1, ...nodeAt.map(n => n.lane + 1));
  return { nodes: nodeAt, edges, laneCount };
}

// ─────────────────────────────────────────────────────────────────────────────
// GraphScreen
// ─────────────────────────────────────────────────────────────────────────────
const ROW_H = 48;       // px per commit row
const LANE_W = 22;      // px per lane column
const LEFT_PAD = 20;    // px left padding before graph starts
const NODE_R = 6;       // node dot radius
const GRAPH_MIN_W = 180; // minimum graph column width

function GraphScreen({
  repoPath,
  commits,
  changedFiles,
  selectedCommit,
  selectedFile,
  diffRows,
  loadingFiles,
  loadingDiff,
  fileError,
  onSelectCommit,
  onSelectFile,
  onCheckoutCommit,
}: {
  repoPath: string;
  commits: GraphCommit[];
  changedFiles: ChangedFile[];
  selectedCommit: GraphCommit | null;
  selectedFile: string | null;
  diffRows: DiffRow[];
  loadingFiles: boolean;
  loadingDiff: boolean;
  fileError: string | null;
  onSelectCommit: (c: GraphCommit) => void;
  onSelectFile: (f: ChangedFile) => void;
  onCheckoutCommit?: (hash: string) => void;
}) {
  const layout = useMemo(() => buildGraphLayout(commits), [commits]);

  const graphColW = Math.max(GRAPH_MIN_W, LEFT_PAD + layout.laneCount * LANE_W + 16);
  const svgH = commits.length * ROW_H;
  const svgW = graphColW;

  // Convert lane+row to SVG coords
  function cx(lane: number) { return LEFT_PAD + lane * LANE_W + LANE_W / 2; }
  function cy(row: number)  { return row * ROW_H + ROW_H / 2; }

  // Draw a smooth Bezier curve between two (col,row) positions
  function edgePath(e: GraphEdge): string {
    const x1 = cx(e.fromLane);
    const y1 = cy(e.fromRow);
    const x2 = cx(e.toLane);
    const y2 = cy(e.toRow);
    if (x1 === x2) return `M${x1},${y1} L${x2},${y2}`;
    const midY = (y1 + y2) / 2;
    return `M${x1},${y1} C${x1},${midY} ${x2},${midY} ${x2},${y2}`;
  }

  return (
    <div className="graph-screen">
      {/* Left: scrollable graph + commit labels */}
      <div className="graph-left">
        <div className="graph-header">
          <h2>Commit Graph</h2>
          <span className="commit-count-badge">{commits.length} commits</span>
        </div>
        <div className="graph-scroll-area">
          {/* SVG canvas for lines and dots */}
          <svg
            className="graph-svg"
            width={svgW}
            height={svgH}
            style={{ flexShrink: 0, display: "block" }}
            aria-hidden="true"
          >
            {/* Edges first (below dots) */}
            {layout.edges.map((e, i) => (
              <path
                key={i}
                d={edgePath(e)}
                stroke={e.color}
                strokeWidth={2}
                fill="none"
                opacity={0.75}
              />
            ))}
            {/* Nodes */}
            {layout.nodes.map((n) => {
              const x = cx(n.lane);
              const y = cy(n.row);
              const isSelected = n.commit.hash === selectedCommit?.hash;
              return (
                <g key={n.commit.hash}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? NODE_R + 3 : NODE_R}
                    fill={isSelected ? "#fff" : n.color}
                    stroke={n.color}
                    strokeWidth={isSelected ? 3 : 0}
                    style={{ cursor: "pointer", transition: "r 0.1s" }}
                    onClick={() => onSelectCommit(n.commit)}
                  />
                  {isSelected && (
                    <circle
                      cx={x} cy={y}
                      r={NODE_R + 7}
                      fill="transparent"
                      stroke={n.color}
                      strokeWidth={1.5}
                      opacity={0.35}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Commit label rows — absolutely positioned alongside SVG */}
          <div className="graph-labels" style={{ width: `calc(100% - ${svgW}px)`, height: svgH }}>
            {layout.nodes.map((n) => {
              const isSelected = n.commit.hash === selectedCommit?.hash;
              const pills = parseRefs(n.commit.refs);
              return (
                <button
                  key={n.commit.hash}
                  type="button"
                  className={`graph-label-row${isSelected ? " selected" : ""}`}
                  style={{ top: n.row * ROW_H, height: ROW_H }}
                  onClick={() => onSelectCommit(n.commit)}
                >
                  <div
                    className="graph-commit-avatar"
                    style={{ background: avatarColor(n.commit.author_name) }}
                  >
                    {initials(n.commit.author_name)}
                  </div>
                  <div className="graph-commit-text">
                    <span className="graph-commit-msg">{n.commit.message}</span>
                    <div className="graph-commit-meta">
                      {pills.map(p => <span key={p} className="branch-pill">{p}</span>)}
                      <code className="commit-hash">{n.commit.hash.slice(0, 7)}</code>
                      <span className="commit-dot" />
                      <span>{n.commit.author_name}</span>
                      <span className="commit-dot" />
                      <span>{formatDate(n.commit.date)}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: commit inspector (same as HistoryScreen) */}
      <aside className="commit-inspector graph-inspector">
        {selectedCommit ? (
          <>
            <div className="inspector-header">
              <h2>Commit Details</h2>
            </div>
            <div className="inspector-commit-summary">
              <div className="commit-avatar large" style={{ background: avatarColor(selectedCommit.author_name) }}>
                {initials(selectedCommit.author_name)}
              </div>
              <div>
                <p className="inspector-commit-msg">{selectedCommit.message}</p>
                <p className="inspector-commit-meta">
                  <strong>{selectedCommit.author_name}</strong>
                  {" · "}
                  <code>{selectedCommit.hash.slice(0, 12)}</code>
                  {" · "}
                  {formatDate(selectedCommit.date)}
                </p>
                {selectedCommit.parents.length > 0 && (
                  <p className="inspector-parents">
                    Parents: {selectedCommit.parents.map(p => (
                      <code key={p} className="inspector-parent-hash">{p.slice(0, 7)}</code>
                    ))}
                  </p>
                )}
                {onCheckoutCommit && (
                  <button 
                    className="secondary-button" 
                    type="button" 
                    style={{ marginTop: 12, fontSize: 12, padding: "4px 8px" }}
                    onClick={() => onCheckoutCommit(selectedCommit.hash)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 14, marginRight: 4 }}>undo</span>
                    Checkout this commit
                  </button>
                )}
              </div>
            </div>
            <div className="inspector-files">
              <h3>Changed Files ({changedFiles.length})</h3>
              {loadingFiles ? <p className="muted">Loading changed files…</p> : null}
              {fileError ? <p className="error-card">{fileError}</p> : null}
              {changedFiles.map((file) => (
                <button
                  className={selectedFile === file.path ? "file-row selected" : "file-row"}
                  key={file.path}
                  type="button"
                  onClick={() => onSelectFile(file)}
                >
                  <span className={`status-square ${file.status}`}>{statusLetter(file.status)}</span>
                  <FileTypeIcon path={file.path} />
                  <code>{file.path}</code>
                </button>
              ))}
            </div>
            <DiffPanel diffRows={diffRows} filePath={selectedFile} isLoading={loadingDiff} />
          </>
        ) : (
          <div className="graph-no-selection">
            <span className="material-symbols-outlined">account_tree</span>
            <p>Click any commit node to inspect it</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function HistoryFilterBar({
  branches,
  authors,
  selectedBranch,
  selectedAuthor,
  onBranchChange,
  onAuthorChange
}: {
  branches: string[];
  authors: string[];
  selectedBranch: string;
  selectedAuthor: string;
  onBranchChange: (b: string) => void;
  onAuthorChange: (a: string) => void;
}) {
  return (
    <div className="history-filter-bar">
      <div className="history-filter-group">
        <span className="material-symbols-outlined">account_tree</span>
        <select
          value={selectedBranch}
          onChange={(e) => onBranchChange(e.target.value)}
          aria-label="Filter by branch"
        >
          <option value="">All branches</option>
          {branches.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>
      <div className="history-filter-group">
        <span className="material-symbols-outlined">person</span>
        <select
          value={selectedAuthor}
          onChange={(e) => onAuthorChange(e.target.value)}
          aria-label="Filter by author"
        >
          <option value="">All authors</option>
          {authors.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>
      {(selectedBranch || selectedAuthor) && (
        <button
          className="filter-clear-btn"
          type="button"
          onClick={() => { onBranchChange(""); onAuthorChange(""); }}
        >
          <span className="material-symbols-outlined">close</span>
          Clear filters
        </button>
      )}
    </div>
  );
}

function HistoryScreen({
  repo,
  commits,
  selectedCommit,
  changedFiles,
  selectedFile,
  diffRows,
  loadingFiles,
  loadingDiff,
  loadingFilter,
  fileError,
  branches,
  authors,
  historyBranch,
  historyAuthor,
  onBranchChange,
  onAuthorChange,
  onSelectCommit,
  onSelectFile,
  onCheckoutCommit,
}: {
  repo: GitInspectResult;
  commits: Commit[];
  selectedCommit: Commit | null;
  changedFiles: ChangedFile[];
  selectedFile: string | null;
  diffRows: DiffRow[];
  loadingFiles: boolean;
  loadingDiff: boolean;
  loadingFilter: boolean;
  fileError: string | null;
  branches: string[];
  authors: string[];
  historyBranch: string;
  historyAuthor: string;
  onBranchChange: (b: string) => void;
  onAuthorChange: (a: string) => void;
  onSelectCommit: (commit: Commit) => void;
  onSelectFile: (file: ChangedFile) => void;
  onCheckoutCommit?: (hash: string) => void;
}) {
  const headHash = repo.log.latest?.hash;

  return (
    <div className="history-grid">
      <main className="history-main">
        <div className="history-header">
          <h2>Commit History</h2>
          <span className="commit-count-badge">{commits.length} commits</span>
        </div>
        <HistoryFilterBar
          authors={authors}
          branches={branches}
          selectedAuthor={historyAuthor}
          selectedBranch={historyBranch}
          onAuthorChange={onAuthorChange}
          onBranchChange={onBranchChange}
        />
        {loadingFilter ? (
          <p className="muted history-loading">Filtering commits…</p>
        ) : (
          <ol className="timeline-list">
            {commits.length === 0 ? (
              <p className="muted" style={{ padding: "24px 0" }}>No commits match the current filters.</p>
            ) : null}
            {commits.map((commit) => {
              const isHead = commit.hash === headHash;
              const isSelected = commit.hash === selectedCommit?.hash;
              const pills = parseRefs(commit.refs);
              const avatarBg = avatarColor(commit.author_name);

              return (
                <li className={isSelected ? "timeline-item selected" : "timeline-item"} key={commit.hash}>
                  <span className={isHead ? "timeline-node head" : "timeline-node"} />
                  <button type="button" onClick={() => onSelectCommit(commit)}>
                    <div className="commit-card-body">
                      <div className="commit-avatar" style={{ background: avatarBg }}>
                        {initials(commit.author_name)}
                      </div>
                      <div className="commit-card-content">
                        <div className="commit-card-top">
                          <strong className="commit-message">{commit.message}</strong>
                          <div className="commit-card-meta">
                            {isHead && <em className="head-tag">HEAD</em>}
                            {pills.map((p) => (
                              <span key={p} className="branch-pill">{p}</span>
                            ))}
                            <code className="commit-hash">{commit.hash.slice(0, 7)}</code>
                          </div>
                        </div>
                        <div className="commit-card-bottom">
                          <span className="commit-author-name">{commit.author_name}</span>
                          <i className="commit-dot" />
                          <span className="commit-date">{formatDate(commit.date)}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </main>

      <aside className="commit-inspector">
        <div className="inspector-header">
          <h2>Commit Details</h2>
        </div>
        {selectedCommit ? (
          <>
            <div className="inspector-commit-summary">
              <div className="commit-avatar large" style={{ background: avatarColor(selectedCommit.author_name) }}>
                {initials(selectedCommit.author_name)}
              </div>
              <div>
                <p className="inspector-commit-msg">{selectedCommit.message}</p>
                <p className="inspector-commit-meta">
                  <strong>{selectedCommit.author_name}</strong>
                  {" · "}
                  <code>{selectedCommit.hash.slice(0, 12)}</code>
                  {" · "}
                  {formatDate(selectedCommit.date)}
                </p>
                {onCheckoutCommit && (
                  <button 
                    className="secondary-button" 
                    type="button" 
                    style={{ marginTop: 12, fontSize: 12, padding: "4px 8px" }}
                    onClick={() => onCheckoutCommit(selectedCommit.hash)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 14, marginRight: 4 }}>undo</span>
                    Checkout this commit
                  </button>
                )}
              </div>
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
                  <FileTypeIcon path={file.path} />
                  <code>{file.path}</code>
                </button>
              ))}
            </div>
            <DiffPanel
              diffRows={diffRows}
              filePath={selectedFile}
              isLoading={loadingDiff}
            />
          </>
        ) : (
          <p className="muted" style={{ padding: 24 }}>Select a commit to view details.</p>
        )}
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
        {filePath ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileTypeIcon path={filePath} />
            <code>{filePath}</code>
          </div>
        ) : (
          <code>Select a file</code>
        )}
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
  localBranches,
  summary,
  description,
  workingDiffRows,
  selectedStageFile,
  onSummaryChange,
  onDescriptionChange,
  onStage,
  onUnstage,
  onCommit,
  onCheckout,
  onSelectWorkingFile
}: {
  repo: GitInspectResult;
  localBranches: string[];
  summary: string;
  description: string;
  workingDiffRows: DiffRow[];
  selectedStageFile: string | null;
  onSummaryChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onStage: (path?: string) => void;
  onUnstage: (path?: string) => void;
  onCommit: () => void;
  onCheckout: (branch: string) => void;
  onSelectWorkingFile: (file: ChangedFile, staged: boolean) => void;
}) {
  const [checkoutBranch, setCheckoutBranch] = useState(repo.branches.current);

  // Keep selector in sync when the repo refreshes after checkout
  useEffect(() => { setCheckoutBranch(repo.branches.current); }, [repo.branches.current]);

  return (
    <main className="staging-screen">
      {/* Branch selector row */}
      <div className="staging-branch-row">
        <span className="material-symbols-outlined">account_tree</span>
        <span className="staging-branch-label">Branch</span>
        <select
          value={checkoutBranch}
          onChange={(e) => setCheckoutBranch(e.target.value)}
          aria-label="Select branch"
          className="staging-branch-select"
        >
          {localBranches.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        {checkoutBranch !== repo.branches.current && (
          <button
            className="staging-checkout-btn"
            type="button"
            onClick={() => onCheckout(checkoutBranch)}
          >
            <span className="material-symbols-outlined">swap_horiz</span>
            Checkout
          </button>
        )}
        {checkoutBranch === repo.branches.current && (
          <span className="staging-current-indicator">
            <span className="material-symbols-outlined">check_circle</span>
            Current
          </span>
        )}
      </div>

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
            placeholder="Description (optional)"
            rows={3}
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
          />
        </div>
        <div className="commit-box-footer">
          <span className="commit-target-branch">
            <span className="material-symbols-outlined">upload</span>
            Committing to <strong>{repo.branches.current}</strong>
          </span>
          <div>
            <button className="secondary-button" type="button" onClick={() => { onSummaryChange(""); onDescriptionChange(""); }}>
              Clear
            </button>
            <button
              className="primary-button"
              type="button"
              onClick={onCommit}
              disabled={!summary.trim()}
            >
              <span className="material-symbols-outlined">done</span>
              Commit to {repo.branches.current}
            </button>
          </div>
        </div>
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
              <FileTypeIcon path={file.path} />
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
  const branches = Array.from(
    new Set(
      repo.branches.all.map((b) =>
        b.startsWith("remotes/") ? b.replace(/^remotes\/[^/]+\//, "") : b
      )
    )
  );

  // Merge both sides into one chronological list, each tagged with its side
  type TaggedCommit = Commit & { side: "base" | "compare" };
  const baseOnly  = compare?.baseOnly  ?? [];
  const cmpOnly   = compare?.compareOnly ?? [];
  const unified: TaggedCommit[] = [];
  let bi = 0, ci = 0;
  while (bi < baseOnly.length || ci < cmpOnly.length) {
    const b = baseOnly[bi];
    const c = cmpOnly[ci];
    if (!c || (b && new Date(b.date) >= new Date(c.date))) {
      unified.push({ ...b, side: "base" });
      bi++;
    } else {
      unified.push({ ...c, side: "compare" });
      ci++;
    }
  }

  const ahead   = compare?.ahead  ?? 0;
  const behind  = compare?.behind ?? 0;
  const noData  = baseBranch === compareBranch;
  const identical = !noData && compare && ahead === 0 && behind === 0;

  return (
    <main className="compare-screen">

      {/* Branch picker */}
      <div className="compare-picker-row">
        <div className="compare-picker-group">
          <span className="compare-picker-label">Base</span>
          <select
            className="compare-picker-select base"
            value={baseBranch}
            onChange={(e) => onBaseChange(e.target.value)}
          >
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="compare-picker-arrow">
          <span className="material-symbols-outlined">compare_arrows</span>
        </div>
        <div className="compare-picker-group">
          <span className="compare-picker-label">Compare</span>
          <select
            className="compare-picker-select cmp"
            value={compareBranch}
            onChange={(e) => onCompareChange(e.target.value)}
          >
            {branches.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
      </div>

      {/* Summary banner */}
      {noData ? (
        <div className="compare-banner info">
          <span className="material-symbols-outlined">info</span>
          Select two different branches to compare.
        </div>
      ) : identical ? (
        <div className="compare-banner success">
          <span className="material-symbols-outlined">check_circle</span>
          <strong>{compareBranch}</strong> and <strong>{baseBranch}</strong> are identical.
        </div>
      ) : compare ? (
        <div className="compare-banner summary">
          <span className="compare-banner-icon">
            <span className="material-symbols-outlined">call_split</span>
          </span>
          <p>
            <strong className="cmp-name">{compareBranch}</strong>
            {" is "}
            <span className="count-chip behind">{behind} commit{behind !== 1 ? "s" : ""} behind</span>
            {" and "}
            <span className="count-chip ahead">{ahead} commit{ahead !== 1 ? "s" : ""} ahead</span>
            {" of "}
            <strong className="base-name">{baseBranch}</strong>
          </p>
        </div>
      ) : (
        <div className="compare-banner info">
          <span className="material-symbols-outlined">sync</span>
          Loading comparison…
        </div>
      )}

      {/* Unified commit list */}
      {unified.length > 0 && (
        <div className="compare-list-wrap">
          <div className="compare-legend">
            <span className="compare-legend-pill base">
              <span className="material-symbols-outlined">fiber_manual_record</span>
              {baseBranch} only
            </span>
            <span className="compare-legend-pill cmp">
              <span className="material-symbols-outlined">fiber_manual_record</span>
              {compareBranch} only
            </span>
            <span className="compare-legend-total">{unified.length} commits total</span>
          </div>
          <ol className="compare-unified-list">
            {unified.map((commit) => (
              <li key={`${commit.side}-${commit.hash}`}>
                <CompareCommit
                  commit={commit}
                  side={commit.side}
                  baseBranch={baseBranch}
                  compareBranch={compareBranch}
                />
              </li>
            ))}
          </ol>
        </div>
      )}
    </main>
  );
}

function CompareCommit({
  commit,
  side,
  baseBranch,
  compareBranch
}: {
  commit: Commit;
  side: "base" | "compare";
  baseBranch: string;
  compareBranch: string;
}) {
  return (
    <article className={`compare-commit-card ${side}`}>
      <div
        className="compare-commit-avatar"
        style={{ background: avatarColor(commit.author_name) }}
      >
        {initials(commit.author_name)}
      </div>
      <div className="compare-commit-body">
        <div className="compare-commit-top">
          <span className="compare-commit-msg">{commit.message}</span>
          <span className={`compare-branch-pill ${side}`}>
            {side === "base" ? baseBranch : compareBranch}
          </span>
        </div>
        <div className="compare-commit-meta">
          <span className="compare-commit-author">{commit.author_name}</span>
          <span className="commit-dot" />
          <code className="compare-commit-hash">{commit.hash.slice(0, 7)}</code>
          <span className="commit-dot" />
          <span className="compare-commit-date">{formatDate(commit.date)}</span>
        </div>
      </div>
    </article>
  );
}

function App() {
  const [repoPath, setRepoPath] = useState<string | null>(null);
  const [recentRepos, setRecentRepos] = useState<string[]>(() => {
    const saved = localStorage.getItem("twig-recent-repos");
    return saved ? JSON.parse(saved) : [];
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
  const [historyBranch, setHistoryBranch] = useState("");
  const [historyAuthor, setHistoryAuthor] = useState("");
  const [historyCommits, setHistoryCommits] = useState<Commit[]>([]);
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [gitActionPanel, setGitActionPanel] = useState<"pull" | "push" | "fetch" | null>(null);

  // Graph view state
  const [graphCommits, setGraphCommits] = useState<GraphCommit[]>([]);
  const [graphSelectedCommit, setGraphSelectedCommit] = useState<GraphCommit | null>(null);
  const [graphSelectedFile, setGraphSelectedFile] = useState<string | null>(null);
  const [graphChangedFiles, setGraphChangedFiles] = useState<ChangedFile[]>([]);
  const [graphDiffRows, setGraphDiffRows] = useState<DiffRow[]>([]);
  const [graphLoadingFiles, setGraphLoadingFiles] = useState(false);
  const [graphLoadingDiff, setGraphLoadingDiff] = useState(false);
  const [graphFileError, setGraphFileError] = useState<string | null>(null);

  // Policy modal state
  type PolicyData = { version: string; url: string; message: string };
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [policyData, setPolicyData] = useState<PolicyData | null>(null);

  // Stash view state
  const [stashes, setStashes] = useState<StashEntry[]>([]);
  const [stashLoading, setStashLoading] = useState(false);
  const [stashError, setStashError] = useState<string | null>(null);

  const git = window.electron.git;

  // Keep Render backend alive
  useEffect(() => {
    const keepalive = setInterval(() => {
      fetch("https://twig-server.onrender.com/api/downloads", {
        headers: {
          "x-twig-client": "twig-desktop-v1",
          "Content-Type": "application/json"
        }
      })
        .catch(err => console.error("Keepalive failed:", err));
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(keepalive);
  }, []);

  // Check policy version on startup
  useEffect(() => {
    fetch("https://twig-server.onrender.com/api/policy", {
      headers: {
        "x-twig-client": "twig-desktop-v1",
        "Content-Type": "application/json"
      }
    })
      .then((res) => res.json())
      .then((data: PolicyData) => {
        const storedVersion = localStorage.getItem("twig_policy_version");
        if (!storedVersion || parseFloat(data.version) > parseFloat(storedVersion)) {
          setPolicyData(data);
          setIsPolicyModalOpen(true);
        }
      })
      .catch((err) => console.error("Failed to fetch policy version:", err));
  }, []);

  function rememberRepo(path: string) {
    setRepoPath(path);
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

  function goHome() {
    setRepoPath(null);
    setRepo(null);
  }

  // refreshRepo accepts an explicit path to avoid stale-closure bugs.
  // All callers (stage, unstage, commit, gitAction) pass the current
  // repoPath directly so the correct repository is always used.
  function refreshRepo(path: string = repoPath!) {
    if (!path) return;

    setLoadingRepo(true);
    setError(null);
    git
      .inspect(path)
      .then((result) => {
        setRepo(result);
        setSelectedCommit(result.log.latest);
        setHistoryCommits(result.log.all);
        // Clear filter state so the freshly loaded log is shown in full
        setHistoryBranch("");
        setHistoryAuthor("");
        setChangedFiles([]);
        setSelectedFile(null);
        setDiffRows([]);
        const branches = Array.from(
          new Set(
            result.branches.all.map((branch) =>
              branch.startsWith("remotes/") ? branch.replace(/^remotes\/[^/]+\//, "") : branch
            )
          )
        );
        const current = result.branches.current || branches[0] || "main";
        setBaseBranch(branches.find((branch) => branch !== current) || current);
        setCompareBranch(current);
      })
      .catch((loadError) => {
        setError(String(loadError?.stack ?? loadError));
      })
      .finally(() => setLoadingRepo(false));
  }

  useEffect(() => {
    if (repoPath) refreshRepo(repoPath);
  }, [repoPath]);

  // Re-run filtered log when branch or author filter changes.
  // When no filters are set, show the full log from the last inspect().
  useEffect(() => {
    if (!repoPath || !repo) return;
    if (!historyBranch && !historyAuthor) {
      setHistoryCommits(repo.log.all);
      return;
    }
    setLoadingFilter(true);
    git
      .filteredLog(repoPath, historyBranch, historyAuthor)
      .then((commits) => {
        setHistoryCommits(commits);
        setSelectedCommit((prev) => (commits.find((c) => c.hash === prev?.hash) ? prev : null));
      })
      .finally(() => setLoadingFilter(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyBranch, historyAuthor]);

  useEffect(() => {
    if (!repoPath || !baseBranch || !compareBranch || baseBranch === compareBranch) {
      setCompare(null);
      return;
    }

    git.compareBranches(repoPath, baseBranch, compareBranch).then(setCompare).catch(() => {
      setCompare(null);
    });
  }, [repoPath, baseBranch, compareBranch]);

  // Load the graph log whenever the repo changes
  useEffect(() => {
    if (!repoPath) return;
    git.graphLog(repoPath)
      .then(setGraphCommits)
      .catch(() => setGraphCommits([]));
  }, [repoPath]);

  // Load stashes when the stash tab is active or repoPath changes
  useEffect(() => {
    if (!repoPath || activeView !== "stash") return;
    loadStashes(repoPath);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repoPath, activeView]);

  // When a graph commit is selected, load its changed files
  useEffect(() => {
    if (!repoPath || !graphSelectedCommit) return;
    setGraphChangedFiles([]);
    setGraphSelectedFile(null);
    setGraphDiffRows([]);
    setGraphFileError(null);
    setGraphLoadingFiles(true);
    git
      .changedFiles(repoPath, graphSelectedCommit.hash)
      .then(setGraphChangedFiles)
      .catch((e) => setGraphFileError(String(e?.stack ?? e)))
      .finally(() => setGraphLoadingFiles(false));
  }, [repoPath, graphSelectedCommit?.hash]);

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

  function selectGraphCommit(commit: GraphCommit) {
    setGraphSelectedCommit(commit);
  }

  function selectGraphFile(file: ChangedFile) {
    if (!repoPath || !graphSelectedCommit) return;
    setGraphSelectedFile(file.path);
    setGraphDiffRows([]);
    setGraphLoadingDiff(true);
    git
      .diff(repoPath, graphSelectedCommit.hash, file.path)
      .then((d) => setGraphDiffRows(parseDiffRows(d)))
      .finally(() => setGraphLoadingDiff(false));
  }

  // ── Stash handlers ──────────────────────────────────────────
  function loadStashes(path: string = repoPath!) {
    if (!path) return;
    setStashLoading(true);
    setStashError(null);
    git.stashList(path)
      .then(setStashes)
      .catch((e) => setStashError(String(e?.message ?? e)))
      .finally(() => setStashLoading(false));
  }

  function newStash(msg: string) {
    if (!repoPath) return;
    const path_ = repoPath;
    setMessage("⏳ Stashing changes…");
    git.stashSave(path_, msg)
      .then(() => {
        setMessage("✅ Changes stashed.");
        loadStashes(path_);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Stash failed: ${String(e?.message ?? e)}`));
  }

  function stashPop(index: number) {
    if (!repoPath) return;
    const path_ = repoPath;
    setMessage(`⏳ Applying and popping stash@{${index}}…`);
    git.stashPop(path_, index)
      .then(() => {
        setMessage("✅ Stash applied and removed.");
        loadStashes(path_);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Pop failed: ${String(e?.message ?? e)}`));
  }

  function stashApply(index: number) {
    if (!repoPath) return;
    const path_ = repoPath;
    setMessage(`⏳ Applying stash@{${index}}…`);
    git.stashApply(path_, index)
      .then(() => {
        setMessage("✅ Stash applied.");
        loadStashes(path_);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Apply failed: ${String(e?.message ?? e)}`));
  }

  function stashDrop(index: number) {
    if (!repoPath) return;
    const path_ = repoPath;
    setMessage(`⏳ Dropping stash@{${index}}…`);
    git.stashDrop(path_, index)
      .then(() => {
        setMessage("✅ Stash dropped.");
        loadStashes(path_);
      })
      .catch((e) => setMessage(`❌ Drop failed: ${String(e?.message ?? e)}`));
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
    if (!repoPath) return;
    const path_ = repoPath;
    git.stage(path_, path).then(() => refreshRepo(path_));
  }

  function unstage(path?: string) {
    if (!repoPath) return;
    const path_ = repoPath;
    git.unstage(path_, path).then(() => refreshRepo(path_));
  }

  function commit() {
    if (!repoPath) return;
    if (!summary.trim()) {
      setMessage("⚠️ Commit summary is required.");
      return;
    }
    const path_ = repoPath;
    git
      .commit(path_, summary.trim(), description.trim())
      .then(() => {
        setSummary("");
        setDescription("");
        setMessage("✅ Commit created successfully.");
        refreshRepo(path_);
      })
      .catch((commitError) => setMessage(`❌ ${String(commitError?.message ?? commitError)}`));
  }

  function gitAction(action: "pull" | "push" | "fetch") {
    // Open the confirmation panel instead of running immediately
    setGitActionPanel(action);
  }

  function executeGitAction(action: "pull" | "push" | "fetch") {
    if (!repoPath) return;
    const path_ = repoPath;
    const label = action.charAt(0).toUpperCase() + action.slice(1);
    setMessage(`⏳ ${label} in progress…`);
    const promise =
      action === "pull" ? git.pull(path_) :
      action === "push" ? git.push(path_) :
      git.fetch(path_);
    promise
      .then(() => {
        setMessage(`✅ ${label} completed.`);
        refreshRepo(path_);
      })
      .catch((actionError) => setMessage(`❌ ${label} failed: ${String(actionError?.message ?? actionError)}`));
  }

  function checkout(branch: string) {
    if (!repoPath) return;
    const path_ = repoPath;
    setMessage(`⏳ Checking out ${branch}…`);
    git
      .checkout(path_, branch)
      .then(() => {
        setMessage(`✅ Switched to ${branch}.`);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Checkout failed: ${String(e?.message ?? e)}`));
  }

  function checkoutCommit(hash: string) {
    if (!repoPath) return;
    const path_ = repoPath;
    setMessage(`⏳ Checking out ${hash.slice(0, 7)}…`);
    git
      .checkout(path_, hash)
      .then(() => {
        setMessage(`✅ Detached HEAD at ${hash.slice(0, 7)}.`);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Checkout failed: ${String(e?.message ?? e)}`));
  }

  function createBranch(name: string, checkoutImmediately: boolean) {
    if (!repoPath) return;
    const path_ = repoPath;
    setBranchModalOpen(false);
    setMessage(`⏳ Creating branch ${name}…`);
    git
      .createBranch(path_, name, checkoutImmediately)
      .then(() => {
        setMessage(`✅ Branch "${name}" created${checkoutImmediately ? " and checked out" : ""}.`);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Create failed: ${String(e?.message ?? e)}`));
  }

  function mergeBranch(source: string) {
    if (!repoPath) return;
    const path_ = repoPath;
    setBranchModalOpen(false);
    setMessage(`⏳ Merging ${source} into ${repo?.branches.current}…`);
    git
      .mergeBranch(path_, source)
      .then(() => {
        setMessage(`✅ Merged ${source} successfully.`);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Merge failed: ${String(e?.message ?? e)}`));
  }

  function deleteBranch(name: string) {
    if (!repoPath) return;
    const path_ = repoPath;
    setBranchModalOpen(false);
    setMessage(`⏳ Deleting branch ${name}…`);
    git
      .deleteBranch(path_, name)
      .then(() => {
        setMessage(`✅ Branch "${name}" deleted.`);
        refreshRepo(path_);
      })
      .catch((e) => setMessage(`❌ Delete failed: ${String(e?.message ?? e)}`));
  }

  // Derive the unique authors list from the full (unfiltered) log
  const allAuthors = useMemo(() => {
    if (!repo) return [];
    return Array.from(new Set(repo.log.all.map((c) => c.author_name))).sort();
  }, [repo]);

  // Derive local branch list (no remote refs) for dropdowns
  const localBranches = useMemo(() => {
    if (!repo) return [];
    return repo.branches.all.filter((b) => !b.startsWith("remotes/"));
  }, [repo]);

  // Auto-dismiss the toast after 6 seconds
  useEffect(() => {
    if (!message) return;
    // Don't auto-dismiss in-progress messages
    if (message.startsWith("⏳")) return;
    const t = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(t);
  }, [message]);

  const [showCloneModal, setShowCloneModal] = useState(false);
  const [showBugReportModal, setShowBugReportModal] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<{ version: string; downloadUrl: string } | null>(null);

  const checkForUpdates = async (silent = false) => {
    const isSilent = typeof silent === "boolean" ? silent : false;
    try {
      const res = await fetch("https://twig-server.onrender.com/api/version", {
        headers: {
          "x-twig-client": "twig-desktop-v1",
          "Content-Type": "application/json"
        }
      });
      if (!res.ok) throw new Error("Failed to check version");
      const data = await res.json();
      if (data.version !== pkg.version) {
        setUpdateInfo(data);
      } else {
        if (!isSilent) setMessage("You are on the latest version");
      }
    } catch (err) {
      if (!isSilent) setMessage("Failed to check for updates");
    }
  };

  useEffect(() => {
    checkForUpdates(true);
  }, []);

  const globalModals = (
    <>
      {showBugReportModal && (
        <BugReportModal onClose={() => setShowBugReportModal(false)} />
      )}
      {updateInfo && (
        <UpdateModal
          info={updateInfo}
          currentVersion={pkg.version}
          onClose={() => setUpdateInfo(null)}
        />
      )}
      {isPolicyModalOpen && policyData && (
        <div className="policy-modal-overlay">
          <div className="policy-modal">
            <h2>Policy Update</h2>
            <p>{policyData.message}</p>
            <div className="policy-modal-actions">
              <button
                className="secondary-btn"
                onClick={() => window.electron.openExternal(policyData.url)}
              >
                View Changes
              </button>
              <button
                className="primary-btn"
                onClick={() => {
                  localStorage.setItem("twig_policy_version", policyData.version);
                  setIsPolicyModalOpen(false);
                }}
              >
                Accept & Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (!repoPath) {
    return (
      <>
        <WelcomeScreen
          recentRepos={recentRepos}
          onClearRecent={() => {
            setRecentRepos([]);
            localStorage.removeItem("twig-recent-repos");
          }}
          onOpen={openRepository}
          onClone={() => setShowCloneModal(true)}
          onSelectRecent={rememberRepo}
          onOpenSupport={() => setShowBugReportModal(true)}
        />
        {showCloneModal && (
          <CloneModal
            onClose={() => setShowCloneModal(false)}
            onCloned={(path) => {
              setShowCloneModal(false);
              rememberRepo(path);
            }}
          />
        )}
        {globalModals}
      </>
    );
  }

  return (
    <div className="twig-app">
      <Sidebar
        activeView={activeView}
        activeBranch={historyBranch}
        repo={repo}
        repoPath={repoPath}
        onOpen={openRepository}
        onViewChange={setActiveView}
        onBranchClick={(branch) => {
          setHistoryBranch(branch);
          setActiveView("history");
        }}
        onGoHome={goHome}
        onOpenSupport={() => setShowBugReportModal(true)}
        onCheckForUpdates={checkForUpdates}
      />
      <div className="app-workspace">
        <TopBar
          activeView={activeView}
          repo={repo}
          onGitAction={gitAction}
          onRefresh={() => repoPath && refreshRepo(repoPath)}
          onViewChange={setActiveView}
          onBranchModal={() => setBranchModalOpen(true)}
        />
        {error ? <p className="error-banner">{error}</p> : null}
        {message ? (
          <div
            key={message}
            className={`global-toast${message.startsWith("❌") ? " error" : message.startsWith("⚠️") ? " warn" : ""}`}
          >
            {message}
            <button type="button" className="toast-dismiss" onClick={() => setMessage(null)}>
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        ) : null}
        {loadingRepo || !repo ? (
          <main className="loading-canvas">Loading repository...</main>
        ) : activeView === "history" ? (
          repo ? (
            <HistoryScreen
              authors={allAuthors}
              branches={localBranches}
              changedFiles={changedFiles}
              commits={historyCommits}
              diffRows={diffRows}
              fileError={fileError}
              historyAuthor={historyAuthor}
              historyBranch={historyBranch}
              loadingDiff={loadingDiff}
              loadingFiles={loadingFiles}
              loadingFilter={loadingFilter}
              repo={repo}
              selectedCommit={selectedCommit}
              selectedFile={selectedFile}
              onAuthorChange={setHistoryAuthor}
              onBranchChange={setHistoryBranch}
              onSelectCommit={selectCommit}
              onSelectFile={selectHistoryFile}
              onCheckoutCommit={checkoutCommit}
            />
          ) : null
        ) : activeView === "graph" ? (
          <GraphScreen
            repoPath={repoPath}
            commits={graphCommits}
            changedFiles={graphChangedFiles}
            selectedCommit={graphSelectedCommit}
            selectedFile={graphSelectedFile}
            diffRows={graphDiffRows}
            loadingFiles={graphLoadingFiles}
            loadingDiff={graphLoadingDiff}
            fileError={graphFileError}
            onSelectCommit={selectGraphCommit}
            onSelectFile={selectGraphFile}
            onCheckoutCommit={checkoutCommit}
          />
        ) : activeView === "staging" ? (
          <StagingScreen
            description={description}
            localBranches={localBranches}
            repo={repo}
            selectedStageFile={selectedStageFile}
            summary={summary}
            workingDiffRows={workingDiffRows}
            onCheckout={checkout}
            onCommit={commit}
            onDescriptionChange={setDescription}
            onSelectWorkingFile={selectWorkingFile}
            onStage={stage}
            onSummaryChange={setSummary}
            onUnstage={unstage}
          />
        ) : activeView === "stash" ? (
          <StashScreen
            stashes={stashes}
            loading={stashLoading}
            error={stashError}
            repoPath={repoPath}
            onNewStash={newStash}
            onPop={stashPop}
            onApply={stashApply}
            onDrop={stashDrop}
          />
        ) : activeView === "settings" ? (
          <SettingsScreen repoPath={repoPath} />
        ) : activeView === "gitignore" ? (
          <GitignoreManager repoPath={repoPath} setMessage={setMessage} />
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
      {repo && (
        <BranchModal
          open={branchModalOpen}
          localBranches={localBranches}
          currentBranch={repo.branches.current}
          onClose={() => setBranchModalOpen(false)}
          onCreateBranch={createBranch}
          onMergeBranch={mergeBranch}
          onDeleteBranch={deleteBranch}
          onCheckoutBranch={checkout}
        />
      )}
      {repoPath && (
        <GitActionPanel
          action={gitActionPanel}
          repoPath={repoPath}
          onClose={() => setGitActionPanel(null)}
          onExecute={executeGitAction}
        />
      )}
      {globalModals}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
