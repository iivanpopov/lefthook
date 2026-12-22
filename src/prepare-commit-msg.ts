#!/usr/bin/env node
import fs from "node:fs"

import { parseCliArgs, prepareCommitMessage, resolveCommitPrefix } from "./commit-msg"

const args = parseCliArgs(process.argv.slice(2))
if (!args.filePath) process.exit(0)

const prefix = resolveCommitPrefix(args.prefix)
const currentMessage = fs.readFileSync(args.filePath, "utf8")
const nextMessage = prepareCommitMessage(currentMessage, { prefix })

if (nextMessage !== currentMessage) {
  fs.writeFileSync(args.filePath, nextMessage)
}
