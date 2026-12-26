<a href="https://coursework-app.pages.dev/"><img src="social-banner.jpg" width="100%" alt="Coursework — Your semester, organized." /></a>

<h1 align="center">Coursework</h1>
<p align="center"><strong>Your semester, organized.</strong><br>One place for courses, deadlines and everything in between.</p>

<p align="center"><a href="https://github.com/okkyuii/coursework/releases/tag/v1.0.0-rc.1"><img src="https://img.shields.io/badge/version-1.0.0%20RC.1-e83b59?style=flat" alt="Version 1.0.0 release candidate 1"></a> <img src="https://img.shields.io/badge/revision-05-98989f?style=flat" alt="Revision 5"> <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-616161?style=flat" alt="MIT code license"></a></p>

<p align="center"><a href="https://coursework-app.pages.dev/"><strong>Open Coursework ↗</strong></a> &nbsp;·&nbsp; <a href="https://github.com/okkyuii/coursework/releases">Releases</a> &nbsp;·&nbsp; <a href="CHANGELOG.md">History</a></p>

---

## Make room for what matters.

Coursework is an independent academic planner, originally UiTM SOW Hub. Organize your semester, follow upcoming assignments, and mark work complete without losing your place.

| | |
| :--- | :--- |
| **Your library** | Organize courses and schemes of work. |
| **Your schedule** | Browse weekly plans and deadlines, or search across assessments. |
| **Your progress** | Check off tasks and keep the next assessment in view. |
| **Your workspace** | Use guest mode or sign in with Google to save separately scoped progress. |
| **Your data** | Import, export or start fresh with a blank workspace. |

## Made for the screen you're on.

- **iPhone** — a floating, adaptive Liquid Glass tab bar and next-assessment accessory.
- **iPad** — responsive navigation, wider content shelves and comfortable touch targets.
- **Mac** — inset translucent sidebar, spacious shelves and a centered floating control.

The interface follows system appearance and respects reduced motion. Its design takes inspiration from iOS 26/27 Apple Music while keeping the original academic identity.

## Privacy by workspace.

Guest data stays in your browser. Signed-in workspaces use a dedicated Firebase Spark database with owner-only access rules. The Google provider and domain are verified; full live sign-in and cross-device sync testing is pending for the stable release.

[Privacy information](https://coursework-app.pages.dev/privacy.html) · [Authentication setup](AUTH-SETUP.md)

## Development

Serve the repository root using a static HTTP server.

```sh
node test-auth-sync.mjs
```

The deterministic tests cover account isolation, checkbox synchronization, validation and conflict handling. The production frontend is hosted on Cloudflare Pages; the old GitHub Pages deployment has been retired.

## Identity

<img src="coursework-icon-192.png" width="64" height="64" alt="Coursework app icon" />

Original notebook-and-checkmark icon. [App manifest](manifest.webmanifest) · [Share banner](social-banner.jpg)

---

<p align="center"><sub>Coursework · v1.0.0 RC.1 · Revision 05</sub></p>
<p align="center"><sub>Independent student project. Not affiliated with Apple or UiTM. Confirm academic dates with official sources.</sub></p>

Original code is licensed under the [MIT License](LICENSE). Third-party assets, course materials, personal data and branding are excluded.
