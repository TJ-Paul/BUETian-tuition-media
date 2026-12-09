# BUETian Tuition: front-end prototype

A tuition board run by BUET students, for BUET students. Guardians post directly, verified BUETians apply, and **nobody pays a media fee**.

This is a **front-end-only demo**. Every post, name, ID and message is made up. Data lives in your browser's `localStorage`. Nothing goes to a server.

## Run locally

It has no build step. Serve the folder with any static server:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Open **Settings → Pages**, set **Source: Deploy from a branch**, pick the `main` branch and `/ (root)`.
3. The site goes live at `https://<user>.github.io/<repo>/`.

The `.nojekyll` file tells Pages to serve the files as they are. All paths are relative and routing uses the URL hash (`#/tuitions`), so no extra Pages setup is needed.

## What you can explore

| Feature | Where |
|---|---|
| Media-fee calculator, how it works, FAQ | Home |
| Search, filters (class, medium, area, tutor preference, salary), sort, save | Tuitions |
| Post details, privacy note, copy link, report | Click any tuition card |
| Apply with note, expected salary, available days | **Apply** (as a tutor) |
| Post a tuition with live preview; relay mode for BUETians | Post a tuition |
| Demo personas: verified tutor, new (unverified) tutor, guardian | **Sign in** |
| Student verification flow (simulated moderator approval) | Sign in as *New BUETian* |
| Tutor dashboard: Applied → Shortlisted → Confirmed timeline, *Simulate reply*, fees saved, saved posts | Dashboard (tutor) |
| Guardian dashboard: shortlist, confirm, decline, change post status | Dashboard (guardian) |
| Chat that unlocks after shortlisting, with quick replies and auto-replies | Messages |
| Notifications | Bell icon |
| **Idea mode**: highlights features and explains them on hover or tap (off by default) | **Idea** button in the header |
| Reset all demo data | Top strip or footer |

## Structure

```
index.html          App shell (header, footer, modal and toast roots)
css/styles.css      Design system and all styles
js/data.js          Fictional demo data
js/app.js           Router, state, pages, Idea mode
assets/             Logo (mark and wordmark) and favicon, all SVG
```

## Credits

- Icons: [Lucide](https://lucide.dev) (ISC license), loaded from unpkg at version 0.475.0
- Fonts: [Geist](https://vercel.com/font) from Google Fonts

## Next steps (after approval)

- Backend and database: auth (BUET email OTP or ID review), posts, applications, messages
- Moderation queue for posts and verification
- Deploy on Vercel

---

An independent, student-run idea. Not affiliated with or endorsed by the university administration.
