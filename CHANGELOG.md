# Changelog
All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project follows Semantic Versioning.

## [Unreleased]
### Added
- Documentation page: `docs/SCREENSHOTS.md` with sample report evidence.
- Makefile for one-command local run, lint, and packaging.
- Conventional commits guidance and commitlint example configuration (optional).

## [1.2.0] - 2026-01-05
### Added
- GitHub Actions CI workflow for dependency install, quick Node syntax checks, and build ZIP artifact.
- GitHub Actions Release workflow to publish ZIP artifacts on tag pushes (e.g., `v1.2.0`).
- Optional Slack and SNS notifications (local + Lambda).
- Terraform variables and conditional IAM permissions for SNS publishing.

## [1.1.0] - 2026-01-05
### Added
- Terraform deployment for scheduled Lambda + optional S3 reports bucket.
- Architecture diagram and recruiter-optimized README.
