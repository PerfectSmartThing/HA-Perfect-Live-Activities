# Changelog

## 0.3.0 — Native Sidebar Configuration

- Added a native Home Assistant sidebar panel for creating, editing, and deleting Live Activity rules.
- Reused the existing visual rule editor inside the panel; no Lovelace dashboard card or resource registration is required.
- Kept the Lovelace card available as an optional dashboard interface.
- Registered the panel through Home Assistant's custom panel integration and remove it when the config entry unloads.
- Updated installation and first-activity instructions in English and Thai.
- Passed Python compilation and JavaScript syntax checks; live Home Assistant end-to-end testing is still required.

## 0.2.0 — Developer Preview

- Added a repeatable Data Builder for entity state, entity attribute, static text, and advanced template elements.
- Added Area and Device scoped entity pickers for trigger, data elements, and progress source.
- Added active activity refreshes when watched data entities change.
- Added a visual preview and configurable appearance fields.
- Added Thai documentation in `README_TH.md`.
- Hardened the fallback message when the trigger entity is unavailable.

> This release has passed basic syntax checks but has not yet received full end-to-end testing on a live Home Assistant installation.
