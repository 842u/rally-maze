---
name: install-packages
description: Install npm packages with exact pinned latest versions — no caret or tilde ranges. Use when adding packages, updating dependencies, auditing package.json for loose version ranges (^, ~), or doing a clean reinstall.
---

# Install Packages

## Quick start

Use `-E` (exact) and `@latest` together — this resolves, installs, and pins in one step:

```bash
npm install -E <pkg>@latest
npm install -E --save-dev <pkg>@latest
```

## Workflows

### Adding a new package

```bash
# runtime dependency
npm install -E <pkg>@latest

# dev dependency
npm install -E --save-dev <pkg>@latest
```

Commit `package.json` + `package-lock.json` together.

### Correcting loose ranges in an existing package.json

Re-install all affected packages in one command:

```bash
npm install -E pkg1@latest pkg2@latest ...
# or for dev deps
npm install -E --save-dev pkg1@latest pkg2@latest ...
```

### Clean reinstall

```bash
rm package-lock.json && npm install
```

## Rules

- Always use `-E` (`--save-exact`) — never let npm write `^` or `~`
- Always use `@latest` to get the current latest, never guess from memory
- Commit `package.json` and `package-lock.json` in the same commit
