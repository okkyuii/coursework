# Coursework revision history

Version labels below describe actual development milestones retrospectively; they are not invented historical GitHub releases. The first public release candidate retains the original project history.

## v1.0.0-rc.3 · Revision 7 — 26 December 2026

- Aligned featured card heights and reserved space for the artwork so headlines, dates and buttons remain readable.
- Softened the empty-state accessory icon and reduced the unnecessary contrast of its tile in light and dark appearance.
- Wrapped long countdown labels and shortened only the home-card note preview; full assessment details remain available.
- No changes to account records, import format, Firebase configuration, or assessment dates.

## v1.0.0-rc.2 · Revision 6 — 26 December 2026

- Added a month-first calendar with a complete agenda, month navigation and a preserved weekly view. Confirmed and provisional dates are distinguished so no assessment is mistaken for a confirmed deadline.
- Strengthened workspace privacy: clear retained editor drafts and dynamic controls on account changes, prevent unfinished imports crossing account boundaries, and add browser frame protection.
- Refined repository presentation and added explicit ignore rules for local credentials and private backups.
- Preserved Google sign-in, the existing dedicated free-tier database, user workspaces and prior release history.
- [Coursework live address](https://coursework-app.pages.dev/)

## v1.0.0-rc.1 · Revision 5 — 26 December 2026

- Rebranded UiTM SOW Hub to **Coursework** and prepared `coursework-app.pages.dev` as its standalone free address.
- Responsive iPhone, iPad and Mac layouts: touch-specific pill sizes, compact iPhone dock, tablet split navigation, Mac inset glass sidebar and wide accessory bar. System light/dark appearance preserved.
- Rebuilt the Account sheet, added privacy information, and included original notebook/check branding, app icons, manifest and social preview banner.
- Configured Google sign-in on the dedicated Firebase Spark project with per-account Firestore rules; the provider, domain and synthetic access-rule checks were verified. Actual OAuth and cross-device live syncing still require a real browser round trip before stable release.
- [Coursework live address](https://coursework-app.pages.dev/)

## v0.3.0-beta.3 · Revision 4 — 26 December 2026

- Smoothed the glass dock's collapse/expand timing and navigation, sheet and toast transitions while preserving reduced-motion behavior.
- Refined the empty next-assessment calendar/check mark and the Apple Music-inspired palette.
- Appearance now follows the device's system light/dark mode and reacts to changes automatically, rather than retaining a manual preference.
- All existing planner functions and the private-account adapter remain intact. Google sign-in is still disabled in preview until provider setup is verified.
- [Archived preview](https://96df6e64.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/3de0823cfb277425ab2555613f6eb02025b7a8b7)

## v0.3.0-beta.2 · Revision 3 — 26 December 2026

- Rebuilt the visual composition around iOS 26 Apple Music: black-first content surface, system typography, blue active controls, Library-style rows, course-art shelves and dedicated Search categories.
- Added an adaptive floating glass dock with next-assessment accessory, a collapsed active-tab/assessment/search arrangement, and smooth expansion on upward scroll, selection or focus.
- Kept independent guest workspaces, optional sanitized semester template, private-account adapter and reduced-motion accessibility.
- Improved search for courses without assessments, very small screen header behavior and dock behavior on viewport-height changes.
- [Archived preview](https://e2c13dbb.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/158723522664dd37a18b35df8feb9ff52c0d7fab)

## v0.3.0-beta.1 · Revision 2 — 26 December 2026

- Reworked the preview into a compact macOS-style sidebar and toolbar, system typography and assessment groups.
- Refined filter controls, focus and mobile navigation; removed duplicated week labels.
- [Archived preview](https://ff384f65.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/cd6fb0621893efeee3cecfaa6effd8b1d775f89b)

## v0.2.0-alpha.1 · Revision 1 — 26 December 2026

- Restructured original planner into responsive views with a clean empty workspace and optional sanitized sample.
- Added custom semesters, safe workspace import/export, and an isolated per-account sync module with Firestore ownership rules.
- Preserved weekly and chronological assessment views, completion tracking, course editing and filters.
- [Archived preview](https://a0e2f46d.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/f6eb2b91cab3499c0c2e53ad37ead7d18ee949e4)

Independent student project; verify coursework dates with official university sources.

## v0.1.0-alpha.1 · Original planner

- Original independent UiTM SOW Hub, a static browser-based academic dashboard on GitHub Pages.
- [Original source milestone](https://github.com/okkyuii/uitm-sow-hub/commit/4c2f25bab3068ace025e0335a3ebca92894ab3b5)
