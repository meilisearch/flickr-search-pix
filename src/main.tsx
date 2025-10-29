import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Configure virtual keyboard to overlay content
if ("virtualKeyboard" in navigator) {
  navigator.virtualKeyboard.overlaysContent = true;
}

createRoot(document.getElementById("root")!).render(<App />);
