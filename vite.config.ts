import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { release: resolve(__dirname, "index.html"), archive: resolve(__dirname, "archive.html") } } },
});
