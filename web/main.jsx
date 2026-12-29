import { hydrateRoot, createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "@fontsource/young-serif";
import "@fontsource-variable/albert-sans";
import "./styles.css";
import App from "./App.jsx";

const racine = document.getElementById("root");
const app = <BrowserRouter><App /></BrowserRouter>;
// Page préparée à la construction : on la reprend. En développement, elle est vide : on la crée.
if (racine.firstElementChild) hydrateRoot(racine, app);
else createRoot(racine).render(app);
