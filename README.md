# @iivanpopov/lefthook

This package provides [Lefthook](https://lefthook.dev) presets and two commit-message scripts. Use the atomic presets for individual tools, or use the combined shortcuts (`lefthook.yml`, `vp.yml`, `oxc.yml`). It has no runtime dependencies.

## Install

1. Install the packages:

```bash
pnpm add -D @iivanpopov/lefthook lefthook
```

2. Add the install hook script to `package.json`:

```json
{
  "scripts": {
    "prepare": "lefthook install --reset-hooks-path"
  }
}
```

## Usage

### Use the Default Shortcut

Use `lefthook.yml` for Vite+ (`vp-fmt` and `vp-lint`), `commit-emoji`, and `conventional-commits`:

```yaml
extends:
  - node_modules/@iivanpopov/lefthook/lefthook.yml
```

Add `stylelint.yml` if the project uses CSS:

```yaml
extends:
  - node_modules/@iivanpopov/lefthook/lefthook.yml
  - node_modules/@iivanpopov/lefthook/stylelint.yml
```

### Combine Individual Presets

Pick the exact files you need under `extends`. Pre-commit presets enable `piped: true`, so Lefthook runs them in the listed order:

```yaml
extends:
  - node_modules/@iivanpopov/lefthook/oxc.yml
  - node_modules/@iivanpopov/lefthook/conventional-commits.yml
```

## Presets

### Shortcuts

| File           | Includes                                                         |
| -------------- | ---------------------------------------------------------------- |
| `lefthook.yml` | `vp-fmt`, `vp-lint`, `commit-emoji`, and `conventional-commits`. |
| `vp.yml`       | `vp-fmt` and `vp-lint`.                                          |
| `oxc.yml`      | `oxfmt` and `oxlint`.                                            |

### Atomic Presets

| File                       | Hook and Command                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `vp-fmt.yml`               | `pre-commit`: runs `vp fmt --write` on staged files.                                        |
| `vp-lint.yml`              | `pre-commit`: runs `vp lint --fix` on staged JS and TS files.                               |
| `oxfmt.yml`                | `pre-commit`: runs `./node_modules/.bin/oxfmt --write` on staged files.                     |
| `oxlint.yml`               | `pre-commit`: runs `./node_modules/.bin/oxlint --fix` on staged JS and TS files.            |
| `stylelint.yml`            | `pre-commit`: runs `./node_modules/.bin/stylelint --allow-empty-input --fix` on `**/*.css`. |
| `commit-emoji.yml`         | `prepare-commit-msg`: adds `"🦩 "` to non-system commit subjects.                           |
| `conventional-commits.yml` | `commit-msg`: checks Conventional Commits and accepts messages with or without the prefix.  |

## Commit Prefix and CLI Flags

The package exposes `dist/prepare-commit-msg.js` (`ip-prepare-commit-msg`) and `dist/lint-commit-msg.js` (`ip-lint-commit-msg`). Both scripts resolve the commit prefix in this order:

1. `--prefix "..."` or `--no-prefix`
2. `LEFTHOOK_COMMIT_PREFIX` environment variable
3. `git config user.emoji` (for example, `git config user.emoji "🧊"`)
4. Default `"🦩 "`

`lint-commit-msg` accepts `--require-prefix` to reject commits without the prefix, and `--types "feat,fix,chore"` to set allowed commit types.

## License

ISC
