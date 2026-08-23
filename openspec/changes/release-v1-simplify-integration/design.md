## Context

The package is a full Vue 3 print-template designer rather than a generic DOM-print directive. Its current primary documentation exposes controlled template JSON, a schema generation, globally registered internal UI components, overlapping instance methods, and a storage prop whose name does not describe its behavior. Repository and runtime-data props are consumed with different lifetimes, `print(data)` mutates later preview state, and several failures never reach the public error event.

The codebase is already strict TypeScript and already has canonical document validation, runtime preflight, repositories, pagination, command history, and Vite auto-import infrastructure. This change tightens and simplifies those foundations rather than adding a compatibility layer.

## Goals / Non-Goals

**Goals:**

- Make named component import, one-way business data, and repository-backed explicit saves the default integration model.
- Establish one strict template shape and one validated path for every untrusted document boundary.
- Make public methods, error payloads, repository responses, and print-data lifetime unambiguous.
- Prevent paginated tables from dropping rows or producing incorrect footer/summary scopes.
- Give multi-selection and history operations predictable feedback and transaction boundaries.

**Non-Goals:**

- Migrating legacy templates, supporting multiple independently flowing paginated tables on one authored page, hot-swapping repositories, or autosaving templates.
- Generic DOM printing, PDF/image export, silent/cloud printing, server rendering, or arbitrary formulas/scripts.

## Decisions

- Keep `TemplateDocument` as the developer-facing type but treat numeric `schemaVersion: 2` as an internal protocol discriminator. Validation rejects non-canonical fields; normalization never reads them. User-facing copy says “template format” and structured issues retain paths for developers.
- The root component exposes `storageNamespace` only. `repository` and `storageNamespace` are captured at mount; changing tenant or namespace requires remounting with a Vue `key`. `getHeaders()` remains dynamic because it is evaluated for every REST request.
- Named `PrintTemplateStudio` import is primary. The default plugin registers only that component; the wrapper's isolated inner Vue app registers the internal primitives it needs.
- Retain `template`/`update:template` only for advanced controlled use. Expose `loadTemplate(template, { force? })`, `getTemplate()`, `setRuntimeData(data)`, `print(data?)`, and `whenReady()`. `loadTemplate` is always asynchronous, validates first, confirms dirty replacement unless forced, and emits errors. `print(data)` passes an override directly through preflight/printing without storing it.
- Keep only `createBlankTemplateDocument` and `validateTemplateDocument` as public low-level template functions. Serialization and interchange stay internal implementation details.
- Use a stable public error payload with `code`, `scope`, localized `message`, optional `issues`, and optional `cause`. Codes are `TEMPLATE_INVALID`, `IMPORT_INVALID`, `REPOSITORY_FAILED`, `RUNTIME_DATA_INVALID`, `PRINT_PREFLIGHT_FAILED`, and `PRINT_RESOURCE_FAILED`.
- Export `TemplateSummary`. REST list responses use `{ id, name, updatedAt }[]`; get and successful put responses use a complete canonical document; delete accepts any successful empty or JSON response.
- A page with more than one auto-paginated table is invalid. Pagination subtracts the rendered header and every rendered footer-row height, keeps row-span groups together, repeats headers, and renders a non-repeated footer only on the last fragment.
- Store table summary configuration as `props.summaryFields = { quantityPath, amountPath }`. Missing paths default to `qty` and `total`; paths use the same safe relative resolver as table columns.
- Multi-edit applies to eligible unlocked elements in one command and reports skipped locked elements. Continuous edits are coalesced by an explicit edit session ending on blur/confirm/field change, with a short idle fallback; repeated arrow-key nudges form one history transaction.
- Configure `unplugin-auto-import` to generate the root `auto-imports.d.ts`; TypeScript includes it while Vue/Pinia remain ordinary transformed imports and package dependencies/externals.

## Risks / Trade-offs

- [The 1.0 API deliberately breaks 0.x integrations] → Publish a direct old-to-new API table and fail compile-time consumer checks for removed names.
- [Mount-scoped repository configuration is less dynamic] → Document Vue-key remounting and dynamic `getHeaders()` for token refresh, avoiding cross-tenant saves.
- [Rejecting multiple paginated tables removes a previously warning-only layout] → Surface the error in the designer before printing and explain how to split pages or disable pagination.
- [One-shot print overrides require a separate rendering path] → Thread the override through the existing preflight and print functions without mutating the preview store, and add a regression test.
- [Removing public serializers may affect advanced consumers] → `getTemplate()` and repositories provide the canonical save payload; the upgrade guide names the replacement.

## Migration Plan

1. Change public types and the component wrapper, then update consumers/tests so removed APIs cannot remain accidentally reachable.
2. Tighten template/repository/error/runtime behavior and add focused regression tests.
3. Complete pagination, summary, multi-selection, and history behavior.
4. Rewrite onboarding/API/upgrade documentation, set the package version to 1.0.0, and run full release verification.

Rollback requires returning to the prior 0.x package version; there is no document migration or dual API mode.

## Open Questions

None.
