import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { afterEach, expect, it } from "vite-plus/test"

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const lefthookBin = path.join(rootDir, "node_modules/.bin/lefthook")
const tempDirs: string[] = []

const createTempRepo = (lefthookYml: string): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ip-lefthook-test-"))
  tempDirs.push(dir)
  execFileSync("git", ["init", "-q"], { cwd: dir })
  fs.mkdirSync(path.join(dir, "node_modules/@iivanpopov"), { recursive: true })
  fs.symlinkSync(rootDir, path.join(dir, "node_modules/@iivanpopov/lefthook"), "dir")
  fs.writeFileSync(path.join(dir, "lefthook.yml"), lefthookYml)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) fs.rmSync(dir, { recursive: true, force: true })
  }
})

it("lefthook dump resolves default lefthook.yml shortcut with vp, commit-emoji, and conventional-commits", () => {
  const dir = createTempRepo(
    [
      "extends:",
      "  - node_modules/@iivanpopov/lefthook/lefthook.yml",
      "  - node_modules/@iivanpopov/lefthook/stylelint.yml",
      "",
    ].join("\n"),
  )

  const dump = execFileSync(lefthookBin, ["dump"], { cwd: dir, encoding: "utf8" })
  expect(dump).toContain("assert_lefthook_installed: true")
  expect(dump).toContain("glob_matcher: doublestar")
  expect(dump).toContain("piped: true")
  expect(dump).toContain("name: vp-fmt")
  expect(dump).toContain("name: vp-lint")
  expect(dump).toContain("name: stylelint")
  expect(dump).toContain("name: commit-emoji")
  expect(dump).toContain("name: conventional-commits")
})

it("lefthook dump resolves vp.yml and oxc.yml shortcuts", () => {
  const vpDir = createTempRepo(
    ["extends:", "  - node_modules/@iivanpopov/lefthook/vp.yml", ""].join("\n"),
  )
  const vpDump = execFileSync(lefthookBin, ["dump"], { cwd: vpDir, encoding: "utf8" })
  expect(vpDump).toContain("name: vp-fmt")
  expect(vpDump).toContain("vp fmt --write --no-error-on-unmatched-pattern {staged_files}")
  expect(vpDump).toContain("name: vp-lint")
  expect(vpDump).toContain("vp lint --fix --no-error-on-unmatched-pattern {staged_files}")
  expect(vpDump).not.toContain("prepare-commit-msg:")
  expect(vpDump).not.toContain("commit-msg:")

  const oxcDir = createTempRepo(
    [
      "extends:",
      "  - node_modules/@iivanpopov/lefthook/oxc.yml",
      "  - node_modules/@iivanpopov/lefthook/conventional-commits.yml",
      "",
    ].join("\n"),
  )
  const oxcDump = execFileSync(lefthookBin, ["dump"], { cwd: oxcDir, encoding: "utf8" })
  expect(oxcDump).toContain("name: oxfmt")
  expect(oxcDump).toContain("name: oxlint")
  expect(oxcDump).toContain("name: conventional-commits")
  expect(oxcDump).not.toContain("prepare-commit-msg:")
})

it("lefthook dump merges atomic presets in order", () => {
  const dir = createTempRepo(
    [
      "extends:",
      "  - node_modules/@iivanpopov/lefthook/vp-fmt.yml",
      "  - node_modules/@iivanpopov/lefthook/vp-lint.yml",
      "  - node_modules/@iivanpopov/lefthook/stylelint.yml",
      "",
    ].join("\n"),
  )

  const dump = execFileSync(lefthookBin, ["dump"], { cwd: dir, encoding: "utf8" })
  expect(dump.indexOf("name: vp-fmt")).toBeLessThan(dump.indexOf("name: vp-lint"))
  expect(dump.indexOf("name: vp-lint")).toBeLessThan(dump.indexOf("name: stylelint"))
})

it("built CLI scripts work with commit-emoji, without commit-emoji, and with git config user.emoji", () => {
  const dir = createTempRepo("")
  const msgPath = path.join(dir, "COMMIT_EDITMSG")

  fs.writeFileSync(msgPath, "feat(core): plain commit\n")
  execFileSync("node", [path.join(rootDir, "dist/lint-commit-msg.js"), msgPath], { cwd: dir })

  execFileSync("node", [path.join(rootDir, "dist/prepare-commit-msg.js"), msgPath], { cwd: dir })
  expect(fs.readFileSync(msgPath, "utf8")).toBe("🦩 feat(core): plain commit\n")
  execFileSync("node", [path.join(rootDir, "dist/lint-commit-msg.js"), msgPath], { cwd: dir })

  execFileSync("git", ["config", "user.emoji", "🧊"], { cwd: dir })
  fs.writeFileSync(msgPath, "fix: custom emoji\n")
  execFileSync("node", [path.join(rootDir, "dist/prepare-commit-msg.js"), msgPath], { cwd: dir })
  expect(fs.readFileSync(msgPath, "utf8")).toBe("🧊 fix: custom emoji\n")
  execFileSync("node", [path.join(rootDir, "dist/lint-commit-msg.js"), msgPath], { cwd: dir })
})
