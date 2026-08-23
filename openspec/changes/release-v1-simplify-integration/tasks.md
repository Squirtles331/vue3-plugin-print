## 1. Public integration contract

- [x] 1.1 Replace `storageKey` with mount-scoped `storageNamespace` and stop globally registering internal UI primitives.
- [x] 1.2 Replace the exposed template methods with `loadTemplate` and `getTemplate`, and make `print(data)` one-shot.
- [x] 1.3 Remove redundant root template exports and update public declaration/packed-consumer assertions.

## 2. Canonical templates, repositories, and errors

- [x] 2.1 Remove legacy normalization reads, require exact canonical template fields, and add single-auto-table validation.
- [x] 2.2 Export `TemplateSummary`, enforce local/REST repository response contracts, and keep authentication headers dynamic.
- [x] 2.3 Add stable public error codes and route template, import, repository, runtime-data, preflight, and resource failures through the component error event.
- [x] 2.4 Replace local-only template-library and persistence copy with repository-neutral localized messages.

## 3. Print-table runtime

- [x] 3.1 Make table pagination account for all footer rows, retain merged groups, and render non-repeating footers only on the final fragment.
- [x] 3.2 Add `summaryFields` typing, validation, editing, and shared nested-path summary calculation with `qty`/`total` defaults.
- [x] 3.3 Add regression tests for one-shot print data, strict print-policy boundaries, pagination, and summaries.

## 4. Editor interactions and toolchain

- [x] 4.1 Add mixed/locked multi-selection feedback and a single-command skipped-lock batch-edit flow.
- [x] 4.2 Coalesce property focus sessions and repeated keyboard nudges, and route remaining inspector mutations through history commands.
- [x] 4.3 Generate and include `auto-imports.d.ts` in Vite development and build type checking.

## 5. Documentation and release verification

- [x] 5.1 Rewrite README, quick start, usage, API, repository, runtime, comparison, and print guidance around the simplified integration model.
- [x] 5.2 Set version 1.0.0, add upgrade/release notes, and remove user-facing v1/v2 terminology outside advanced JSON reference.
- [x] 5.3 Run type checking, lint, all tests, demo/library/docs builds, package checks, and packed-consumer verification.
