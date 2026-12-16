/**
 * アプリの入口。index.html の <div id="root"> に App を表示する。
 */
import { createRoot } from "react-dom/client";
import App from "./components/App";

createRoot(document.getElementById("root")!).render(<App />);
