# Contributing / Commit Style

This repo uses **Conventional Commits** to keep change history clean and release-friendly.

## Conventional Commit Format
```
<type>(optional-scope): <description>
```

### Common types
- `feat:` A new feature
- `fix:` A bug fix
- `docs:` Documentation only changes
- `refactor:` Code change that neither fixes a bug nor adds a feature
- `test:` Adding or updating tests
- `chore:` Tooling / build / dependency updates
- `ci:` CI workflow changes

### Examples
- `feat(notifications): add Slack and SNS alerts`
- `docs: add screenshots evidence page`
- `ci: add release workflow for ZIP artifacts`
- `chore: add Makefile for run + package`

## Suggested release flow
1. Merge changes to `main`
2. Update CHANGELOG
3. Tag a release:
```bash
git tag v1.3.0
git push origin v1.3.0
```
