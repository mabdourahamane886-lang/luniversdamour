import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App.jsx";

export { PAGES, INTROUVABLE, SITE, titrePage } from "./lib/pages.js";
export const rendre = (chemin) => renderToString(<StaticRouter location={chemin}><App /></StaticRouter>);
