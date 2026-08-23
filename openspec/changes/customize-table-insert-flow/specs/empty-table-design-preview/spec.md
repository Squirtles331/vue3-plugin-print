## ADDED Requirements

### Requirement: Empty custom tables SHALL be represented without fake runtime rows
The system SHALL represent custom empty tables with explicit design-time structure metadata rather than by storing unrelated fake sample rows as table data.

#### Scenario: Store empty table structure
- **WHEN** a custom empty table is created
- **THEN** the system MUST persist the selected number of editable blank columns and the design-time row count separately from runtime sample data

### Requirement: Empty table rendering SHALL show structure when no data exists
The system SHALL render an empty table grid when a table has no sample data and no resolved runtime data, using the design-time row count and configured columns.

#### Scenario: Render empty custom table
- **WHEN** a custom table has no sample rows and no bound data
- **THEN** the canvas MUST render the configured number of empty rows and configured columns

#### Scenario: Render an empty table without configured columns
- **WHEN** an existing or imported table has an empty column configuration
- **THEN** the designer canvas, runtime preview, and final print MUST render five equal-width virtual columns using the design-time row count
- **AND** the virtual columns and structural rows MUST NOT be persisted to the template JSON

#### Scenario: Paginate a columnless empty table
- **WHEN** a columnless empty table's design-time rows exceed the available table body height
- **THEN** runtime preview and final print MUST paginate the structural rows using the existing table pagination policy

#### Scenario: Render data-bound placeholder rows
- **WHEN** a table has configured data bindings but no resolved runtime data
- **THEN** the canvas MUST render binding placeholders instead of fake product rows

### Requirement: Virtual empty-table columns SHALL remain presentation-only
The system SHALL use virtual columns only while no valid configured columns exist, and it SHALL keep those virtual cells non-editable so presentation fallback cannot create business data or column configuration.

#### Scenario: Configure the first real column
- **WHEN** the user adds the first configured column to a columnless table
- **THEN** the system MUST stop using the five-column fallback and render only the configured column structure

### Requirement: Canvas rendering SHALL not fall back to unrelated fake sample rows
The system MUST NOT render hard-coded fake product rows as the default visual fallback for empty tables.

#### Scenario: No fake product fallback
- **WHEN** a table has no sample data and no bound runtime rows
- **THEN** the canvas MUST avoid rendering unrelated built-in product example rows
