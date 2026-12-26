import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// New versions show up by themselves: at once when the game was only just opened, and otherwise the
// next time you look away, so nothing you are making disappears under your hands.
if ("serviceWorker" in navigator) {
  let due = false;
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data !== "newer version") return;
    e.ports[0]?.postMessage("heard");
    if (document.hidden || performance.now() < 20_000) location.reload();
    else due = true;
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) void navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => undefined);
    else if (due) location.reload();
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
