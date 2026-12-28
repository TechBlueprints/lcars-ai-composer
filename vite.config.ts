import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// The kit builds as a library: dist/index.js, and the structure it draws with
// as dist/lcars.css. The themes are stylesheets of their own (themes/), so that
// a page loads only the ones it draws. React belongs to whoever installs it.
//
// Each source file is built to a file of its own (dist/widgets/BigFigure.js),
// and index.js only names them. A page that imports one widget then carries
// that widget and what it needs, not the kit: its bundler leaves out the
// files nothing asks for (package.json says only stylesheets have effects).
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "index",
      cssFileName: "lcars",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
  // The tests draw the demo, which imports the kit by its name
  test: { alias: { "lcars-ai-composer": "/src/index.ts" } },
});
