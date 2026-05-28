import { createRoot } from "react-dom/client";
import "./styles.css";

function App() {
  return (
    <main className="app-shell">
      <section className="empty-state">
        <p className="eyebrow">Electron + React</p>
        <h1>Twig</h1>
        <p>Start building your desktop app in <code>src/App.tsx</code>.</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
