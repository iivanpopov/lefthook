---
"@iivanpopov/lefthook": patch
---

Pass `--no-error-on-unmatched-pattern` to `vp fmt` and `vp lint` in the `lefthook.yml`, `vp.yml`, `vp-fmt.yml`, and `vp-lint.yml` presets so ignored staged files do not fail pre-commit hooks.
