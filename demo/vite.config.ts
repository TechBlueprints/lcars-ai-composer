import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// The demo imports the kit by its name, as any page would. Here that name is
// the source beside it, so nothing has to be built first.
export default defineConfig({
  root: here("."),
  base: "./",
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^lcars-ai-composer$/, replacement: here("../src/index.ts") },
      { find: /^lcars-ai-composer\/lcars\.css$/, replacement: here("../src/lcars.css") },
      { find: /^lcars-ai-composer\/themes/, replacement: here("../themes") },
    ],
  },
  build: { outDir: here("../dist-demo"), emptyOutDir: true },
  server: { port: 5180, strictPort: true },
});
