import { expect, it } from "vite-plus/test"

import { lintCommitMessage, parseCliArgs, prepareCommitMessage } from "./commit-msg"

it("prepareCommitMessage prefixes regular subjects with flamingo once", () => {
  expect(prepareCommitMessage("feat: add preset\n")).toBe("🦩 feat: add preset\n")
  expect(prepareCommitMessage("🦩 feat: add preset\n")).toBe("🦩 feat: add preset\n")
  expect(prepareCommitMessage("🦩 🦩 feat: add preset\n")).toBe("🦩 feat: add preset\n")
})

it("prepareCommitMessage skips git system commits and preserves comments", () => {
  expect(prepareCommitMessage("Merge branch 'main' into feature\n")).toBe(
    "Merge branch 'main' into feature\n",
  )
  expect(prepareCommitMessage('Revert "feat: broken"\n')).toBe('Revert "feat: broken"\n')
  expect(prepareCommitMessage("fixup! feat: init\n")).toBe("fixup! feat: init\n")
  expect(prepareCommitMessage("🦩 Merge branch 'main'\n")).toBe("Merge branch 'main'\n")
  expect(prepareCommitMessage("# comment\nfeat: after comment\n")).toBe(
    "# comment\n🦩 feat: after comment\n",
  )
})

it("prepareCommitMessage supports custom and empty prefixes", () => {
  expect(prepareCommitMessage("feat: init\n", { prefix: "🌸 " })).toBe("🌸 feat: init\n")
  expect(prepareCommitMessage("feat: init\n", { prefix: "" })).toBe("feat: init\n")
})

it("lintCommitMessage accepts both prefixed and plain conventional commits by default", () => {
  expect(lintCommitMessage("🦩 feat: add config").isValid).toBe(true)
  expect(lintCommitMessage("feat: add config").isValid).toBe(true)
  expect(lintCommitMessage("🦩 fix(cli): handle empty input").isValid).toBe(true)
  expect(lintCommitMessage("refactor!: drop legacy preset").isValid).toBe(true)
  expect(lintCommitMessage("Merge pull request #1").isValid).toBe(true)

  expect(lintCommitMessage("🦩 unknown: nope").isValid).toBe(false)
  expect(lintCommitMessage("wip").isValid).toBe(false)
  expect(lintCommitMessage("🦩 feat: ").isValid).toBe(false)
})

it("lintCommitMessage enforces prefix when requirePrefix is true and supports custom types", () => {
  const missing = lintCommitMessage("feat: missing prefix", { requirePrefix: true })
  expect(missing.isValid).toBe(false)
  expect(missing.error).toContain("🦩 <type>(<scope>)?: <description>")

  expect(lintCommitMessage("🦩 feat: ok", { requirePrefix: true }).isValid).toBe(true)
  expect(lintCommitMessage("release: v1.0.0", { prefix: "", types: ["release"] }).isValid).toBe(
    true,
  )
  expect(lintCommitMessage("feat: nope", { prefix: "", types: ["release"] }).isValid).toBe(false)
})

it("parseCliArgs extracts filePath, prefix, --no-prefix, --require-prefix, and types", () => {
  expect(parseCliArgs(["COMMIT_EDITMSG"])).toEqual({ filePath: "COMMIT_EDITMSG" })
  expect(parseCliArgs(["--no-prefix", "--require-prefix", "COMMIT_EDITMSG"])).toEqual({
    filePath: "COMMIT_EDITMSG",
    prefix: "",
    requirePrefix: true,
  })
  expect(parseCliArgs(["--prefix=🌸 ", "--types=feat,fix", "COMMIT_EDITMSG"])).toEqual({
    filePath: "COMMIT_EDITMSG",
    prefix: "🌸 ",
    types: ["feat", "fix"],
  })
})
