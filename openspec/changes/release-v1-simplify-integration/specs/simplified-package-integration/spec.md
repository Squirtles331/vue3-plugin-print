## ADDED Requirements

### Requirement: Primary integration avoids host-global internals
The package SHALL document named `PrintTemplateStudio` import as the primary integration and the default plugin SHALL register only the public studio component in the host Vue app.

#### Scenario: Host uses the default plugin
- **WHEN** an application installs the package plugin
- **THEN** `PrintTemplateStudio` is globally available and no `Pd*` internal component is registered

### Requirement: Mount-scoped storage configuration
The component SHALL expose `storageNamespace` instead of `storageKey`, and SHALL capture both the namespace and repository for the lifetime of a mounted instance.

#### Scenario: Tenant configuration changes
- **WHEN** a host needs to switch repository or namespace
- **THEN** documentation directs it to remount the component with a different Vue key

### Requirement: Reduced editor instance API
The public instance SHALL expose only `whenReady`, `loadTemplate`, `getTemplate`, `setRuntimeData`, and `print` for template/runtime operations.

#### Scenario: Host replaces a dirty template
- **WHEN** `loadTemplate` is called without `force` while the editor is dirty
- **THEN** the component confirms replacement and returns `null` if the user cancels

### Requirement: Controlled state is advanced
Primary documentation SHALL use one-way `runtimeData` and SHALL NOT require controlled template state.

#### Scenario: First-time integration
- **WHEN** a developer follows the quick start
- **THEN** they can mount the editor and print without creating or binding a template JSON ref
