# Proposal

## Why

The settings app always opens dark, even when the device is set to light. People should be able to follow their device or choose what is easier to read without changing their Agent account settings.

## What Changes

- Offer an Appearance selector beside the shell’s language picker, with three mutually exclusive choices: **System**, **Light**, **Dark**. Default to System when there is no saved choice. This deliberately changes the first visit on light-configured devices; Dark retains the existing visual identity.
- Remember the choice in this browser, across routes, reloads and same-origin tabs. System follows device changes live; explicit choices take precedence. Switching does not navigate, save a form, or require sign-in.
- Apply the chosen appearance from the initial page background through settings, onboarding, errors, dialogs, drawers and notifications. Supply a complete branded light palette instead of inverting the dark one.
- Translate the selector and its accessible labels in every interface language.

## Capabilities

### New Capabilities

- `browser-appearance`: Browser-local appearance selection, resolution and consistent light/dark presentation throughout the web app.

### Modified Capabilities

None.

## Impact

Frontend only: the HTML entry point, React root, shared header, theme tokens, components with dark-specific colors, and interface translations. Reuse the installed theme and menu libraries. No API, account schema, route, or dependency changes; the external landing site and platform-managed install splash are outside this change.
