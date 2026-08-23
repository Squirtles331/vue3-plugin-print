## Why

The current package exposes overlapping template APIs and uses schema, storage, and controlled-state terminology in its primary onboarding path. That makes first-time integrators believe they must manage internal template JSON, while several documented repository and printing behaviors differ from the implementation.

Version 1.0 is the appropriate boundary to remove legacy template compatibility and establish a single, explicit integration model before downstream applications rely on the ambiguous contracts.

## What Changes

- **BREAKING** Accept only the canonical template document shape with numeric `schemaVersion: 2`; remove legacy field normalization, compatibility aliases, and migration behavior.
- **BREAKING** Replace `storageKey` with mount-scoped `storageNamespace`, simplify the exposed editor instance to `loadTemplate`, `getTemplate`, `setRuntimeData`, `print`, and `whenReady`, and remove redundant root template helpers and the public schema-version constant.
- Make named component import the primary onboarding path and prevent the default plugin from registering internal `Pd*` components in the host application.
- Keep `v-model:template` only as an advanced fully controlled integration, document the three runtime-data modes, and make `print(data)` use one-shot data.
- Define and validate repository summary/document wire shapes, use repository-neutral UI copy, and route import, template, repository, runtime-data, and print failures through a stable error payload.
- Support one auto-paginated table per authored page, height-aware row fragmentation, final-page footer behavior, and configurable quantity/amount summary paths.
- Improve multi-selection state, locked-item feedback, and coalesced undo/redo behavior.
- Keep the repository strictly typed and generate `auto-imports.d.ts` from the Vite auto-import configuration.
- Publish consumer, API, upgrade, and browser-print documentation for the 1.0 contract without exposing schema-generation terminology in normal workflows.

## Capabilities

### New Capabilities

- `simplified-package-integration`: Named-component onboarding, mount-scoped configuration, controlled-state boundaries, and the reduced public API.
- `canonical-template-format`: Strict canonical template validation and rejection of legacy shapes without migration.
- `template-repository-contract`: Local and REST repository behavior, neutral UI feedback, wire shapes, and stable errors.
- `reliable-print-runtime`: One-shot print data, strict preflight semantics, deterministic table pagination, and summary calculations.
- `editor-interaction-usability`: Multi-selection feedback and coherent undo/redo transactions.

### Modified Capabilities

None.

## Impact

- Affects the package entry, public TypeScript declarations, component props/events/exposed methods, template validation, repositories, runtime pagination, table summaries, editor stores/panels, tests, scripts, and Vite/VitePress configuration.
- Requires consumer changes for `storageNamespace`, the reduced instance API, and removed root exports.
- Does not add automatic template migration, runtime repository switching, PDF/image export, silent printing, generic DOM printing, or host-global auto-import behavior.
