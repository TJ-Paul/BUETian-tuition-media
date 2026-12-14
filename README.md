# BUETian Tuition: front-end prototype

A tuition board run by BUET students, for BUET students. Guardians post directly, verified BUETians apply, and **nobody pays a media fee**.

This is a **front-end-only demo**. Every post, name, ID and message is made up. Data lives in your browser's `localStorage`. Nothing goes to a server.

**Live demo:** [tj-paul.github.io/BUETian-tuition-media](https://tj-paul.github.io/BUETian-tuition-media/)

New here? Open the live demo and tap **See everything this app can do** for the full feature guide, or go straight to the [guide page](https://tj-paul.github.io/BUETian-tuition-media/#/guide).

## Run locally

It has no build step. Serve the folder with any static server:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Before you commit

```bash
python3 tools/version-assets.py
```

This stamps the CSS and JS links in `index.html` with a hash of each file, so visitors always get the latest version after a change.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Open **Settings → Pages**, set **Source: Deploy from a branch**, pick the `main` branch and `/ (root)`.
3. The site goes live at `https://<user>.github.io/<repo>/`.

The `.nojekyll` file tells Pages to serve the files as they are. All paths are relative and routing uses the URL hash (`#/tuitions`), so no extra Pages setup is needed.

## What you can explore

| Feature | Where |
|---|---|
| **Full guide**: every feature explained, with a one-tap *Copy guide* to paste into Claude for a detailed breakdown | Glowing button on the welcome screen and Home, or `#/guide` |
| Clear home: headline, search, shortcuts | Home |
| Media-fee calculator, comparison, how it works, FAQ, relay prompt | How it works (link on Home, footer) |
| Search, filters (class, medium, area, tutor preference, salary), sort, save | Tuitions |
| Post details, privacy note, copy link, report | Click any tuition card |
| Apply with note, expected salary, available days | **Apply** (as a tutor) |
| Post a tuition with live preview; relay mode for BUETians | Post a tuition |
| **Find tutors**: browse verified BUETians who advertise themselves; filter by subject, class, area, tutor gender, budget, availability; save tutors | Find tutors (Explore tab on phones) |
| **Tutor ads**: tutors build a printed-poster self-advertisement (one shared style) with subjects per level and online/offline, areas, admission results, academics, experience, how students benefit, payment terms, online batch minimum and open slots — with a live preview | Tutor → **+** → *Advertise yourself*, or Profile → About → *Edit my ad* |
| Tutor ad page: poster, Overview / Record / Reviews / Q&A tabs, **Interested** (like a reaction), public Q&A the tutor answers, request directly | Tap any tutor; posters also fill the Tutors feed in Explore |
| Ad insights for tutors: views, interested, questions | Profile → About, and on your own ad |
| Direct request → tutor accepts → guardian hires; chat opens on accept, hire adds the tuition to both profiles | **Request** on a tutor profile; **Requests** tab in the tutor dashboard; **Tutors you requested** in the guardian dashboard |
| Profile tabs — tutor: Tuitions · Activity (with past and relayed tuitions) · About; guardian: Tutors · Activity · Posts · About. Listing, availability, bio and reviews live in About | Me / Profile |
| **Shared class log**: one record per tuition. Either side marks a class, the other confirms or flags it; payments show who marked them; notifications on both sides | Profile → Tuitions / Tutors (try Tutor and Guardian on *HSC 1st year — Higher Math*) |
| First-visit role picker: Tutor, New BUETian, Guardian or Just looking | Shown when the link is opened |
| Instant role switch, no reload | Role button in the top-right |
| Student verification flow (simulated moderator approval) | Sign in as *New BUETian* |
| Tutor dashboard: Applied → Shortlisted → Confirmed timeline, *Simulate reply*, fees saved, saved posts | Dashboard (tutor) |
| Guardian dashboard: shortlist, confirm, decline, change post status | Dashboard (guardian) |
| Chat that unlocks after shortlisting, with quick replies and auto-replies | Messages |
| Notifications | Bell icon |
| **Profile**: active tuitions with a one-tap class log, monthly payment tracking, activity heatmap and streak, earnings chart, past tuitions, badges, reviews, tuitions you shared, availability toggle, edit profile | Profile (tutor) |
| **Profile**: your tutors, classes held, payments, tutor ratings, posting history | Profile (guardian) |
| Quick search and one-tap filter chips | Home |
| Search alerts: save a search on the board, get notified when a new post matches | the bell on Search — saves the current search, or opens your saved alerts when you're not searching |
| Role menu: switch role, profile, dashboard, messages, reset | Role button in the top-right |
| **Bangla**: the whole interface in English or Bangla, with bilingual key headings | **বাং / EN** button in the header |
| **Dark mode**: a chalkboard theme, remembered on the device | Account menu → *Dark mode* |
| **Idea mode**: highlights features and explains them on hover or tap (off by default) | **Idea** button in the header |
| Reset all demo data | Role menu or footer |
| **Explore**: one tuition or tutor per screen, swipe up for the next (arrow keys on desktop); save, share, details and Apply/Request right on the card | Explore (centre tab on phones) |
| **Search**: full lists of tuitions and tutors with every filter; starts empty until you type or pick a filter | Search icon (top bar on phones, sidebar on laptops) |
| Phone layout: bottom tabs Home · Explore · Me; Search, + (post), Inbox and notifications in the top bar; filters as a bottom sheet; inbox → conversation | Any screen under 860px |
| Laptop layout: left sidebar with labels (wide screens) or icons only (smaller laptops); account and notifications open beside it | Any screen over 860px |

## Structure

```
index.html          App shell (header, footer, modal and toast roots)
css/styles.css      Design system and all styles
js/data.js          Fictional demo data
js/app.js           Router, state, pages, Idea mode
js/guide.js         The full feature guide text (edit this when features change)
assets/             Logo (mark and wordmark) and favicon, all SVG
tools/              version-assets.py: stamps CSS/JS links with content hashes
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
