import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ isSsrBuild }) => ({
  root: "web",
  plugins: [react()],
  build: {
    outDir: isSsrBuild ? "../.ssr" : "../dist",
    emptyOutDir: true,
    copyPublicDir: !isSsrBuild,
    assetsInlineLimit: 0
  },
  ssr: { noExternal: true }
}));
