## ADDED Requirements

### Requirement: Multi-selection communicates mixed and locked state
The property panel SHALL show selection count, locked count, mixed values, and the number of locked elements skipped by a batch edit.

#### Scenario: Batch edit includes locked elements
- **WHEN** a shared property is changed for a mixed selection containing locked elements
- **THEN** eligible elements update in one command and the UI reports how many locked elements were skipped

### Requirement: Continuous edits form coherent history entries
Continuous changes to one property and repeated arrow-key nudges SHALL each form one undoable transaction that restores the state before the interaction.

#### Scenario: User holds an arrow key
- **WHEN** the selected elements move through repeated keydown events in one interaction
- **THEN** one Undo restores their original positions and one Redo reapplies the full movement

### Requirement: Every mutation uses command history
Property actions, z-order actions, and batch operations SHALL mutate editor documents only through undoable commands.

#### Scenario: User changes z-order from the inspector
- **WHEN** the action completes
- **THEN** the header and history panel offer a correctly labelled Undo entry
