#!/usr/bin/env node
import fs from "node:fs"

import { lintCommitMessage, parseCliArgs, resolveCommitPrefix } from "./commit-msg"

const args = parseCliArgs(process.argv.slice(2))
if (!args.filePath) {
  console.error("Expected a commit message file.")
  process.exit(1)
}

const prefix = resolveCommitPrefix(args.prefix)
const message = fs.readFileSync(args.filePath, "utf8")
const result = lintCommitMessage(message, {
  prefix,
  requirePrefix: args.requirePrefix,
  types: args.types,
})

if (!result.isValid) {
  console.error(`Invalid commit message: "${result.subject}"`)
  if (result.error) console.error(result.error)
  process.exit(1)
}
