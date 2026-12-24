# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-19

### Added

- InPost Air integration: PM2.5, PM10, temperature, humidity and pressure of InPost Paczkomat parcel lockers, read from the public InPost points API (cloud, Poland).
- `air_quality_alert` scene trigger, `refresh_air_data` scene action and `air_quality` dashboard widget.
- "Test a parcel locker" configuration action and texts and documentation in English, French, German and Spanish.

### Changed

- Checked `@gladysassistant/integration-sdk`: `0.16.1` is already the latest version.

### Removed

- The demonstration devices and the Open-Meteo example of the template.

[Unreleased]: https://github.com/gboulvin/gladys-inpost-air/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-inpost-air/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-inpost-air/releases/tag/v1.1.0
