import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Temporary: /?phone=320x568 shows the game at that size, for checking phone screens
const [w, h] = (new URLSearchParams(location.search).get("phone") ?? "").split("x").map(Number);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {w && h ? <iframe title="Phone" src="/" width={w} height={h} /> : <App />}
  </StrictMode>,
);
