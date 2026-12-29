import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ isSsrBuild }) => ({
  root: "web",
  plugins: [react()],
  // En développement, lancer aussi « npm start » : il répond aux appels /api.
  server: { proxy: { "/api": "http://localhost:3000" } },
  build: {
    outDir: isSsrBuild ? "../.ssr" : "../dist",
    emptyOutDir: true,
    copyPublicDir: !isSsrBuild,
    assetsInlineLimit: 0
  },
  ssr: { noExternal: true }
}));
