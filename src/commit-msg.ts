import { execFileSync } from "node:child_process"

export const DEFAULT_COMMIT_PREFIX = "🦩 "

export const DEFAULT_COMMIT_TYPES = [
  "feat",
  "fix",
  "chore",
  "refactor",
  "test",
  "docs",
  "style",
  "perf",
  "build",
  "ci",
] as const

const SYSTEM_COMMIT_RE = /^(?:Merge|Revert|fixup!|squash!|amend!)\s+\S/
const SUBJECT_RE = /^[ \t]*([^\s#][^\r\n]*)/m

const escapeRegExp = (value: string): string => value.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")

export interface PrepareCommitMessageOptions {
  /**
   * Prefix added to non-system commit subjects. Set to `""` to disable prefixing.
   *
   * @default "🦩 "
   */
  prefix?: string
}

export const prepareCommitMessage = (
  message: string,
  options: PrepareCommitMessageOptions = {},
): string => {
  const prefix = options.prefix ?? DEFAULT_COMMIT_PREFIX
  if (prefix.length === 0) return message

  const trimmedPrefix = prefix.trim()
  const existingPrefixRe =
    trimmedPrefix.length > 0 ? new RegExp(`^(?:${escapeRegExp(trimmedPrefix)}[ \\t]*)+`, "u") : null

  return message.replace(SUBJECT_RE, (line: string, subject: string) => {
    if (SYSTEM_COMMIT_RE.test(subject)) return line
    const cleaned = existingPrefixRe ? subject.replace(existingPrefixRe, "") : subject
    return SYSTEM_COMMIT_RE.test(cleaned) ? cleaned : `${prefix}${cleaned}`
  })
}

export interface LintCommitMessageOptions {
  /**
   * Prefix allowed (or required when `requirePrefix` is `true`) before the commit type.
   *
   * @default "🦩 "
   */
  prefix?: string
  /**
   * Require the prefix to be present instead of allowing it optionally.
   *
   * @default false
   */
  requirePrefix?: boolean
  /** Allowed conventional commit types. */
  types?: readonly string[]
}

export interface LintCommitMessageResult {
  isValid: boolean
  subject: string
  error?: string
}

export const lintCommitMessage = (
  message: string,
  options: LintCommitMessageOptions = {},
): LintCommitMessageResult => {
  const prefix = options.prefix ?? DEFAULT_COMMIT_PREFIX
  const requirePrefix = options.requirePrefix ?? false
  const types = options.types ?? DEFAULT_COMMIT_TYPES
  const subject = SUBJECT_RE.exec(message)?.[1]?.trimEnd() ?? ""

  if (SYSTEM_COMMIT_RE.test(subject)) {
    return { isValid: true, subject }
  }

  const typesPattern = types.map(escapeRegExp).join("|")
  let prefixPattern = ""
  if (prefix.length > 0) {
    const escapedPrefix = escapeRegExp(prefix)
    prefixPattern = requirePrefix ? escapedPrefix : `(?:${escapedPrefix})?`
  }
  const conventionalRe = new RegExp(
    `^${prefixPattern}(?:${typesPattern})(?:\\([a-z0-9-]+\\))?!?: \\S`,
    "u",
  )

  if (conventionalRe.test(subject)) {
    return { isValid: true, subject }
  }

  const expectedPrefix = requirePrefix ? prefix : ""
  return {
    isValid: false,
    subject,
    error: `Commit subject must match "${expectedPrefix}<type>(<scope>)?: <description>" (types: ${types.join(", ")}).`,
  }
}

export interface ParsedCliArgs {
  filePath?: string
  prefix?: string
  requirePrefix?: boolean
  types?: string[]
}

export const parseCliArgs = (argv: readonly string[]): ParsedCliArgs => {
  const result: ParsedCliArgs = {}

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (!arg) continue

    if (arg === "--no-prefix") {
      result.prefix = ""
      continue
    }

    if (arg === "--require-prefix") {
      result.requirePrefix = true
      continue
    }

    if (arg === "--prefix") {
      result.prefix = argv[i + 1] ?? ""
      i += 1
      continue
    }

    if (arg.startsWith("--prefix=")) {
      result.prefix = arg.slice("--prefix=".length)
      continue
    }

    if (arg === "--types") {
      const value = argv[i + 1] ?? ""
      result.types = value
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
      i += 1
      continue
    }

    if (arg.startsWith("--types=")) {
      result.types = arg
        .slice("--types=".length)
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
      continue
    }

    if (!arg.startsWith("-") && !result.filePath) {
      result.filePath = arg
    }
  }

  return result
}

const readGitUserEmoji = (cwd?: string): string | null => {
  try {
    const raw = execFileSync("git", ["config", "--get", "user.emoji"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
    return raw.length > 0 ? `${raw} ` : null
  } catch {
    return null
  }
}

export const resolveCommitPrefix = (cliPrefix?: string, cwd?: string): string => {
  if (cliPrefix !== undefined) return cliPrefix
  if (process.env.LEFTHOOK_COMMIT_PREFIX !== undefined) {
    return process.env.LEFTHOOK_COMMIT_PREFIX
  }
  return readGitUserEmoji(cwd) ?? DEFAULT_COMMIT_PREFIX
}
