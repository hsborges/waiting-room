import { cpSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// GitHub Pages only knows files: without these copies, /config answers 404 and
// unknown routes show the page of GitHub.
const githubPages = {
  name: "github-pages",
  writeBundle({ dir }) {
    for (const copy of ["config/index.html", "404.html"]) {
      cpSync(`${dir}/index.html`, `${dir}/${copy}`);
    }
  }
};

export default defineConfig(({ command }) => ({
  base: command === "build" ? "/waiting-room/" : "/",
  plugins: [vue(), githubPages],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  // Only these files: the ones in tests/e2e/ belong to Playwright.
  test: { include: ["tests/unit/**/*.spec.js"] }
}));
