import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./social.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("لم يتم العثور على عنصر التطبيق.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
