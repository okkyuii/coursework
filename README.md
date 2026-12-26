<a href="https://coursework-app.pages.dev/"><img src="social-banner.jpg" width="100%" alt="Coursework — Your semester, organized." /></a>

<h1 align="center">Coursework</h1>
<p align="center"><strong>Your semester, organized.</strong><br>An independent academic planner for students, originally known as UiTM SOW Hub.</p>
<p align="center"><img src="https://img.shields.io/badge/release-v1.0.0--rc.1-e83b59?style=flat" alt="Release candidate v1.0.0-rc.1"> <img src="https://img.shields.io/badge/revision-5-98989f?style=flat" alt="Revision 5"> <img src="https://img.shields.io/badge/hosting-Cloudflare%20Pages-f6821f?style=flat" alt="Cloudflare Pages"> <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT%20(code%20only)-616161?style=flat" alt="MIT code license"></a></p>
<p align="center"><a href="https://coursework-app.pages.dev/"><strong>Open Coursework</strong></a> · <a href="CHANGELOG.md">Revision history</a> · <a href="privacy.html">Privacy</a></p>

---

## Features

- Organize semesters, courses, schemes of work, assessments and deadlines.
- Browse weekly plans, a chronological assessment view, Library and Search.
- Check off completed assessments and track upcoming work, with a floating next-assessment accessory.
- Continue as a guest or use Google sign-in for your separately scoped private planner. The database is on Firebase Spark, with verified owner-only rules; live cross-device syncing is subject to final user sign-in testing.
- Import or export your planner; start blank or use an optional sanitized sample template.

## Designed for each screen

| Device | Experience |
| :--- | :--- |
| iPhone | Floating Liquid Glass tab bar and compact accessory, with scroll minimization. |
| iPad | Adaptive split navigation, touch-friendly controls and wider shelves. |
| Mac | Inset translucent sidebar, desktop content shelves and a centered floating control bar. |

The interface follows system light/dark appearance and respects reduced-motion preferences. The design is inspired by Apple Music's iOS 26/27 visual language; it uses original academic artwork and is unrelated to Apple or UiTM.

## App identity

<img src="coursework-icon-192.png" width="68" height="68" alt="Coursework app icon"> &nbsp; Original notebook-and-checkmark icon, with browser favicon, home screen icons, and a web manifest. [Share banner](social-banner.jpg) · [Manifest](manifest.webmanifest).

## Development

Serve the repository root via a static web server and run `node test-auth-sync.mjs` for deterministic account-isolation and checkbox-sync tests. See [authentication setup](AUTH-SETUP.md) for the Firebase schema, access rules, testing instructions and free-tier limits. Cloudflare Pages serves the site from this redesign branch; the legacy site is kept separate until launch is verified.

## License

Original code is licensed under the [MIT License](LICENSE). Third-party assets, course materials, personal data and branding are excluded. Coursework is an independent student project; confirm official deadlines and academic information with your lecturers.
