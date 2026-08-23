## ADDED Requirements

### Requirement: Canonical template input only
Every complete template input SHALL require numeric `schemaVersion: 2` and canonical field names, and SHALL reject legacy, missing, string-valued, or aliased shapes without conversion.

#### Scenario: Legacy-shaped template reaches a boundary
- **WHEN** a non-canonical template is imported, loaded through the component, or returned by a repository
- **THEN** the operation returns no document and reports structured validation issues

### Requirement: Schema terminology is developer-only
Normal UI and onboarding content SHALL describe invalid input as an unsupported template format and SHALL reserve `schemaVersion` details for advanced API/JSON reference.

#### Scenario: User imports an unsupported file
- **WHEN** import validation fails
- **THEN** the visible error explains that the template file is unsupported without mentioning v1 or v2

### Requirement: No public migration surface
The package SHALL NOT export a migration function, compatibility serializer, publish-ready helper, or schema-version constant.

#### Scenario: Consumer inspects root exports
- **WHEN** the 1.0 package is imported
- **THEN** only blank-template creation and template validation remain as low-level template helpers
