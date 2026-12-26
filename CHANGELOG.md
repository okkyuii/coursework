# Revision history

These are preview revisions on the redesign branch, not production releases. The original site remains unchanged. Google sign-in is disabled in previews until the dedicated Firebase provider is configured.

## Revision 4 — 26 December 2026

- Smoothed the glass dock's collapse/expand timing and navigation, sheet and toast transitions while preserving reduced-motion behavior.
- Refined the empty next-assessment calendar/check mark and the Apple Music-inspired palette.
- Appearance now follows the device's system light/dark mode and reacts to changes automatically, rather than retaining a manual preference.
- All existing planner functions and the private-account adapter remain intact. Google sign-in is still disabled in preview until provider setup is verified.
- [Latest preview](https://sow-hub-redesign.sow-hub-app.pages.dev/)

## Revision 3 — 26 December 2026

- Rebuilt the visual composition around iOS 26 Apple Music: black-first content surface, system typography, blue active controls, Library-style rows, course-art shelves and dedicated Search categories.
- Added an adaptive floating glass dock with next-assessment accessory, a collapsed active-tab/assessment/search arrangement, and smooth expansion on upward scroll, selection or focus.
- Kept independent guest workspaces, optional sanitized semester template, private-account adapter and reduced-motion accessibility.
- Improved search for courses without assessments, very small screen header behavior and dock behavior on viewport-height changes.
- [Archived preview](https://e2c13dbb.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/158723522664dd37a18b35df8feb9ff52c0d7fab)

## Revision 2 — 26 December 2026

- Reworked the preview into a compact macOS-style sidebar and toolbar, system typography and assessment groups.
- Refined filter controls, focus and mobile navigation; removed duplicated week labels.
- [Archived preview](https://ff384f65.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/cd6fb0621893efeee3cecfaa6effd8b1d775f89b)

## Revision 1 — 26 December 2026

- Restructured original planner into responsive views with a clean empty workspace and optional sanitized sample.
- Added custom semesters, safe workspace import/export, and an isolated per-account sync module with Firestore ownership rules.
- Preserved weekly and chronological assessment views, completion tracking, course editing and filters.
- [Archived preview](https://a0e2f46d.sow-hub-app.pages.dev/) · [Source](https://github.com/okkyuii/uitm-sow-hub/commit/f6eb2b91cab3499c0c2e53ad37ead7d18ee949e4)

Independent student project; verify coursework dates with official university sources.
