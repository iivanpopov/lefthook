import { defineConfig } from "vite-plus"

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/prepare-commit-msg.ts", "src/lint-commit-msg.ts"],
    format: "esm",
    dts: true,
    clean: true,
    platform: "node",
    fixedExtension: false,
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
  fmt: {
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: false,
    singleQuote: false,
    jsxSingleQuote: false,
    quoteProps: "as-needed",
    trailingComma: "all",
    arrowParens: "always",
    endOfLine: "lf",
    jsdoc: true,
    sortPackageJson: true,
    ignorePatterns: ["dist/**"],
    sortImports: {
      newlinesBetween: false,
      groups: [
        "type-builtin",
        "value-builtin",
        { newlinesBetween: true },
        "type-external",
        "value-external",
        { newlinesBetween: true },
        ["type-parent", "type-sibling", "type-index"],
        ["value-parent", "value-sibling", "value-index"],
        { newlinesBetween: true },
        "unknown",
      ],
    },
  },
  lint: {
    plugins: ["oxc", "typescript", "unicorn", "import"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    ignorePatterns: ["dist/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    categories: {
      correctness: "error",
    },
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "typescript/no-empty-object-type": "error",
      "typescript/no-explicit-any": "error",
      "typescript/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "typescript/consistent-type-exports": [
        "error",
        { fixMixedExportsWithInlineTypeSpecifier: false },
      ],
      "import/consistent-type-specifier-style": ["error", "prefer-top-level"],
    },
  },
})
