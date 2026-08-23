## ADDED Requirements

### Requirement: One-shot print data
`print(data)` SHALL use the supplied data only for that invocation and SHALL NOT change current preview data or later prints.

#### Scenario: Host prints a one-off order
- **WHEN** `print(orderB)` follows an editor preview using `orderA`
- **THEN** that print uses `orderB` and the editor remains on `orderA`

### Requirement: Strict policy boundary
`allowIncomplete` SHALL relax only incomplete runtime content and safe-area issues; it SHALL NOT bypass template validation, invalid authored properties, or print-resource failures.

#### Scenario: Invalid template with permissive policy
- **WHEN** printing an invalid template with `allowIncomplete: true`
- **THEN** printing remains blocked

### Requirement: Single auto-paginated table
An authored page SHALL contain at most one table whose automatic pagination is enabled.

#### Scenario: Page contains two automatic tables
- **WHEN** the template is validated
- **THEN** validation reports an error on that page before preview or print

### Requirement: Height-aware table fragments
Pagination SHALL account for the header and each visible footer row, keep merged row groups together, repeat headers, and place a non-repeated footer only on the last fragment.

#### Scenario: Footer repetition is disabled
- **WHEN** a table spans multiple fragments with `tfootRepeat: false`
- **THEN** footer rows appear only on the last fragment

### Requirement: Configurable summary paths
Table summaries SHALL calculate page and total quantity/amount from safe configured relative paths, defaulting to `qty` and `total`.

#### Scenario: Business fields use custom names
- **WHEN** `summaryFields` selects `quantity` and `lineAmount`
- **THEN** page and document tokens use those fields consistently in designer, preview, and print
