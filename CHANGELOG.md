# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
[Semantic Versioning](https://semver.org/spec/v2.0.0.html) is adhered to starting with v1.0.4.

## [1.2.0] - 2026-12-06

### New Features

* TypeScript binding new features
    - Dual ESM/CJS build with a proper `exports` map.
    - Fully self-contained and tree-shakeable; verified with Vite and Node.
    - Provide camelCase aliases for public functions that use snake_case.

### Fixes

* TypeScript binding fixes
    - Published package has no unwanted or missing items.
    - Separate configurations for build, tests, and editor IntelliSense.

## [1.1.0] - 2026-11-29

### Fixes

* Update development dependencies
* Update entries: COUT,RDKEY,GETLN
* Unambiguous notation for 16 bit words
* Provide JSON schema for the map
* TypeScript type safety fixes

### New Features

* Data includes authentic vendor docstrings
* Bindings to retrieve vendor docstrings
* Rust build generates native code from `src/*.json`
    - eliminates runtime parsing and dependencies

### New Behaviors

* Bumped rust edition to 2024
* Set the MSRV to 1.85

## [1.0.4] - 2024-05-17

Add the rust binding

## [1.0.3] - 2023-05-06

### Fixes

* Enable CI workflow
* Add tests
* Update entries: $E4, REMSTK

### New Features

* functions to evaluate an entry's context information

## [1.0.2] - 2023-04-30

Publish on npmjs

## [1.0.1] - 2023-04-30

Form the full map

## [1.0.0] - 2023-04-30

Initial Commit