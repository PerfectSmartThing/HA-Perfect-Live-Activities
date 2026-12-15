# Perfect Live Activities for Home Assistant

[ภาษาไทย](README_TH.md) | **English**

Bring Home Assistant entities to your iPhone Live Activities and Android Live Updates.

> **Developer Preview — v0.2.0.** This is an early release for testing. It has passed basic source/syntax checks, but has not yet been validated across real Home Assistant installations and mobile devices. Do not rely on it for critical alerts.

## What it does

Perfect Live Activities is a Home Assistant custom integration with a Lovelace card for creating mobile Live Activities and Live Updates from entity state changes.

### Features in this preview

- Configure activity rules from a Lovelace card; no YAML rule configuration is required.
- Start an activity when a selected entity reaches a configured state.
- Clear the activity when the entity reaches an optional end state.
- Build the activity message from multiple data elements:
  - Entity state
  - Entity attribute
  - Static text
  - Advanced Home Assistant template
- Select entities with Area and Device scoped pickers.
- Refresh an active activity when a watched data entity changes.
- Optional progress from a numeric entity.
- Native chronometer support using a time reference.
- Configure supported notification appearance options such as icon and colors.

## Requirements

- Home Assistant Core **2026.7.0 or newer**.
- Home Assistant Companion App.
- iOS **17.2 or newer** for iPhone Live Activities.
- Android **16 or newer** for Android Live Updates.
- A working Companion App notification setup. A reachable remote Home Assistant URL is recommended so the mobile app can complete its Live Activity setup when away from home.

Platform support and rendering are controlled partly by the Home Assistant Companion App and the mobile operating system.

## Installation with HACS

This repository is intended to be installed as a **HACS custom repository** during the developer-preview phase.

1. In Home Assistant, open **HACS**.
2. Open the three-dot menu and choose **Custom repositories**.
3. Add `https://github.com/perfect-smart-thing/ha-perfect-live-activities`.
4. Select **Integration** as the category and add the repository.
5. Find **Perfect Live Activities** in HACS and download it.
6. Restart Home Assistant.
7. Go to **Settings → Devices & services → Add integration**.
8. Search for **Perfect Live Activities** and add it.
9. Add the dashboard resource if it is not registered automatically:
   - URL: `/perfect_live_activities/perfect-live-activities-card.js`
   - Resource type: **JavaScript module**
10. Add a Manual card to a dashboard:

```yaml
type: custom:perfect-live-activities-card
```

> HACS custom repositories are different from inclusion in the official HACS default store. This project is not claiming official-store listing.

## First activity

1. Open the dashboard containing the Perfect Live Activities card.
2. Select an Area and/or Device, then choose the trigger entity.
3. Set the state that starts the activity (for example, `on`).
4. Optionally set an end state (for example, `off`).
5. Enter one or more Companion App notify services, for example `notify.mobile_app_iphone`.
6. Add optional data elements and appearance settings.
7. Save the activity rule.
8. Change the trigger entity to the configured start state to test it.

The activity uses a notification `tag` to identify updates to the same activity. Use a unique tag for each activity rule.

## Important platform limitations

- The Companion App renders the native Live Activity / Live Update interface. This integration sends supported notification fields; it does not create arbitrary native SwiftUI layouts or custom Dynamic Island compositions.
- The current notification API does not provide arbitrary photo placement in the native activity.
- Data Builder elements are combined into the notification message. They are not independently positioned native UI fields.
- The Lovelace preview is an approximation, not a pixel-accurate preview of iOS or Android rendering.
- Avoid frequent state changes that would generate excessive notifications. Use the native chronometer for a ticking timer rather than sending an update every second.
- The current preview expects a `notify.mobile_app_*` service. Other notification platforms are not supported by this integration.

## Known preview limitations

- The rule editor and integration have not yet received end-to-end runtime testing on a real Home Assistant installation.
- The trigger starts on a state transition into the configured start state. If the entity is already in that state when the integration loads, the activity is not automatically started until a later transition.
- An end state is optional. If none is configured, the activity remains active until it is cleared by another mechanism or the rule is deleted.
- The progress field expects a numeric value and a positive maximum.

Please report reproducible issues with Home Assistant version, Companion App version, mobile OS version, relevant entity states, and logs. Remove tokens, private URLs, and personal information before sharing logs.

## Development checks

From the repository root:

```bash
python -m compileall -q custom_components/perfect_live_activities
node --check custom_components/perfect_live_activities/www/perfect-live-activities-card.js
```

These checks verify syntax only; they do not replace testing on a real Home Assistant instance and mobile device.

## License

MIT. See [LICENSE](LICENSE).
