/*
 * The full feature guide, shown on #/guide and copied as plain text.
 * Lines: "# " title, "## " section, "### " sub-heading, "- " bullet, anything else a paragraph.
 */
window.GUIDE_TEXT = `# BUETian Tuition — the complete guide

BUETian Tuition is a tuition platform run by BUET students, for BUET students. Guardians find tutors and tutors find tuitions directly — with zero media fee. This page explains every feature in the current demo, so you can understand the whole idea before (or while) trying it.

## 1. Why it exists
- Typical tuition medias take 50–60% of a tutor's first month's salary. Here the fee is ৳0 — not now, not later.
- Only verified BUET students can tutor or apply, so guardians get trusted tutors and fewer random calls.
- Offers a BUETian can't take are usually lost or go back to a paid media. Here they can be "relayed" to another BUETian.
- Phone numbers and exact addresses stay hidden until both sides confirm, which keeps everyone safer.
- The platform only connects people. Salary is paid directly from guardian to tutor.

## 2. This is a demo
- It is a front-end prototype. Every name, post, rank, school, message and number is fictional.
- Nothing goes to a server. Everything you do is saved only in your own browser, and "Reset demo data" restores the original state.
- In the real version, accounts, verification, moderation and data would live on a server (planned: Vercel + a database).

## 3. Roles you can play
When you open the link, you're asked who you want to be, and you start on Home. You can switch any time from the account button (top-right on phones, bottom of the sidebar on laptops) — instantly, without reloading; switching also takes you back to Home.
- Tutor: a verified BUET student (Rafid A., CSE ’21) with applications, requests, active tuitions, earnings, reviews and his own ad.
- New BUETian: not verified yet, to try the student-verification flow.
- Guardian: a parent (Mrs. L. Haque) with tuition posts, applicants, hired tutors and requests.
- Just looking: browse as a visitor without an account.

## 4. Getting around
- Phones: a bottom bar with Home, Explore, Inbox and Me. The top bar holds the language button, Idea mode, + (post something), notifications and your account. Search starts from the Home search bar; the filter button beside it opens every filter at once.
- Laptops: a left sidebar with Home, Explore, Search, Post a tuition, Dashboard, Messages and Profile. On smaller laptops it shrinks to icons only.
- Language (বাং / EN button): switches the whole interface between English and Bangla. People's own words, like tuition titles, names and notes, stay as written. Key headings also carry a second line in the other language.
- Dark mode (in your account menu): a chalkboard theme, deep green-black with chalk-white text. Your choice is remembered on this device.
- Idea mode (bulb button): turns on highlights that explain what each button and feature does. Off by default, so the app stays clean.
- Notifications (bell): shortlists, new applicants, requests, questions, class confirmations, payments and matching new tuitions.

## 5. Home
- A clean start on graph paper with a few study doodles: the headline, one search bar and a glowing button to this guide.
- On your first visit, the page dims and lights up Explore with a one-line note (Explore or Skip). It appears once per device.
- Guardians search tutors directly from the same bar.
- Until you first open Explore, the Explore tab bounces gently with a note pointing to it. "How it works" (fee calculator, comparison with typical medias, steps and FAQ) is in the footer of the guide and How it works pages.

## 6. Explore — swipe like Reels
- One card per screen. Swipe up for the next one (arrow keys on a laptop). A counter shows where you are.
- Two feeds: Tuitions and Tutors. Guardians only see the Tutors feed.
- Tuition cards show class, medium, salary, area, schedule, tutor preference, subjects and a note — with Apply right on the card.
- Tutor cards show the tutor's own advertisement poster, with Interested, Save, Share and Request.
- Your place in the feed is kept when you save, apply, request or switch roles.

## 7. Search — full lists with filters
- Search starts empty and calm. Results appear as soon as you type, tap a shortcut, or set a filter.
### Tuitions (for tutors and visitors)
- Search by subject, class, area, institution or notes.
- Filters: class level, medium (Bangla / English version / English medium), area, tutor preference (male / female / any), minimum salary, open posts only, saved only.
- Sort (inside Filters): newest, highest salary, or fewest applicants (better chances).
- Save posts with the bookmark.
- Alert me (bell): while searching, tap it to save the search — new matches arrive as notifications. Not searching? Tap it to see and manage your saved alerts. A small number shows how many you have.
### Tutors (for everyone, and the only Search for guardians)
- Search by name, subject, department, area or class.
- Filters: subject, class level, area, online/offline classes, tutor gender, budget, available now, saved only.
- Sort (inside Filters): best rated, most experienced or lowest rate.

## 8. Tuition posts
- Each post has: class, medium, institution, subjects, area and landmark, days per week, time, salary (range or negotiable), tutor preference, student gender, start date and notes.
- Status: Open, Temporarily booked (a tutor is on trial; backups can still apply) or Booked.
- Every post looks like a printed flyer, with a dashed tear-off strip that holds the Apply button.
- Relayed posts are shared by a BUETian who couldn't take the tuition.
- The details view also has Copy link (to share in groups) and Report (for fake posts or anyone asking for a fee).
- Privacy: the exact address and phone number are never on the post.

## 9. For tutors: finding and getting tuitions
- Verification first: student ID, department and ID card photo, reviewed by a moderator (simulated in the demo). Unverified accounts can browse but not apply.
- Apply in one step: a short note, expected salary, start date and available days. Your verified profile goes with it.
- Track every application: Applied → Shortlisted → Confirmed (or Not selected / Withdrawn). Chat opens once you're shortlisted; contact details unlock once you're confirmed.
- Direct requests: guardians can pick you from your ad. Accept or decline from the Requests tab of your dashboard.
- Demo helpers: "Simulate reply" and "Simulate hire" move things forward so you can see every stage.

## 10. For tutors: advertise yourself (tutor ads)
Instead of designing a poster and posting it on Facebook, tutors build one here and guardians find it in Explore and Search.
- One poster style for everyone (Print), so guardians compare tutors rather than designs.
- A headline (the big text on the poster).
- What you teach: one row per level (Class 1–5, 6–8, SSC, HSC, O/A Level, Admission) with subjects and Online / Offline / Both.
- Preferred areas for offline classes, and open slots (at zero you show as fully booked).
- Payment: a monthly range plus a note (for example "negotiable by subjects, distance and number of students"), and a minimum group size for online batches.
- Who you prefer to teach (for example HSC ’26 and ’27).
- Results: admission merit positions, SSC/HSC results with school and college, scholarships.
- Experience, and how students will benefit.
- Live preview while you type, then Publish. Your phone number is never shown.
- Insights: views, guardians who tapped Interested, and questions — visible on your Profile and on your ad.

## 11. For guardians: finding a tutor
- Post a tuition: class, subjects, area, schedule, salary and preferences, with a live preview of exactly what tutors will see. Free.
- Or pick a tutor yourself from Explore or Search.
- A tutor's page shows their poster, rating, tuitions taken and reply time, plus tabs: Overview (about, how students benefit, teaching plan, payment, areas and free days), Record (admission results, academics, experience, verification), Reviews and Q&A.
- Interested: like a reaction on a post — lets the tutor know without committing.
- Q&A: ask a question in public, like a comment; the tutor answers there so every guardian can read it.
- Request: send your child's class, subjects, days, area, an offer and a message. The tutor accepts or declines; when they accept, chat opens; then you Hire.
- Review applicants on your own posts: shortlist (unlocks chat), confirm (books the tutor and politely declines the rest), or decline. Change a post's status any time.

## 12. Messages
- Inbox of conversations, each tied to a tuition or a direct request.
- Chat opens only after shortlisting or accepting a request — no cold calls.
- One-tap quick replies for common questions. In the demo, the other side replies automatically.

## 13. Dashboard
- Tutor: Requests, Active, Confirmed, Saved and Past applications, plus "fees saved" — what a typical media would have taken.
- Guardian: your posts with their applicants (tap a post to expand), and the tutors you requested with their status (Waiting, Interested, Hired).

## 14. Profile — your home base
### Tutor
- Tuitions: one tile per active tuition, showing this month's classes and payment status, with one button to log today's class. Tap a tile for the full card: confirm classes, mark salary paid, and the shared class log. The pencil next to the title renames a tuition to whatever helps you remember it; only you see that name.
- Activity: a 12-week class grid, a weekly streak and a six-month earnings chart.
- Activity also lists past tuitions with ratings, and tuitions you relayed to others.
- About: bio, subjects and areas, "Open to tuitions" and "Show me to guardians" switches, ad insights, badges and reviews.
### Guardian
- Tutors: one tile per hired tutor with this month's classes and payment status, and one button to mark today's class held. Tap a tile for the full card: confirm classes, mark the salary paid, the shared class log and Rate tutor. You can rename it to whatever helps you remember.
- Activity: classes held over 12 weeks and payments to tutors.
- Posts: everything you have posted, with applicant counts.
- About: your details. Your phone number stays hidden until you confirm a tutor.

## 15. Transparent class log — both sides always agree
- Each tuition is one shared record seen by both the tutor and the guardian.
- The tutor taps "Log today's class" (or the guardian taps "Mark class held"). The other side sees it instantly and taps Confirm — or "Didn't happen".
- Confirmed classes, waiting ones and disputed ones are all visible, with who marked each one.
- Monthly salary works the same way: whoever marks it paid, both see it and who marked it.
- Both sides get notifications, so there are no surprises at the end of the month.

## 16. Relay a tuition
- Heard of a tuition you can't take? Post it as a relay so it reaches another BUETian instead of a paid media.
- Relayed posts are labelled, and your relays appear under Activity on your profile.

## 17. Safety and trust
- BUET-only tutors with student verification.
- Phone numbers and addresses unlock only after confirmation.
- Report button on posts; moderators would review reports in the real version.
- No one ever needs to pay to "unlock" a tuition or a tutor.

## 18. Works everywhere
- Designed phone-first: bottom tabs, bottom sheets, swipe feed, no sideways scrolling, no accidental zoom.
- On laptops: a left sidebar and wider layouts.

## 19. Questions you could ask Claude about this
- Summarise this platform in five lines for a guardian, and for a tutor.
- What problems does it solve compared with typical tuition medias?
- What would be needed to launch it for real (backend, verification, moderation, costs)?
- Which features matter most for a first version, and which can wait?
- What risks or abuse cases should it plan for, and how could it handle them?
`;
