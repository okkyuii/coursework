# SOW Hub · Redesign preview

A personal academic planner for organizing semesters, course outlines, assessments and completion progress. Independent student project, not an official UiTM system.

The redesigned experience adapts to desktop, tablet and mobile, with iOS 26/27 Music-inspired content shelves, system typography, automatic device light/dark appearance, accessible controls, and a floating Liquid Glass dock that minimizes on scroll. Start with a blank workspace or the optional sanitized sample, and always confirm official dates with lecturers.

- Create and edit semesters, courses and assessments.
- Filter by course/date/category; keep track of completed work.
- Export/import a backup; guest changes remain on the device.
- Google account sync is private per account once a dedicated Firebase project is configured.

[Open the latest redesign preview](https://sow-hub-redesign.sow-hub-app.pages.dev/) · [Revision history](CHANGELOG.md)

**Preview only:** Google sign-in will remain disabled while configuration is missing. See [authentication setup](AUTH-SETUP.md) for rules, setup and testing. This branch does not replace the existing GitHub Pages site.

## Local preview

Serve the repository root via any static HTTP server. Run `node test-auth-sync.mjs` to verify the account-sync adapter with mocked services.

## License

Original code is covered by the [MIT License](LICENSE). Third-party assets, course materials, personal data and branding are excluded.
