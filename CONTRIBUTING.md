# Contribute to Coursework

Coursework is an independent student planner. Contributions that make it easier to use, more accessible, or more dependable are welcome.

## Before starting

- Search existing issues to avoid duplicating work.
- For a substantial redesign or new feature, open a feature request first so we can agree on the direction.
- Use a fresh branch and keep each pull request focused on one meaningful improvement.

## Develop and test

Serve the repository root with a local static server. For example, with Python installed:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. Use guest mode and fictional course data for development. Do not use another person's Google account.

```sh
node test-auth-sync.mjs
node test-calendar.mjs
```

These are deterministic tests covering the workspace adapter and calendar logic, not a substitute for signed-in or real-device browser testing. For visual changes, check narrow phone, tablet and desktop widths in light and dark appearance, and respect reduced-motion preferences.

## Report issues safely

Include your browser and device type, expected behavior, actual behavior, and steps to reproduce using **fictional data**.

Before attaching screenshots or recordings, hide names, emails, course notes, private deadlines, account identifiers, and any unrelated browser content. Never attach backups, credentials, authentication tokens, or real student records.

For suspected security vulnerabilities, use GitHub's private vulnerability-reporting option if it is available in the repository's Security tab. Do not publish sensitive details in a public issue.

## Pull requests

Describe the problem solved, what changed, and the checks performed. For UI changes, include non-identifying before/after screenshots when useful. Only claim tests actually executed.

Contributions to original code are covered by the repository's [MIT license](LICENSE). Do not add third-party artwork or course materials without permission.
