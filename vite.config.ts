import { defineConfig } from "vite-plus";

export default defineConfig({
  build: {
    target: "esnext",
    modulePreload: { polyfill: false },
    rolldownOptions: {
      input: {
        main: "index.html",
        examples: "examples/platformer/index.html",
        tanks: "examples/tanks/index.html",
      },
    },
  },
  test: {
    include: ["palmcup/**/*.test.ts"],
  },
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    plugins: ["eslint", "typescript", "oxc", "promise", "unicorn", "node", "import"],
    categories: {
      correctness: "error",
      perf: "error",
      suspicious: "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
});
