# Tasks

## 1. Browser preference and first paint

- [x] 1.1 Resolve System/Light/Dark before the app bundle paints, remove the fixed dark entry styles, and match the native scheme and page theme color. On a direct deep link, delay the bundle and inspect the first canvas for saved Light on a dark device, saved Dark on a light device, and a first visit in each device mode. Check the built `404.html` entry too.
- [x] 1.2 Mount the shared runtime theme owner above the router and align its storage key, normalization and defaults with startup. Add offline preference-resolution coverage for missing/invalid values, both explicit overrides, System on both device schemes, failed storage reads and failed writes; check that a failed write does not undo the current selection.
- [x] 1.3 Reconcile the runtime palette, native controls, browser theme color and Sonner on selection and live changes. With two tabs open, exercise Dark → System while the device is dark, flip the device light and dark, then pin Light and repeat: both selectors must agree on the preference, and only System may follow the device. Confirm a fresh browser profile is unaffected.

## 2. Light palette and existing surfaces

- [x] 2.1 Define the light canvas, card, raised/subtle, text, informational, status, focus and control colors. Make body/pane gradients and selection theme-aware. Inspect a settings form, input, card and sidebar in both palettes, verifying text, controls and focused states against their composited backgrounds; compare Dark with the existing UI.
- [x] 2.2 Replace dark-dependent literals in purchases, usage, sponsorships and product selection with semantic pairs. Inspect populated and expanded records, status indicators and links; open the product picker as both a dialog and drawer in each palette and verify its title and options are readable.
- [x] 2.3 Audit the remaining rendered routes, shared helpers and overlays against the design’s review map. Correct dark-dependent labels, fills and interaction states without recoloring brand assets. Exercise Help/CLI accordions, carousel fades, settings links, skeletons, onboarding, auth-required/not-found, warning/error feedback and a toast in both palettes.

## 3. Responsive selector and translations

- [x] 3.1 Add the compact radio-menu trigger beside each existing shell language picker, with a translated accessible name, checked preference and keyboard focus return. Supply translations in all 11 interface locale files and regenerate/check keys through `bun run lint`. Verify order, keyboard selection and the announced selected value, including System when it resolves to Dark.
- [x] 3.2 Verify the two placements: desktop sidebar expanded and collapsed, compact panel at 640–767px, mobile drawer at 320px, and inline header when navigation is absent. Use a long-label locale and Arabic; check controls and closing/focus behavior without overflow. Confirm hidden-control onboarding and headerless pages inherit the appearance without gaining a picker.

## 4. End-to-end acceptance

- [x] 4.1 Switch with an unsaved settings draft; confirm no reload, route change, form mutation or account-settings request. Change language, visit another route, reload and reopen the same origin; the selected preference must survive without appearing in the URL or depending on the signed-in account.
- [x] 4.2 Run `bun run lint` and `bun run rebuild`. With the built app, check both palettes against the spec’s contrast thresholds on representative text, controls, selected/hover states, keyboard focus and layered feedback. Confirm cold entry and palette transitions agree with the shell, dialogs and browser chrome.
