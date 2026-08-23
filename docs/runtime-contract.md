# Runtime contract and rollout

## Template document

`TemplateDocument` is the only persistence and runtime input. Its advanced JSON contract contains `schemaVersion: 2`, `id`, `meta`, `pageSettings`, and `pages[].elements`. Editor-only state such as selection, hover state, zoom, history, thumbnails, and preview caches is stripped before save or runtime use. Documents using another format marker or removed field aliases are rejected; no compatibility conversion is performed.

Use `validateTemplateDocument()` before accepting an external document, or `getTemplate()` to read the current validated editor document. A document with validation errors must not be previewed or printed as a successful render.

## Runtime data

Pass one JSON object through the exposed `setRuntimeData(data)` API. A binding path accepts `customer.name`, `items[0].sku`, and optional leading `@` syntax.

- `element.variable` resolves text, image URL, barcode, and QR-code values.
- `table.props.dataVariable` and `table.props.footerDataVariable` resolve row arrays. Column keys, widths, alignment, formatter descriptors, and all visual settings remain authored by the template and cannot be overwritten by runtime JSON.
- `multiLabel.props.dataVariable` resolves an array into the configured grid.
- Missing bindings render their token or an explicit missing-data message. Runtime never invents business rows or code values.
- The editor derives searchable binding paths from the current runtime object, including sampled array-item paths. Select a compatible element and choose a path to create an undoable binding.

## Print policy and geometry

Browser output emits the authored global paper size through `@page` CSS. Template margins define the printable safe area rather than CSS content padding: absolute coordinates remain full-sheet coordinates, and strict preflight blocks printable elements that cross that area.

`printPolicy.allowIncomplete` defaults to `false`. In the default strict mode, missing bound values or collections, empty printable images and machine codes, and safe-area violations block output. Set `allowIncomplete: true` only for intentionally incomplete stationery; print output remains blank rather than including authoring placeholders.

The native browser dialog and printer driver still control physical non-printable margins, scale, and headers/footers. Use the authored paper size, 100%/actual size, and disabled browser headers/footers when calibrating a target device.

## Authoring capabilities

- Starter catalog entries are independently authored sales, dispatch, label-sheet, and blank-page definitions. Creating one always generates new document, page, and element IDs.
- Templates can be exchanged through the `print-template-studio/template` JSON file envelope. Imports are size-limited, validated against the canonical document contract, and assigned a fresh document ID before they can be saved.
- Element presets are stored independently from templates. A preset contains only an element blueprint; inserting it creates a new current-page element.
- The property inspector supports common geometry, visibility, print state, lock state, typography, shape, image, machine-code, table, and multi-label properties. Locking prevents canvas and inspector mutation until the element is unlocked.
- Text supports wrapping, vertical writing, automatic height, complete typography and box styling. Image fit/position is static; a missing bound image remains an explicit placeholder.
- Barcodes and QR codes accept only authored presentation options and a bound content value. Their margin, colour, human-readable text, and error-correction settings are not runtime style inputs.
- Table columns support an explicit safe `valuePath`, a stable display key, alignment, width, and declarative `number`, `currency`, or `date` formatting. Design-row count and omission are `editorHints`, deliberately ignored by preview/print output.
- Multi-label cells use explicit `primaryPath`, `secondaryPath`, and `tertiaryPath` relative to each record. There is no implicit `title`/`name`/`code` fallback at runtime.
- Table transformations are declarative JSON only. Runtime supports constrained `sort` and `filterEquals` transforms; arbitrary JavaScript fields are rejected.
- Select multiple canvas elements with Shift, Ctrl, or Command click. Duplicate, z-order, alignment, and distribution use millimetre document coordinates, are stored as one undoable history transaction, skip locked elements, and clamp to the page unless the editor's overflow mode is enabled.

## Persistence adapters

`TemplateRepository` requires `list`, `get`, `save`, and `delete`; `create` and `clear` are optional. The default browser adapter stores canonical documents locally. `createRestTemplateRepository({ baseUrl, getHeaders })` uses `GET /templates`, `GET /templates/:id`, `PUT /templates/:id`, and `DELETE /templates/:id`; production callers supply authentication and authorization headers.

## Safety, release, and deferred work

- Arbitrary `customScript` execution is disabled at runtime. Supported declarative table transforms are `sort` and `filterEquals`; invalid transforms surface an error and do not fall back to mock data.
- Preview and browser print share `RuntimeDocument` and the same pagination result. Browser print mounts this renderer in an isolated iframe.
- Long-table fragments render the source page on the first page. Later fragments include the table and only elements marked `repeatPerPage`; shorter sibling tables are omitted rather than shown as empty placeholders.
- The print iframe waits for copied stylesheets, fonts, machine codes, and image assets before opening the native dialog. Asset failures block the action.
- PDF export, silent printing, cloud delivery, server rendering, and multi-user workflows are deliberately deferred from the first commercial release.
- Release checks: run `npm test`, `npm run test:performance`, `npm run build`, scan dependencies/licenses, and complete legal provenance review described in `commercial-independence-audit.md`.
