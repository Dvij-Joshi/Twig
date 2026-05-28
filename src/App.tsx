import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const repoPath = "E:\\portfolio-projects\\Twig";

function App() {
  const [rawOutput, setRawOutput] = useState("Loading git output...");

  useEffect(() => {
    window.electron.git
      .inspect(repoPath)
      .then((output) => {
        setRawOutput(JSON.stringify(output, null, 2));
      })
      .catch((error) => {
        setRawOutput(String(error?.stack ?? error));
      });
  }, []);

  return (
    <main className="app-shell">
      <section className="repo-output">
        <p className="eyebrow">Electron + React</p>
        <h1>Git Output</h1>
        <p>Reading <code>{repoPath}</code></p>
        <pre>{rawOutput}</pre>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
