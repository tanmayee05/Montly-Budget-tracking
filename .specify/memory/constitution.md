<!--
Sync Impact Report
- Version change: template (unversioned placeholders) → 1.0.0
- Principles: [PRINCIPLE_1–5 placeholders] → I. Clean Code; II. Modularity;
  III. Next.js 15 Application Structure; IV. Server and Client Boundaries;
  V. Type Safety, Performance, and Security
- Added sections: Technology & Stack Standards; Development Workflow & Quality Gates
  (concrete content for former SECTION_2 / SECTION_3 placeholders)
- Removed sections: None
- Templates: .specify/templates/plan-template.md ✅ |
  .specify/templates/spec-template.md ✅ | .specify/templates/tasks-template.md ✅ |
  .specify/templates/checklist-template.md ✅ | .specify/templates/agent-file-template.md ✅
- Follow-up TODOs: None
-->

# SpecIt Sample Constitution

## Core Principles

### I. Clean Code

- Code MUST be readable: descriptive names, consistent formatting, and structure that
  expresses intent.
- Functions and components MUST stay small and single-purpose; deeply nested logic
  MUST be refactored.
- Dead code, commented-out blocks, and unexplained magic values are NOT permitted in
  merged work.

**Rationale**: Maintainability and review velocity depend on clarity; ambiguity hides
defects.

### II. Modularity

- Features MUST be decomposed into cohesive units (modules, components, hooks,
  utilities) with explicit boundaries.
- Shared logic MUST live in appropriate shared locations; duplication across routes
  MUST be extracted when it repeats.
- Cross-layer dependencies MUST flow in one direction (e.g., UI → domain helpers →
  data access), not through arbitrary imports.

**Rationale**: Modular code is testable, replaceable, and safe to change in isolation.

### III. Next.js 15 Application Structure

- The App Router (`app/`) MUST be the default for pages, layouts, and route-level
  files (`loading`, `error`, etc.).
- File and folder naming MUST follow Next.js conventions; colocation MUST favor
  clarity over deep, generic trees.
- Routing, metadata, and configuration MUST align with [Next.js 15
  documentation](https://nextjs.org/docs) and the in-repo guide at
  `node_modules/next/dist/docs/` when behavior differs from older Next.js versions.

**Rationale**: Framework conventions reduce surprise and unlock caching, streaming,
and other first-class behaviors.

### IV. Server and Client Boundaries

- Server Components MUST be the default; the `"use client"` directive MUST appear
  only where browser APIs, React state, or event handlers require a Client Component.
- Data needed for initial render MUST be fetched in Server Components or other
  server-side paths using appropriate Next.js 15 data APIs; client-side fetching MUST
  be justified in plan or review.
- Loading and error UX MUST use `loading.tsx`, `error.tsx`, and Suspense boundaries
  where applicable.

**Rationale**: Correct boundaries improve performance, security, and predictability
of what runs on the server versus the client.

### V. Type Safety, Performance, and Security

- TypeScript MUST be used for application code; `any` MUST NOT be introduced without
  a documented exception approved in review.
- Images MUST use `next/image` where appropriate; fonts and document metadata MUST use
  framework APIs (`next/font`, Metadata API) unless exempted with rationale.
- Secrets and environment-specific configuration MUST follow Next.js server-only
  access patterns so sensitive values are not exposed to the client bundle.

**Rationale**: Types catch defects early; built-in optimizations reduce regressions;
leaking configuration is a common failure mode.

## Technology & Stack Standards

- **Runtime**: Node.js LTS compatible with Next.js 15; use the package manager and
  lockfile committed in this repository.
- **Framework**: Next.js 15 with the App Router; React at the version required by
  that Next.js release.
- **Language**: TypeScript for all new application source; configuration files MAY
  use JavaScript or JSON where conventional.
- **Styling**: Use the project’s chosen styling approach consistently within a
  feature (e.g., CSS Modules, Tailwind); do not mix unrelated styling patterns
  without a documented reason.

## Development Workflow & Quality Gates

- Implementation plans MUST complete the Constitution Check before Phase 0 research
  finishes and MUST be re-validated after Phase 1 design.
- Pull requests MUST verify alignment with this constitution; violations MUST be
  documented in plan Complexity Tracking with justification or be remediated before
  merge.
- Contributors MUST read `AGENTS.md` and consult `node_modules/next/dist/docs/`
  before implementing or refactoring framework-touching code.
- Linting, typechecking, and formatting MUST pass wherever the repository defines
  them (CI or pre-merge).

## Governance

- This constitution supersedes informal style preferences for work in this
  repository.
- **Amendments**: Document changes in `.specify/memory/constitution.md`, bump
  **Version** per semantic rules below, refresh this Sync Impact Report comment, and
  update dependent templates when gates or mandatory spec/task language changes.
- **Versioning**: MAJOR — removal or incompatible redefinition of a principle;
  MINOR — new principle or materially expanded guidance; PATCH — clarifications,
  typos, non-semantic wording.
- **Compliance**: Reviewers MUST confirm adherence for changes under `app/` or
  other Next.js integration paths; plans and checklists MUST reference these gates
  when the feature touches application code.

**Version**: 1.0.0 | **Ratified**: 2026-03-27 | **Last Amended**: 2026-03-27
