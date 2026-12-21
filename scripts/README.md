# Scripts

Helper scripts for repository maintenance and validation.

## Available scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `check-structure.js` | `npm run check:structure` | Validates the repository structure, required files, JSON parsing, root package scripts, and absence of real `.env` files. |

## `check-structure.js`

Run it from any directory:

```bash
node scripts/check-structure.js
```

It checks:

- Required directories exist and are not empty.
- Required foundation files exist.
- All `package.json` files parse as valid JSON.
- The root `package.json` defines the required scripts.
- No `.env` or `.env.*` files exist in the working tree. `.env.example` is
  allowed.

It does not run lint, tests, or builds. It also does not inspect Git history.

Exit code `0` means all checks passed. Exit code `1` lists each failure.

The CI workflow runs this script on every push and pull request.

## Adding a script

- Use Node.js ES modules to match the root `package.json` (`"type": "module"`).
- Document the script in the table above.
- Add an npm script in the root `package.json` when the script is for daily use.
- Do not put secrets or environment-specific values in scripts.
