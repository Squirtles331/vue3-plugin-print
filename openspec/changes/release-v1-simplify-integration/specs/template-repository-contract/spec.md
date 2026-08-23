## ADDED Requirements

### Requirement: Repository wire contract
`TemplateRepository.list` SHALL return `TemplateSummary[]`, `get` and successful `save` SHALL return validated complete documents, `delete` SHALL be required, and `create`/`clear` SHALL remain optional.

#### Scenario: REST repository saves a template
- **WHEN** the adapter receives a successful `PUT /templates/:id` response
- **THEN** it validates and returns the full response document or rejects with a repository error

### Requirement: Repository-neutral UI
The template library and save/delete feedback SHALL use neutral wording that is accurate for both browser and custom repositories.

#### Scenario: Remote repository is configured
- **WHEN** the user opens, saves, or deletes a template
- **THEN** no message claims that the operation occurred locally or in the browser

### Requirement: Stable error channel
Import, template load, repository, runtime-data, print preflight, and print-resource failures SHALL emit the public error payload with a stable code and localized message.

#### Scenario: Repository list fails
- **WHEN** the active repository rejects `list()`
- **THEN** the component emits `REPOSITORY_FAILED` with scope `repository.list` and preserves the cause

### Requirement: Explicit persistence semantics
Templates SHALL enter the repository only after an explicit save action; local runtime test-data drafts MAY autosave independently and SHALL never enter template data.

#### Scenario: User edits a template
- **WHEN** the user changes the layout without pressing Save
- **THEN** the template remains dirty and no repository save is performed
