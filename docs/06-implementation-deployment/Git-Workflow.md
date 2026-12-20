# Git Workflow
## Branches
- `main`: protected, deployable baseline.
- `feature/<area>-<short-description>`: feature work.
- `fix/<area>-<short-description>`: defect.
- `docs/<phase>-<short-description>`: documentation.
- Avoid long-lived integration branches for a single-developer 72-hour assessment.

## Commits
Use Conventional Commits: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `build`, `ci`.
Each commit should represent a coherent, reviewable change. Do not manufacture commit timestamps or claim work occurred at times it did not. Commit history is evidence, not decoration.

## Pull requests
1. Push a focused branch.
2. Open PR against main.
3. Include summary, requirement IDs, test commands/results, screenshots only when useful, known limitations.
4. Run CI; fix failures.
5. Self-review diff for secrets, debug code and scope.
6. Merge only when checks pass.
7. Delete branch after merge if no longer needed.

## Single-developer fallback
A PR can still provide a reviewable change boundary, but do not represent self-review as independent review. If assessment asks for PR workflow, document that limitation honestly.
