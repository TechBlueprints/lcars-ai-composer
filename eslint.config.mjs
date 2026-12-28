// The lint is here for one thing: React's own rules for hooks. The type
// checker (npm run typecheck) covers the rest.
//
//   rules-of-hooks    a hook is called at the top of a component or a hook,
//                     every time, in the same order
//   exhaustive-deps   an effect or a memo names everything it reads
//
// Both are errors. Where a part means to leave a value out, or to measure
// after every drawing, an eslint-disable-next-line comment marks the place
// and the lines above it give the reason. A mark that is no longer needed
// is an error too.
import hooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default [
  { ignores: ["dist/**", "dist-demo/**", "node_modules/**", "research-local/**"] },
  {
    files: ["src/**/*.{ts,tsx}", "demo/**/*.{ts,tsx}"],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "react-hooks": hooks },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: { "react-hooks/rules-of-hooks": "error", "react-hooks/exhaustive-deps": "error" },
  },
];
