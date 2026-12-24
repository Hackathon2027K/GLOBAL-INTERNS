<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Global Interns — UX & UI Guidelines

- **Confirmation Popup for Important / Destructive Actions:** Any important or destructive action — such as **Logout**, **Reject Partner**, **Delete**, or **Close Internship** — MUST open a confirmation popup modal card styled with **red/rose warning accents** (clear title, short consequence text, a neutral `Cancel` button, and a red confirm button) before executing the action. Never log out or reject immediately on a single click.
- **Dedicated Role Workspace Layouts:** All role dashboards (`/admin/dashboard`, `/intern/dashboard`, `/partner/dashboard`) must use a dedicated full-height **left-sidebar workspace layout** (brand logo returns to that workspace's Overview, plus **Back to Landing Page** and **Logout** pinned at the bottom) with the unified **Teal/Emerald + Warm Zinc** color theme rather than reusing the public landing page Navbar and Footer.
- **Semantic Alert Colors:** Never display errors or warnings in green/teal banners. Always use semantic alert styling (`AlertBanner`): **Emerald/Green (`success`)** or **Teal (`info`)** for normal/success feedback, **Amber/Yellow (`warning`)** for pending/caution states, and **Rose/Red (`danger`)** for errors, rejections, and failures.
- **Mobile Numbers Only:** Registration and profile phone inputs MUST accept **only mobile numbers** (validated via `libphonenumber-js/max` allowing `MOBILE` / `FIXED_LINE_OR_MOBILE` only — landlines, fixed-line, toll-free, and VoIP numbers must be rejected on both frontend and backend). Always label phone fields as **Mobile Number**.

