# Browser appearance

## Purpose

Let people use the Agent web app in a readable light or dark appearance, following their device or remembering a choice in their browser.

## ADDED Requirements

### Requirement: Choose appearance beside language

Where the shell offers its language picker, it SHALL also offer a localized, keyboard-operable Appearance selector beside it with exactly one checked choice from System, Light and Dark, in that order. Changing appearance SHALL take effect immediately without navigating or changing form state.

#### Scenario: Find the control across layouts
- **WHEN** a person opens the expanded desktop sidebar, opens compact or mobile navigation, or uses a header with a language picker and no navigation
- **THEN** Appearance is available beside Language without clipping either control or obstructing the close button
- **AND** expanding a collapsed rail gives access without needing a second selector in the rail

#### Scenario: Choose with a keyboard
- **WHEN** a person opens Appearance with the keyboard while editing an unsaved setting and selects Light
- **THEN** the app displays the light appearance, the menu closes and focus returns to its trigger without changing the route, language or draft
- **AND** on reopening, Light is the only checked option; the control name, options and selected state are available to assistive technology in the interface language

### Requirement: Resolve the selected preference

With no valid browser preference the app SHALL select System. System SHALL follow the browser’s current color-scheme preference and update live; in the absence of a dark preference it SHALL display light. Light and Dark SHALL override device changes until another option is selected.

#### Scenario: Follow the device without changing the choice
- **WHEN** a first-time visitor opens the app with a light device preference and the device later switches to dark
- **THEN** the app initially displays light, then dark without reloading, and System remains checked throughout

#### Scenario: Override and resume following
- **WHEN** a person selects Dark on a light device, or Light on a dark device, and the device preference subsequently changes
- **THEN** the explicit choice stays checked and determines the displayed palette
- **AND** selecting System immediately uses the current device preference and follows subsequent changes

### Requirement: Remember appearance locally

The app SHALL retain the preference for this origin in the browser, independent of account, chat, language and route. Other open tabs of the same origin and browser storage context SHALL reflect a saved change without reloading. The selector SHALL NOT send the preference to the backend or put it in a link.

#### Scenario: A local choice travels across app pages, not devices
- **WHEN** a person selects Light, visits another settings route or language, and later reopens this origin in the same browser profile
- **THEN** Light is still selected, including if another Agent account uses the same browser profile
- **AND** a separate browser profile without a saved preference starts in System

#### Scenario: Two tabs share the preference
- **WHEN** one tab changes the preference from Dark to System while a second tab of the same origin is open
- **THEN** both tabs show System selected and display the current device appearance, even if the device is already dark

#### Scenario: Preference cannot be restored or saved
- **WHEN** the saved preference is missing, unrecognized or unreadable at startup
- **THEN** appearance resolves as System rather than applying an unknown theme
- **WHEN** saving a new choice is refused by the browser
- **THEN** the choice still applies during the current page session without requiring persistence

### Requirement: Apply the appearance from first paint

The app SHALL show the resolved canvas from its first app-controlled paint on direct entry and reload. Loading, headerless and locked screens, native controls and browser chrome that supports page theme colors SHALL agree with the resolved appearance without waiting for account data.

#### Scenario: Cold load against the device preference
- **WHEN** a saved Light visitor on a dark device, or a saved Dark visitor on a light device, opens a deep link while the application bundle is delayed
- **THEN** the initial canvas, loading view and rendered content use the saved appearance without flashing the opposite palette

#### Scenario: No selector on the current screen
- **WHEN** the person lands on onboarding with shell language controls hidden, an authentication error, or a not-found page
- **THEN** the resolved appearance applies without requiring a second picker or an authenticated settings response

### Requirement: Readable presentation in both palettes

Each app-owned screen and overlay SHALL preserve readable content, visible interactive states and the Agent brand in Light and Dark. Normal text SHALL have at least 4.5:1 contrast, large text at least 3:1, and visual indicators necessary to identify active controls, state and keyboard focus at least 3:1 against adjacent colors. Logos and inactive controls are exempt from these contrast thresholds.

#### Scenario: Follow a purchase through a layered view
- **WHEN** the person opens Purchases and its product picker in either theme, as a desktop dialog or mobile drawer
- **THEN** card text, prices, links, dialog titles and focused controls remain distinguishable on their actual surfaces, including hover and selected states

#### Scenario: Feedback is readable outside the page content
- **WHEN** a warning, error, dropdown or notification is visible in either appearance
- **THEN** its labels, feedback and interactive indicators meet the same contrast requirements as the underlying page
