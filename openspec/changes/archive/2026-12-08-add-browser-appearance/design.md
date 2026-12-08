# Design

## Context

`index.html` fixes `.dark`, sets dark inline backgrounds on both `html` and `body`, and advertises a dark browser theme color. `src/index.css` has a light `:root` and a `.dark` override, but both sets of raised/subtle surfaces are nearly black and the shared body gradient is unconditionally dark with `!important`. For example, the section `Card` paints `bg-surface-raised/88`, not the superficially light `--card`. Simply dropping `.dark` would pair dark text with dark cards.

`src/main.tsx` mounts a client-rendered Vite app; `next-themes` is installed and Sonner already consumes its theme context, but no provider wraps the router. `Header.tsx` has two language picker placements, not a single top toolbar. `BaseSettingsPage.tsx` explicitly hides the shell language picker on onboarding, and early loading and authentication failures can render without the header. There is no live capability spec for appearance.

## Goals / Non-Goals

- Keep one saved preference and one derived light/dark palette for the entire document, including content rendered into portals. A menu selection is a local display operation, not a settings mutation.
- Preserve the existing dark composition. Produce a light counterpart using the same hierarchy, typography, geometry and brand, not a parallel component tree.
- Do not change language routing, add a setting to onboarding, synchronize across devices, redesign the external landing site, or promise that an operating system’s installed-app splash follows browser storage. The static manifest colors are launch fallbacks, not the live page theme.

## Decisions

### Put a three-choice menu where Language already lives

Use one compact Appearance trigger adjacent to the existing language trigger at each of its two mutually exclusive placements. Show a monitor, sun or moon for the **preference**, with a translated accessible name including the choice. Open a labeled list of System, Light and Dark using the existing dropdown radio primitives and their checked indicator. Do not copy the language picker's navigate-on-change behavior. A cycle button hides the available choices; a three-label segmented strip would compete with the brand and navigation close button in a sidebar only 20rem wide. A menu needs space for the translated labels only while it is open.

| Shell state | Placement |
| --- | --- |
| Desktop, expanded | Beside Language in `SidebarBrand`. |
| Desktop, collapsed (4.25rem rail) | Expand the rail to reveal both controls. No duplicate trigger in the sticky header. |
| Compact (640–767px) or mobile (below 640px) | In the expanded compact panel or mobile drawer beside Language; leave the close control reachable. |
| No navigation, shell language picker visible | Beside the inline language picker in the header utility group. |
| Shell language picker intentionally hidden or header absent | Inherit the document appearance; no standalone control or onboarding step. |

### Resolve before React; use one owner after mount

Persist only `system`, `light` or `dark` in origin-local storage under `agent-web.appearance`. Never store the derived palette in place of `system`. Invalid, missing or unreadable preferences mean System; resolve System from `prefers-color-scheme: dark`, otherwise light. Unlike the UI language, appearance belongs in neither a URL nor account data. It should work before either is known.

In the HTML head, before styles paint, resolve the preference, set the root class and native `color-scheme`, and expose the matching initial canvas and page `theme-color`. Remove the fixed inline dark backgrounds. Include only the minimal light/dark canvas colors needed before the stylesheet arrives; keep them aligned with the final canvas. A React effect alone cannot cover the blank interval before the bundle executes, particularly on a cold deep link (`build` also copies the entry to `404.html`).

At mount, use the existing `next-themes` provider above the router, with class-based themes, System enabled and the same storage key/default. Reconcile startup with the same accepted values; do not let an unrecognized persisted string replace the bootstrapped class. Theme consumers read the preference for selection and the resolved palette for the page chrome. Let the provider own live system changes, tab storage events and selection; do not create a second runtime theme store or listener per component. If storage is unavailable, the appearance resolver still works and a selection can live in memory. Keep the early script and runtime consistent under both explicit overrides, not just when device and preference happen to match.

### Adapt colors by purpose, not by component or global inversion

Use a warm off-white canvas, light raised and subtle surfaces, dark ink for reading, and coral primary emphasis. Indigo/plum can remain in the background atmosphere at a light-appropriate intensity. Preserve brand swatches for artwork; give actionable coral or blue text its own contrast-tested role rather than darkening the logo or blindly translating every blue shade. Keep deliberate dark content regions only as self-contained foreground/background pairs. Buttons, focus, selected states and informational text need evaluation against the final composited surface, not isolated swatches.

| Area inspected | What needs attention |
| --- | --- |
| `src/index.css`, shared card/button, settings shell | Body and pane gradients, selection, raised/subtle surfaces, translucent fills, borders, shadows and focus rings. Fix defaults centrally first. |
| `ProductPickerDialog`, `PurchaseRecordCard`, `UsageRecordCard`, purchase/usage stats, sponsorships | White dialog/drawer titles, teal/purple dark fills, pale blue headings and refund/status colors. Check data-heavy and expanded states, not only empty cards. |
| Help and CLI pages, provider carousel, settings guides and copy controls | Repeated light-blue links and active styles, literal dark OKLCH panels and carousel edge fades; the shared link style in `src/lib/utils.ts` also assumes a dark background. |
| Onboarding, auth-required, not-found, warnings/errors, Radix/Vaul portals and Sonner | These bypass the normal page layout or layer above it. Inherit from the document and check outlines, overlay titles and feedback independently. |

This is a review map, not a blanket color substitution. Use existing semantic variables when they express the right role, and add paired values only for genuinely distinct roles. Audit remaining rendered classes, inline colors and assets for those same assumptions; do not recolor unrelated brand artwork.

## Risks / Trade-offs

- **Existing users on light devices will see a different default.** This is intentional: no prior explicit preference exists. Dark remains one selection away and survives reloads.
- **A plausible static screenshot can hide first-paint or contrast defects.** Delay the bundle in both override directions, inspect the canvas before React mounts, then check actual composited colors in the product picker, data pages and feedback overlays.
- **Navigation width and translation length vary.** Keep text inside the menu, use logical positioning, and exercise the 320px mobile drawer, compact panel, desktop rail, and long or RTL labels. Preserve focus and the draft underneath.

## Migration Plan

Deliver the palette, startup resolution and selector together; exposing the selector first would make an unfinished palette selectable. No data migration is needed. Rolling back the frontend restores the existing dark shell; the previous build ignores the appearance key and no account data needs restoring.
