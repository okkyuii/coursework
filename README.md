<a href="https://coursework-app.pages.dev/"><img src="social-banner.jpg" width="100%" alt="Coursework — Your semester, organized." /></a>

<p align="center"><img src="coursework-icon-192.png" width="72" height="72" alt="" /></p>
<h1 align="center">Coursework</h1>
<p align="center"><strong>Your semester, organized.</strong><br>Courses, deadlines and progress. All in one place.</p>

<p align="center"><a href="https://coursework-app.pages.dev/"><strong>Open Coursework ↗</strong></a> &nbsp;·&nbsp; <a href="https://github.com/okkyuii/coursework/releases">Releases</a> &nbsp;·&nbsp; <a href="CHANGELOG.md">What's new</a></p>

<p align="center"><a href="https://github.com/okkyuii/coursework/releases/tag/v1.0.0-rc.3"><img src="https://img.shields.io/badge/version-1.0.0%20RC.3-e83b59?style=flat" alt="Version 1.0.0 RC.3"></a> <img src="https://img.shields.io/badge/revision-07-98989f?style=flat" alt="Revision 7"> <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-616161?style=flat" alt="MIT code license"></a></p>

---

## Make room for what matters.

Coursework is an independent academic planner, originally UiTM SOW Hub. See your entire semester at a glance, stay on top of your next deadline, and keep your progress wherever you study.

| | |
| :--- | :--- |
| **Calendar** | A month-at-a-glance planner, complete dated agenda and clearly labeled dates to confirm. |
| **Library** | Keep your courses and schemes of work together. |
| **Tasks** | See assessments, track completion and focus on what comes next. |
| **Search** | Find coursework by course, title or assessment category. |
| **Account** | Sign in with Google for a private workspace, or continue as a guest. |

## Designed around your device.

**iPhone** — adaptive floating navigation and a next-assessment accessory.

**iPad** — wider content shelves, spacious touch controls and an adaptive sidebar.

**Mac** — inset translucent sidebar and a wider floating control bar.

Light and dark appearance follow your system. Reduced-motion preferences are respected. Inspired by Apple Music, with an original academic identity.

## Private by design.

Guest progress stays in your browser. Google-signed-in workspaces use a dedicated Firebase Spark database with owner-only access rules. Signing out or switching accounts clears previous drafts; backup imports are scoped to the originating workspace.

[Privacy information](https://coursework-app.pages.dev/privacy.html) · [Authentication setup](AUTH-SETUP.md)

## Development

A static HTML, CSS and JavaScript app, hosted on Cloudflare Pages. Serve the repository root with a static HTTP server, or run the deterministic account synchronization checks:

```sh
node test-auth-sync.mjs
```

The repository preserves its original development history. See [the changelog](CHANGELOG.md) for actual milestones, previews and release notes.

---

<p align="center"><sub>Coursework · v1.0.0 RC.3 · Revision 07</sub></p>
<p align="center"><sub>Independent student project. Not affiliated with Apple or UiTM.<br>Confirm assessment dates with official academic sources.</sub></p>

Original code is licensed under the [MIT License](LICENSE). Third-party assets, course materials, personal data and branding are excluded.
