/* BUETian Tuition — front-end prototype (no backend). State lives in localStorage. */
(() => {
  'use strict';

  const D = window.DEMO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const STORE = 'buetian-tuition-demo-v1';

  // ---------- helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ''}></i>`;
  const tk = (n) => '৳' + Number(n).toLocaleString('en-IN');
  const initials = (name) => name.replace(/^(Mrs?\.|Ms\.)\s*/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const idea = (text) => ` data-idea="${esc(text)}"`;
  const note = (text) => `<div class="idea-note">${ic('lightbulb')}<div>${text}</div></div>`;
  const uid = (p) => p + Math.random().toString(36).slice(2, 8);
  const icons = () => window.lucide && window.lucide.createIcons();

  function ago(ts) {
    const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'just now';
    const m = Math.round(s / 60); if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60); if (h < 24) return `${h}h ago`;
    const d = Math.round(h / 24); return d === 1 ? 'yesterday' : `${d}d ago`;
  }
  const salaryText = (p) => p.salary.negotiable ? 'Negotiable'
    : p.salary.min === p.salary.max || !p.salary.max ? `${tk(p.salary.min)}/mo` : `${tk(p.salary.min)}–${tk(p.salary.max).slice(1)}/mo`;
  const statusLabel = { open: 'Open', temp: 'Temporarily booked', booked: 'Booked' };
  const appStatusIcon = { applied: 'send', shortlisted: 'star', confirmed: 'circle-check', declined: 'circle-x', withdrawn: 'undo-2' };

  // ---------- state ----------
  function seed() {
    return {
      v: 1,
      role: 'guest', // guest | tutor | guardian
      verified: true,
      posts: structuredClone(D.posts),
      applications: structuredClone(D.applications),
      threads: structuredClone(D.threads),
      notifications: structuredClone(D.notifications),
      saved: ['p6', 'p12'],
    };
  }
  let state;
  try { state = JSON.parse(localStorage.getItem(STORE)); } catch { state = null; }
  if (!state || state.v !== 1) state = seed();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage full or blocked */ } };

  const ME_TUTOR = 't0';
  const ME_GUARDIAN = 'g1';
  const me = () => state.role === 'tutor' ? D.tutors[ME_TUTOR] : state.role === 'guardian' ? D.guardians[ME_GUARDIAN] : null;
  const post = (id) => state.posts.find((p) => p.id === id);
  const myApp = (postId) => state.applications.find((a) => a.postId === postId && a.tutorId === ME_TUTOR && a.status !== 'withdrawn');
  const isMine = (p) => state.role === 'guardian' && p.postedBy.kind === 'guardian' && p.postedBy.id === ME_GUARDIAN;
  const poster = (p) => p.postedBy.kind === 'guardian' ? D.guardians[p.postedBy.id] : D.tutors[p.postedBy.id];
  const applicantCount = (p) => state.applications.filter((a) => a.postId === p.id && a.status !== 'withdrawn').length;
  const guardianOf = (p) => p.postedBy.kind === 'guardian' ? D.guardians[p.postedBy.id] : { name: 'Guardian (via relay)', short: 'Guardian' };

  function notify(role, icon, text) {
    state.notifications[role].unshift({ id: uid('n'), icon, text, ts: Date.now(), read: false });
  }

  // ---------- toast / modal ----------
  function toast(msg, icon = 'circle-check') {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${ic(icon)}<span>${msg}</span>`;
    $('#toast-root').appendChild(el);
    icons();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2800);
  }

  let lastFocus = null;
  function openModal(html, size = '') {
    lastFocus = document.activeElement;
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"></div>
      <div class="modal ${size}" role="dialog" aria-modal="true">
        <button class="icon-btn modal-close" data-action="close-modal" aria-label="Close">${ic('x')}</button>
        ${html}
      </div>`;
    root.hidden = false;
    document.body.style.overflow = 'hidden';
    icons();
    const f = $('.modal [autofocus]', root) || $('.modal', root);
    f.setAttribute('tabindex', f.getAttribute('tabindex') || '-1');
    f.focus({ preventScroll: true });
  }
  function closeModal() {
    const root = $('#modal-root');
    if (root.hidden) return;
    root.hidden = true; root.innerHTML = '';
    document.body.style.overflow = '';
    if (location.hash.startsWith('#/tuition/')) history.replaceState(null, '', '#/tuitions');
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }

  // ---------- header ----------
  function renderHeader() {
    const route = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || '';
    $$('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === route || (route === 'tuition' && a.dataset.nav === 'tuitions')));
    const u = me();
    $('#account-slot').innerHTML = u
      ? `<button class="account-btn" data-action="signin"${idea('Demo account. Click to switch between tutor, unverified tutor and guardian roles — each shows different features.')}>
           <span class="avatar ${state.role === 'guardian' ? 'warm' : ''}">${state.role === 'tutor' && !state.verified ? 'NB' : initials(u.name)}</span>
           <span class="name">${esc(state.role === 'tutor' && !state.verified ? 'New BUETian' : u.short)}</span>${ic('chevron-down')}
         </button>`
      : `<button class="btn btn-primary btn-sm" data-action="signin"${idea('Demo sign-in. No password: pick a persona (verified tutor, new tutor or guardian) to explore each side.')}>Sign in</button>`;
    // badges
    const notes = state.role === 'guest' ? [] : state.notifications[state.role];
    $('#notif-dot').hidden = !notes.some((n) => !n.read);
    const unreadThreads = state.role === 'guest' ? 0 : myThreads().filter((t) => t.unread).length;
    const b = $('#msg-badge'); b.hidden = !unreadThreads; b.textContent = unreadThreads;
    icons();
  }

  function renderNotifs() {
    const pop = $('#notif-pop');
    const list = state.role === 'guest' ? [] : state.notifications[state.role];
    pop.innerHTML = `<div class="popover-head">Notifications ${list.length ? `<button class="link-btn" data-action="read-all" style="font-size:12.5px">Mark all read</button>` : ''}</div>
      ${state.role === 'guest' ? `<div class="popover-empty">Sign in with a demo role to see notifications.</div>`
        : list.length ? list.slice(0, 8).map((n) => `<div class="notif-item ${n.read ? '' : 'unread'}">${ic(n.icon)}<div>${esc(n.text)}<time>${ago(n.ts)}</time></div></div>`).join('')
        : `<div class="popover-empty">You're all caught up.</div>`}`;
    icons();
  }

  // ---------- post card ----------
  function postCard(p, opts = {}) {
    const by = poster(p);
    const a = state.role === 'tutor' ? myApp(p.id) : null;
    const saved = state.saved.includes(p.id);
    let action;
    if (opts.preview) action = `<span class="btn btn-primary btn-sm">Apply</span>`;
    else if (isMine(p)) action = `<a class="btn btn-ghost btn-sm" href="#/dashboard" data-stop>${ic('settings-2')}Manage</a>`;
    else if (a) action = `<span class="pill ${a.status}">${ic(appStatusIcon[a.status])}${a.status[0].toUpperCase() + a.status.slice(1)}</span>`;
    else if (p.status === 'booked') action = `<button class="btn btn-ghost btn-sm" disabled>Booked</button>`;
    else action = `<button class="btn btn-primary btn-sm" data-action="apply" data-id="${p.id}"${opts.ideas ? idea('Apply in one step with a short note. Guests are asked to sign in; unverified tutors are asked to verify first.') : ''}>Apply</button>`;

    return `<article class="post-card ${p.status === 'booked' ? 'is-booked' : ''}" data-action="open-post" data-id="${p.id}" id="card-${p.id}">
      <div class="post-top">
        <div>
          <span class="status ${p.status}"${opts.ideas ? idea('Status: Open, Temporarily booked (still accepting backups), or Booked.') : ''}>${statusLabel[p.status]}</span>
          <h3 class="post-title" style="margin-top:6px">${esc(p.title)}</h3>
          <div class="post-sub"><span>${esc(p.medium)}</span><span class="sep"></span><span>${esc(p.institution === '—' ? D.LEVELS[p.level] : p.institution)}</span><span class="sep"></span><span>${ago(p.postedAt)}</span></div>
        </div>
        <button class="save-btn ${saved ? 'saved' : ''}" data-action="save-post" data-id="${p.id}" aria-label="${saved ? 'Remove from saved' : 'Save post'}"${opts.ideas ? idea('Bookmark a post to revisit it from your dashboard or the "Saved only" filter.') : ''}>${ic(saved ? 'bookmark-check' : 'bookmark')}</button>
      </div>
      <div class="post-facts">
        <div class="fact">${ic('map-pin')}<div><small>Area</small><span>${esc(p.area)}</span></div></div>
        <div class="fact">${ic('banknote')}<div><small>Salary</small><span class="mono">${salaryText(p)}</span></div></div>
        <div class="fact">${ic('calendar-days')}<div><small>Schedule</small><span>${p.days} days/week</span></div></div>
        <div class="fact">${ic('user-round')}<div><small>Tutor</small><span>${p.tutorGender === 'Any' ? 'Male / Female' : p.tutorGender}</span></div></div>
      </div>
      <div class="post-bottom">
        <div class="posted-by">
          <span class="avatar ${p.postedBy.kind === 'relay' ? '' : 'warm'}">${initials(by.name)}</span>
          ${p.postedBy.kind === 'relay'
            ? `<span><span class="relay"${opts.ideas ? idea('Relay post: a BUETian found this offer but could not take it, so they shared it here instead of letting it go to a paid media.') : ''}>${ic('repeat-2')}Relayed</span> by ${esc(by.short)} · ${by.dept} ’${by.batch}</span>`
            : `<span>Guardian · ${esc(by.short)}</span>`}
          <span class="subtle">· ${applicantCount(p)} applied</span>
        </div>
        <div class="post-actions">${action}</div>
      </div>
    </article>`;
  }

  // ---------- post detail ----------
  function openPost(id) {
    const p = post(id); if (!p) return;
    const by = poster(p);
    const a = state.role === 'tutor' ? myApp(p.id) : null;
    let cta;
    if (isMine(p)) cta = `<a class="btn btn-primary" href="#/dashboard" data-action="close-modal">${ic('users')}View applicants</a>`;
    else if (a) cta = `<span class="pill ${a.status}">${ic(appStatusIcon[a.status])}You ${a.status === 'applied' ? 'applied' : 'are ' + a.status}</span>`;
    else if (p.status === 'booked') cta = `<button class="btn btn-ghost" disabled>No longer accepting</button>`;
    else cta = `<button class="btn btn-primary" data-action="apply" data-id="${p.id}" autofocus>${ic('send')}Apply now</button>`;

    openModal(`
      <div class="detail-head">
        <span class="status ${p.status}">${statusLabel[p.status]}</span>
        <h2>${esc(p.title)}</h2>
        <div class="post-sub"><span>Posted ${ago(p.postedAt)}</span><span class="sep"></span><span>${applicantCount(p)} applicants</span><span class="sep"></span><span>Ref #${p.id.toUpperCase()}</span></div>
      </div>
      <div class="detail-body">
        ${p.status === 'temp' ? `<div class="privacy-note" style="background:var(--warn-soft);border-color:#F0DDBE">${ic('hourglass')}<span>This tuition is <b>temporarily booked</b>. You can still apply as a backup — you'll be notified if it opens up again.</span></div>` : ''}
        <div class="detail-grid"${idea('All the details a tutor needs at a glance — the same fields guardians fill in on the post form.')}>
          <div><small>Class</small><span>${esc(p.klass)}</span></div>
          <div><small>Medium</small><span>${esc(p.medium)}</span></div>
          <div><small>Institution</small><span>${esc(p.institution)}</span></div>
          <div><small>Student</small><span>${esc(p.studentGender)}</span></div>
          <div><small>Location</small><span>${esc(p.area)} · ${esc(p.location)}</span></div>
          <div><small>Salary</small><span class="mono">${salaryText(p)}</span></div>
          <div><small>Schedule</small><span>${p.days} days/week · ${esc(p.time)}</span></div>
          <div><small>Tutor preference</small><span>${p.tutorGender === 'Any' ? 'Male / Female' : esc(p.tutorGender)}</span></div>
          <div><small>Start</small><span>${esc(p.start)}</span></div>
          <div><small>Media fee</small><span style="color:var(--accent)">${tk(0)} — none</span></div>
        </div>
        <div class="detail-section"><h4>Subjects</h4><div class="tag-list">${p.subjects.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>
        ${p.notes ? `<div class="detail-section"><h4>Notes from the ${p.postedBy.kind === 'relay' ? 'BUETian who shared it' : 'guardian'}</h4><p class="muted">${esc(p.notes)}</p></div>` : ''}
        <div class="privacy-note"${idea('Privacy by default: phone numbers and exact addresses stay hidden until a tutor is confirmed.')}>${ic('shield-check')}<span>Phone number and exact address are shared only after the guardian confirms a tutor. Never pay anyone to "unlock" a tuition here.</span></div>
        <div class="posted-by"><span class="avatar ${p.postedBy.kind === 'relay' ? '' : 'warm'}">${initials(by.name)}</span>
          ${p.postedBy.kind === 'relay' ? `Relayed by ${esc(by.short)} · ${by.dept} ’${by.batch} <span class="verified">${ic('badge-check')}Verified BUETian</span>` : `Posted by guardian · ${esc(by.short)}`}
        </div>
      </div>
      <div class="detail-foot">
        <div style="display:flex;gap:4px">
          <button class="btn btn-quiet btn-sm" data-action="share-post" data-id="${p.id}"${idea('Copies a direct link to this post — handy for sharing in batch groups.')}>${ic('link')}Copy link</button>
          <button class="btn btn-quiet btn-sm" data-action="report-post" data-id="${p.id}"${idea('Flag fake posts or anyone asking for a fee. Moderators (BUET student volunteers) review reports.')}>${ic('flag')}Report</button>
        </div>
        ${cta}
      </div>`);
  }

  // ---------- apply ----------
  function openApply(id) {
    const p = post(id); if (!p) return;
    if (state.role === 'guest') return openSignin('Sign in as a tutor to apply.');
    if (state.role === 'guardian') return toast('Switch to a tutor role to apply.', 'info');
    if (!state.verified) return openVerify(true);
    const t = D.tutors[ME_TUTOR];
    const sal = p.salary.negotiable ? '' : (p.salary.max || p.salary.min);
    openModal(`<form class="modal-pad" id="apply-form">
      <h2>Apply for this tuition</h2>
      <p class="modal-lead">Your verified profile is attached automatically. No fee — now or later.</p>
      <div class="mini-post">${ic('book-open-text')}<div><b>${esc(p.title)}</b><span>${esc(p.area)} · ${salaryText(p)} · ${p.days} days/week</span></div></div>
      ${note('In production this would send the application to the guardian, who sees your department, batch, rating and message — never your phone number.')}
      <div class="form-grid">
        <div class="field full">
          <label for="ap-msg">Short note to the guardian</label>
          <textarea class="textarea" id="ap-msg" maxlength="400" autofocus>Assalamu alaikum. I'm ${t.short.replace('.', '')}, ${t.dept} ’${t.batch} at BUET. I'm comfortable with ${p.subjects.slice(0, 2).join(' and ')} and can start ${p.start === 'ASAP' ? 'right away' : p.start.toLowerCase()}.</textarea>
          <span class="hint"><span id="ap-count">0</span>/400 · A personal note gets noticed faster than a template.</span>
        </div>
        <div class="field">
          <label for="ap-sal">Expected salary</label>
          <div class="input-prefix"><span>৳</span><input class="input mono" id="ap-sal" type="number" min="0" step="500" value="${sal}" placeholder="e.g. 8000" /></div>
        </div>
        <div class="field">
          <label for="ap-start">Can start</label>
          <select class="select" id="ap-start"><option>This week</option><option>Next week</option><option>From 1st of next month</option></select>
        </div>
        <div class="field full">
          <span class="field-label">Available days</span>
          <div class="chip-select" id="ap-days">${['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => `<button type="button" class="${[1, 3, 5].includes(i) ? 'on' : ''}">${d}</button>`).join('')}</div>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn btn-primary" data-id="${p.id}">${ic('send')}Send application</button>
      </div>
    </form>`);
    const msg = $('#ap-msg'); const cnt = $('#ap-count');
    const upd = () => (cnt.textContent = msg.value.length); upd(); msg.addEventListener('input', upd);
    $('#ap-days').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.classList.toggle('on'); });
    $('#apply-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.applications.unshift({ id: uid('a'), postId: p.id, tutorId: ME_TUTOR, status: 'applied', message: msg.value.trim(), salary: Number($('#ap-sal').value) || null, at: Date.now() });
      notify('guardian', 'user-plus', `${t.short} (${t.dept} ’${t.batch}) applied to "${p.title}".`);
      save(); closeModal(); render(); toast('Application sent. Track it in your dashboard.');
    });
  }

  // ---------- sign-in (demo personas) ----------
  function openSignin(msg) {
    const cur = state.role === 'tutor' ? (state.verified ? 'tutor' : 'new') : state.role;
    const opt = (key, icon, title, sub) => `<button class="persona" data-action="choose-role" data-role="${key}" style="${cur === key ? 'border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)' : ''}">
        <span class="ico">${ic(icon)}</span><b>${title}</b><span>${sub}</span>${cur === key ? `<span class="go">${ic('check')}Current</span>` : ''}</button>`;
    openModal(`<div class="modal-pad">
      <h2>${msg ? esc(msg) : 'Choose a demo role'}</h2>
      <p class="modal-lead">This is a prototype, so there is no password. Pick a persona to explore that side of the platform.</p>
      ${note('In production: tutors sign in with a BUET email (one-time code) or get verified from their student ID card. Guardians sign up with a phone number. Nothing here asks for real credentials.')}
      <div class="persona-grid" style="grid-template-columns:1fr;margin-top:18px">
        ${opt('tutor', 'graduation-cap', 'Rafid A. — Verified tutor', 'CSE ’21. Has applications in progress, a shortlist, a confirmed tuition and messages.')}
        ${opt('new', 'id-card', 'New BUETian — Not yet verified', 'Walk through the student-verification flow before applying.')}
        ${opt('guardian', 'house', 'Mrs. L. Haque — Guardian', 'Has two posts with applicants to shortlist, confirm or decline.')}
      </div>
      ${state.role !== 'guest' ? `<div class="modal-actions" style="justify-content:space-between"><button class="btn btn-quiet" data-action="signout">${ic('log-out')}Sign out</button><button class="btn btn-ghost" data-action="close-modal">Close</button></div>` : ''}
    </div>`, 'sm');
  }

  // ---------- verification ----------
  function openVerify(fromApply = false) {
    let step = 1;
    const draw = () => {
      const body = {
        1: `<div class="form-grid">
              <div class="field"><label for="v-id">Student ID</label><input class="input mono" id="v-id" value="2105099" inputmode="numeric" maxlength="7" autofocus /><span class="hint">Sample value — not a real ID</span></div>
              <div class="field"><label for="v-dept">Department</label><select class="select" id="v-dept">${D.DEPTS.map((d) => `<option ${d === 'CSE' ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
              <div class="field full"><label for="v-name">Full name (as on ID card)</label><input class="input" id="v-name" value="Demo Student" /></div>
            </div>`,
        2: `<div style="display:grid;gap:12px">
              <div class="id-sample"><div class="id-photo">${ic('user-round')}</div><div><b>Demo Student</b><span>ID 2105099 · CSE</span><span>Level 3 · Term 1</span></div></div>
              <div class="drop">${ic('upload')}<span>In the real app you would upload a photo of your student ID card here.<br/>For the demo, the sample card above is used.</span></div>
            </div>`,
        3: `<div class="review-state" id="v-review"><div class="spinner" style="margin:8px auto 18px"></div><h3 style="font-size:17px">Submitting for review…</h3><p class="muted" style="margin-top:6px;font-size:14px">A moderator checks your ID against the department list.</p></div>`,
      }[step];
      openModal(`<div class="modal-pad">
        <h2>${fromApply ? 'Verify you are a BUET student' : 'Student verification'}</h2>
        <p class="modal-lead">Only verified BUETians can apply. It takes about a minute in the real app.</p>
        <div class="stepper">${[1, 2, 3].map((n) => `<div class="${n <= step ? 'on' : ''}"></div>`).join('')}</div>
        ${note('This builds trust with guardians and keeps the board BUET-only. The demo simulates moderator approval after two seconds.')}
        ${body}
        ${step < 3 ? `<div class="modal-actions">${step > 1 ? `<button class="btn btn-ghost" id="v-back">Back</button>` : `<button class="btn btn-ghost" data-action="close-modal">Later</button>`}<button class="btn btn-primary" id="v-next">${step === 2 ? 'Submit for review' : 'Continue'}${ic('arrow-right')}</button></div>` : ''}
      </div>`, 'sm');
      $('#v-next') && $('#v-next').addEventListener('click', () => {
        if (step === 1) { const v = $('#v-id').value.trim(); if (!/^\d{7}$/.test(v)) { $('#v-id').classList.add('invalid'); toast('Student ID should be 7 digits.', 'circle-alert'); return; } }
        step++; draw();
        if (step === 3) setTimeout(() => {
          state.verified = true; notify('tutor', 'badge-check', 'Your student verification was approved.'); save();
          const r = $('#v-review'); if (!r) return;
          r.innerHTML = `<div class="ico">${ic('badge-check')}</div><h3 style="font-size:18px">You're verified</h3><p class="muted" style="margin:6px 0 20px;font-size:14px">The verified badge now shows on your profile and applications.</p><button class="btn btn-primary" data-action="close-modal">${fromApply ? 'Back to the post' : 'Done'}</button>`;
          icons(); render();
        }, 2000);
      });
      $('#v-back') && $('#v-back').addEventListener('click', () => { step--; draw(); });
    };
    draw();
  }

  // ======================================================
  // PAGES
  // ======================================================

  // ---------- Home ----------
  function renderHome() {
    const latest = state.posts.filter((p) => p.status !== 'booked').sort((a, b) => b.postedAt - a.postedAt).slice(0, 3);
    app.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">${ic('shield-check')}By BUETians, for BUETians</span>
          <h1>Tuition offers for BUET students. <em>Zero media fee.</em></h1>
          <p class="hero-lead">Guardians post directly. Verified BUETians apply. You keep every taka you earn — no 50% first-month cut.</p>
          <div class="hero-cta">
            <a href="#/tuitions" class="btn btn-primary btn-lg"${idea('Opens the tuition board with all open offers and filters.')}>Browse tuitions ${ic('arrow-right')}</a>
            <a href="#/post" class="btn btn-ghost btn-lg"${idea('Guardians can post for free. BUETians can relay offers they cannot take.')}>Post a tuition</a>
          </div>
          <div class="hero-trust">
            <span>${ic('badge-check')}Student-ID verified tutors</span>
            <span>${ic('eye-off')}Contacts stay private</span>
            <span>${ic('hand-coins')}Free for both sides</span>
          </div>
        </div>
        <div class="receipt"${idea('Fee calculator: drag the slider to see how much a typical media would take from your first month versus here.')}>
          <div class="receipt-head"><span>First month, compared</span><span class="mono">BDT</span></div>
          <div class="receipt-row"><span>Monthly salary</span><span class="mono" id="r-sal">${tk(8000)}</span></div>
          <div class="receipt-row strike"><span>Typical media fee <span class="subtle">(50%)</span></span><span class="mono" id="r-fee">−${tk(4000)}</span></div>
          <div class="receipt-row"><span>Fee here</span><span class="mono">${tk(0)}</span></div>
          <div class="receipt-total"><span style="font-weight:500">You keep</span><span class="mono" id="r-keep">${tk(8000)}</span></div>
          <div class="receipt-slider"><label for="r-range"><span>Adjust salary</span><span class="mono" id="r-range-val">${tk(8000)}</span></label><input type="range" id="r-range" min="3000" max="20000" step="500" value="8000" /></div>
          <p class="receipt-foot">Over a year of tutoring two students, that's <b class="mono" id="r-year">${tk(8000)}</b> that stays with you.</p>
        </div>
      </div>
    </section>

    <section class="stats">
      <div class="container">
        ${note('Demo figures for the pitch — the real numbers would come from the database.')}
        <div class="stats-grid">
          <div class="stat"><b class="mono">1,240</b><span>Verified BUETian tutors</span></div>
          <div class="stat"><b class="mono">${state.posts.filter((p) => p.status !== 'booked').length + 370}</b><span>Open tuitions this month</span></div>
          <div class="stat"><b class="mono">${tk(0)}</b><span>Media fee, ever</span></div>
          <div class="stat"><b class="mono">${tk(2140000).replace('21,40,000', '21.4 lakh')}</b><span>Kept by tutors so far</span></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div><div class="kicker">How it works</div><h2>Four steps, no middleman</h2><p>The platform only connects people. Money moves directly between guardian and tutor.</p></div>
          <div class="steps-tabs" role="tablist"${idea('Switch between the tutor journey and the guardian journey.')}>
            <button class="active" data-action="how-tab" data-tab="tutor">For tutors</button>
            <button data-action="how-tab" data-tab="guardian">For guardians</button>
          </div>
        </div>
        <div class="steps" id="steps"></div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-head">
          <div><div class="kicker">Fresh on the board</div><h2>Latest tuitions</h2></div>
          <a href="#/tuitions" class="btn btn-ghost">View all ${ic('arrow-right')}</a>
        </div>
        <div class="post-list">${latest.map((p, i) => postCard(p, { ideas: i === 0 })).join('')}</div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-head"><div><div class="kicker">Why this exists</div><h2>The same tuition, without the cut</h2></div></div>
        <div class="compare">
          <div class="compare-card">
            <h3>${ic('building-2')}Typical tuition media</h3>
            <ul>
              <li>${ic('x')}Takes 50–60% of your first month's salary</li>
              <li>${ic('x')}Anyone can apply — guardians sift through hundreds</li>
              <li>${ic('x')}Your number is passed around before you agree</li>
              <li>${ic('x')}Offers you can't take are simply lost</li>
            </ul>
          </div>
          <div class="compare-card ours">
            <h3>${ic('graduation-cap')}BUETian Tuition</h3>
            <ul>
              <li>${ic('check')}No media fee — not now, not later</li>
              <li>${ic('check')}Only student-ID verified BUETians can apply</li>
              <li>${ic('check')}Contacts unlock only after both sides confirm</li>
              <li>${ic('check')}Relay offers you can't take to a fellow BUETian</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0" id="faq">
      <div class="container">
        <div class="section-head"><div><div class="kicker">FAQ</div><h2>Questions people ask</h2></div></div>
        <div class="faq"${idea('Common questions, answered up front. Click any question to expand it.')}>
          ${[
            ['If it is free, how does it keep running?', 'The idea is a lean, volunteer-run platform. Hosting costs are small and could be covered by optional donations or alumni sponsorship — never by a cut of tutors’ salaries.'],
            ['Who can apply to tuitions?', 'Only current BUET students who pass verification (BUET email or student ID review). Guardians can post without verification, but every post is moderated.'],
            ['What does "Temporarily booked" mean?', 'A tutor is in a trial period. Guardians can keep the post visible so backups can apply in case it does not work out.'],
            ['What is a relayed post?', 'If you hear of a tuition you can’t take, share it here. It reaches fellow BUETians instead of a paid media — the same thing you see in batch group chats, but organised.'],
            ['Is my phone number public?', 'No. Phone numbers and exact addresses are revealed only after the guardian confirms a tutor.'],
          ].map(([q, a]) => `<details><summary>${q}${ic('plus')}</summary><p>${a}</p></details>`).join('')}
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="cta-band">
          <div><h2>Have a tuition you can't take?</h2><p class="muted" style="margin-top:6px">Relay it to a fellow BUETian in under a minute.</p></div>
          <a href="#/post?relay=1" class="btn btn-accent btn-lg">${ic('repeat-2')}Relay a tuition</a>
        </div>
      </div>
    </section>`;

    drawSteps('tutor');
    const range = $('#r-range');
    const upd = () => {
      const v = Number(range.value);
      $('#r-sal').textContent = tk(v); $('#r-fee').textContent = '−' + tk(v / 2); $('#r-keep').textContent = tk(v);
      $('#r-range-val').textContent = tk(v); $('#r-year').textContent = tk(v); // 50% of first month × 2 students
    };
    range.addEventListener('input', upd);
  }

  function drawSteps(tab) {
    const steps = tab === 'tutor' ? [
      ['id-card', 'Verify once', 'Confirm you are a BUET student with your BUET email or student ID.'],
      ['search', 'Find a match', 'Filter by class, medium, area and salary. Save the ones you like.'],
      ['send', 'Apply free', 'Send a short note. Your department, batch and rating go with it.'],
      ['handshake', 'Get confirmed', 'Chat after shortlisting. Contacts unlock once the guardian confirms.'],
    ] : [
      ['file-pen-line', 'Post in 2 minutes', 'Class, subjects, area, schedule and salary — that’s all.'],
      ['users', 'Receive applicants', 'Only verified BUET students can apply. No spam calls.'],
      ['list-checks', 'Shortlist & chat', 'Compare profiles, shortlist a few and message them in the app.'],
      ['circle-check', 'Confirm a tutor', 'Pay the tutor directly. The platform never takes a fee.'],
    ];
    $('#steps').innerHTML = steps.map(([i, t, d], n) => `<div class="step"><span class="step-num">0${n + 1}</span><div class="ico">${ic(i)}</div><h3>${t}</h3><p>${d}</p></div>`).join('');
    $$('.steps-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    icons();
  }

  // ---------- Tuitions board ----------
  const filters = { q: '', levels: new Set(), mediums: new Set(), area: '', gender: 'Any', minSalary: 0, openOnly: false, savedOnly: false, sort: 'new' };

  function renderTuitions(openId) {
    const levelCounts = Object.keys(D.LEVELS).map((k) => [k, state.posts.filter((p) => p.level === k).length]);
    app.innerHTML = `
    <div class="container">
      <div class="page-head page-head-row">
        <div><h1>Tuitions</h1><p>Every offer here is free to apply. Updated as guardians post.</p></div>
        <a href="#/post" class="btn btn-primary">${ic('plus')}Post a tuition</a>
      </div>
      ${note('This board is the heart of the platform. Try searching (for example "physics"), combining filters, saving posts, or clicking a card to see full details and apply.')}
      <div class="board">
        <aside class="filters" id="filters">
          <div class="filters-head"><h3 style="font-size:16px">Filters</h3><button class="icon-btn" data-action="toggle-filters" aria-label="Close filters">${ic('x')}</button></div>
          <div class="f-group"${idea('Filters update results instantly and combine with search. On mobile they open as a side drawer.')}><h4>Class</h4>
            ${levelCounts.map(([k, c]) => `<label class="check"><input type="checkbox" data-f="level" value="${k}" ${filters.levels.has(k) ? 'checked' : ''}/>${D.LEVELS[k]}<span class="count">${c}</span></label>`).join('')}
          </div>
          <div class="f-group"><h4>Medium</h4>
            ${D.MEDIUMS.map((m) => `<label class="check"><input type="checkbox" data-f="medium" value="${m}" ${filters.mediums.has(m) ? 'checked' : ''}/>${m}</label>`).join('')}
          </div>
          <div class="f-group"><h4>Area</h4>
            <select class="select" data-f="area" style="width:100%"><option value="">All areas</option>${D.AREAS.map((a) => `<option ${filters.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select>
          </div>
          <div class="f-group"><h4>Tutor preference</h4>
            <div class="seg" data-f="gender">${['Any', 'Male', 'Female'].map((g) => `<button type="button" data-v="${g}" class="${filters.gender === g ? 'active' : ''}">${g === 'Any' ? 'Any' : g}</button>`).join('')}</div>
          </div>
          <div class="f-group"><h4>Minimum salary</h4>
            <div class="range-wrap"><span class="range-val" id="min-sal-val">${filters.minSalary ? tk(filters.minSalary) + '+' : 'Any'}</span><input type="range" min="0" max="15000" step="1000" value="${filters.minSalary}" data-f="minSalary" aria-label="Minimum salary"/></div>
          </div>
          <div class="f-group">
            <label class="switch-row">Open posts only<span class="switch"><input type="checkbox" data-f="openOnly" ${filters.openOnly ? 'checked' : ''}/></span></label>
            <label class="switch-row">Saved only<span class="switch"><input type="checkbox" data-f="savedOnly" ${filters.savedOnly ? 'checked' : ''}/></span></label>
          </div>
          <button class="btn btn-ghost btn-sm" data-action="clear-filters">${ic('rotate-ccw')}Clear all</button>
        </aside>
        <section>
          <div class="toolbar">
            <label class="search"${idea('Searches titles, subjects, areas, institutions and notes.')}>${ic('search')}<input id="q" type="search" placeholder="Search subject, class or area" value="${esc(filters.q)}" aria-label="Search tuitions"/></label>
            <select class="select" id="sort" aria-label="Sort"${idea('Sort by newest, highest salary, or fewest applicants (better odds).')}>
              <option value="new" ${filters.sort === 'new' ? 'selected' : ''}>Newest</option>
              <option value="salary" ${filters.sort === 'salary' ? 'selected' : ''}>Highest salary</option>
              <option value="few" ${filters.sort === 'few' ? 'selected' : ''}>Fewest applicants</option>
            </select>
            <button class="btn btn-ghost filter-btn" data-action="toggle-filters">${ic('sliders-horizontal')}Filters</button>
          </div>
          <div class="result-meta"><span id="count"></span><div class="active-filters" id="active-filters"></div></div>
          <div class="post-list" id="list"></div>
        </section>
      </div>
    </div>`;

    const filtersEl = $('#filters');
    filtersEl.addEventListener('change', (e) => {
      const t = e.target; const f = t.dataset.f;
      if (f === 'level') t.checked ? filters.levels.add(t.value) : filters.levels.delete(t.value);
      else if (f === 'medium') t.checked ? filters.mediums.add(t.value) : filters.mediums.delete(t.value);
      else if (f === 'area') filters.area = t.value;
      else if (f === 'openOnly' || f === 'savedOnly') filters[f] = t.checked;
      updateList();
    });
    filtersEl.addEventListener('input', (e) => {
      if (e.target.dataset.f === 'minSalary') { filters.minSalary = Number(e.target.value); $('#min-sal-val').textContent = filters.minSalary ? tk(filters.minSalary) + '+' : 'Any'; updateList(); }
    });
    $('.seg[data-f="gender"]').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      filters.gender = b.dataset.v; $$('.seg[data-f="gender"] button').forEach((x) => x.classList.toggle('active', x === b)); updateList();
    });
    $('#q').addEventListener('input', (e) => { filters.q = e.target.value; updateList(); });
    $('#sort').addEventListener('change', (e) => { filters.sort = e.target.value; updateList(); });
    updateList();
    if (openId) openPost(openId);
  }

  function filtered() {
    const q = filters.q.trim().toLowerCase();
    let list = state.posts.filter((p) => {
      if (q && ![p.title, p.area, p.location, p.institution, p.medium, p.klass, p.notes, ...p.subjects].join(' ').toLowerCase().includes(q)) return false;
      if (filters.levels.size && !filters.levels.has(p.level)) return false;
      if (filters.mediums.size && !filters.mediums.has(p.medium)) return false;
      if (filters.area && p.area !== filters.area) return false;
      if (filters.gender !== 'Any' && p.tutorGender !== 'Any' && p.tutorGender !== filters.gender) return false;
      if (filters.minSalary && !p.salary.negotiable && (p.salary.max || p.salary.min) < filters.minSalary) return false;
      if (filters.openOnly && p.status !== 'open') return false;
      if (filters.savedOnly && !state.saved.includes(p.id)) return false;
      return true;
    });
    const sal = (p) => p.salary.negotiable ? 0 : (p.salary.max || p.salary.min);
    const rank = { open: 0, temp: 1, booked: 2 };
    list.sort((a, b) => rank[a.status] - rank[b.status] || (
      filters.sort === 'salary' ? sal(b) - sal(a) : filters.sort === 'few' ? applicantCount(a) - applicantCount(b) : b.postedAt - a.postedAt));
    return list;
  }

  function updateList() {
    const list = filtered();
    $('#count').textContent = `${list.length} tuition${list.length === 1 ? '' : 's'}`;
    const chips = [];
    filters.levels.forEach((l) => chips.push(['level', l, D.LEVELS[l]]));
    filters.mediums.forEach((m) => chips.push(['medium', m, m]));
    if (filters.area) chips.push(['area', '', filters.area]);
    if (filters.gender !== 'Any') chips.push(['gender', '', filters.gender + ' tutor']);
    if (filters.minSalary) chips.push(['minSalary', '', tk(filters.minSalary) + '+']);
    if (filters.openOnly) chips.push(['openOnly', '', 'Open only']);
    if (filters.savedOnly) chips.push(['savedOnly', '', 'Saved']);
    $('#active-filters').innerHTML = chips.map(([k, v, label]) => `<button class="chip" data-action="drop-filter" data-k="${k}" data-v="${esc(v)}">${esc(label)}${ic('x')}</button>`).join('');
    $('#list').innerHTML = list.length ? list.map((p, i) => postCard(p, { ideas: i === 0 })).join('')
      : `<div class="empty"><div class="ico">${ic('search-x')}</div><h3>No tuitions match these filters</h3><p>Try removing a filter or widening the salary range.</p><button class="btn btn-ghost" data-action="clear-filters">${ic('rotate-ccw')}Clear filters</button></div>`;
    icons();
  }

  // ---------- Post a tuition ----------
  function renderPostForm() {
    const relay = location.hash.includes('relay=1') || state.role === 'tutor';
    const f = { who: relay ? 'relay' : 'guardian', level: 'hsc', klass: 'HSC 1st year', medium: 'Bangla medium', subjects: ['Physics', 'Higher Math'], institution: '', area: 'Dhanmondi', location: '', days: 3, time: 'After 5:00 PM', min: 7000, max: 9000, negotiable: false, tutorGender: 'Any', studentGender: 'Female', start: 'ASAP', notes: '' };
    app.innerHTML = `
    <div class="container">
      <div class="page-head"><h1>Post a tuition</h1><p>Free for guardians. Free for tutors. Reaches only verified BUET students.</p></div>
      ${note('The preview on the right updates live as you type, so guardians see exactly what tutors will see. Posting adds the tuition to the board in this demo.')}
      <form class="compose" id="post-form" novalidate>
        <div class="card">
          <div class="form-section">
            <h3>Who is posting?</h3><p>BUETians can relay offers they hear about but can't take.</p>
            <div class="who-toggle"${idea('Guardian posts come straight from the family. Relay posts are shared by a BUETian on behalf of a guardian.')}>
              <button type="button" class="who-opt" data-who="guardian">${ic('house')}<div><b>I'm a guardian</b><span>Looking for a tutor for my child</span></div></button>
              <button type="button" class="who-opt" data-who="relay">${ic('repeat-2')}<div><b>I'm a BUETian relaying</b><span>Sharing an offer I can't take</span></div></button>
            </div>
          </div>
          <div class="form-section">
            <h3>Student</h3><p>Helps tutors judge if they're the right fit.</p>
            <div class="form-grid">
              <div class="field"><label for="pf-level">Level</label><select class="select" id="pf-level" name="level">${Object.entries(D.LEVELS).map(([k, v]) => `<option value="${k}" ${k === f.level ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
              <div class="field"><label for="pf-klass">Class / year</label><input class="input" id="pf-klass" name="klass" value="${f.klass}" required/></div>
              <div class="field"><label for="pf-medium">Medium</label><select class="select" id="pf-medium" name="medium">${D.MEDIUMS.map((m) => `<option ${m === f.medium ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
              <div class="field"><label for="pf-inst">Institution <span class="subtle">(optional)</span></label><input class="input" id="pf-inst" name="institution" placeholder="e.g. Greenfield School"/></div>
              <div class="field full"><span class="field-label">Subjects</span><div class="chip-select" id="pf-subjects"${idea('Tap to select one or more subjects.')}>${D.SUBJECTS.map((s) => `<button type="button" data-s="${s}" class="${f.subjects.includes(s) ? 'on' : ''}">${s}</button>`).join('')}</div><span class="err" id="err-subjects" hidden>Pick at least one subject.</span></div>
              <div class="field"><label for="pf-sg">Student gender</label><select class="select" id="pf-sg" name="studentGender"><option>Female</option><option>Male</option></select></div>
            </div>
          </div>
          <div class="form-section">
            <h3>Location & schedule</h3><p>Exact address is never shown publicly.</p>
            <div class="form-grid">
              <div class="field"><label for="pf-area">Area</label><select class="select" id="pf-area" name="area">${D.AREAS.map((a) => `<option ${a === f.area ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
              <div class="field"><label for="pf-loc">Landmark</label><input class="input" id="pf-loc" name="location" placeholder="e.g. Near the lake side"/><span class="hint">A nearby landmark, not the house number</span></div>
              <div class="field"><label for="pf-days">Days per week</label><select class="select" id="pf-days" name="days">${[1, 2, 3, 4, 5, 6].map((d) => `<option ${d === f.days ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
              <div class="field"><label for="pf-time">Preferred time</label><input class="input" id="pf-time" name="time" value="${f.time}"/></div>
              <div class="field"><label for="pf-start">Start</label><select class="select" id="pf-start" name="start"><option>ASAP</option><option>Next week</option><option>1st of next month</option></select></div>
            </div>
          </div>
          <div class="form-section">
            <h3>Salary & preference</h3><p>Posts with a salary range get more applicants.</p>
            <div class="form-grid">
              <div class="field"><label for="pf-min">Salary from</label><div class="input-prefix"><span>৳</span><input class="input mono" id="pf-min" name="min" type="number" step="500" min="0" value="${f.min}"/></div></div>
              <div class="field"><label for="pf-max">Salary to</label><div class="input-prefix"><span>৳</span><input class="input mono" id="pf-max" name="max" type="number" step="500" min="0" value="${f.max}"/></div><span class="err" id="err-sal" hidden>"To" should be at least "from".</span></div>
              <div class="field full"><label class="switch-row" style="justify-content:flex-start;gap:10px"><span class="switch"><input type="checkbox" id="pf-neg" name="negotiable"/></span>Salary is negotiable</label></div>
              <div class="field full"><span class="field-label">Tutor preference</span><div class="seg" id="pf-tg" style="max-width:320px">${['Any', 'Male', 'Female'].map((g) => `<button type="button" data-v="${g}" class="${g === f.tutorGender ? 'active' : ''}">${g}</button>`).join('')}</div></div>
              <div class="field full"><label for="pf-notes">Notes <span class="subtle">(optional)</span></label><textarea class="textarea" id="pf-notes" name="notes" maxlength="300" placeholder="Anything a tutor should know — weak chapters, exam dates, expectations."></textarea></div>
            </div>
          </div>
          <div class="form-actions">
            <a href="#/tuitions" class="btn btn-ghost">Cancel</a>
            <button type="submit" class="btn btn-primary"${idea('Publishes the post to the board. In production a moderator would approve it first.')}>${ic('send')}Publish post</button>
          </div>
        </div>
        <div class="preview-col">
          <span class="preview-label">${ic('eye')}Live preview</span>
          <div id="preview"></div>
          <div class="privacy-note">${ic('shield-check')}<span>Your phone number is shared only with the tutor you confirm.</span></div>
        </div>
      </form>
    </div>`;

    const form = $('#post-form');
    const setWho = (w) => { f.who = w; $$('.who-opt').forEach((b) => b.classList.toggle('on', b.dataset.who === w)); preview(); };
    $$('.who-opt').forEach((b) => b.addEventListener('click', () => setWho(b.dataset.who)));
    $('#pf-subjects').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      b.classList.toggle('on');
      f.subjects = $$('#pf-subjects button.on').map((x) => x.dataset.s);
      $('#err-subjects').hidden = f.subjects.length > 0; preview();
    });
    $('#pf-tg').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      f.tutorGender = b.dataset.v; $$('#pf-tg button').forEach((x) => x.classList.toggle('active', x === b)); preview();
    });
    const read = () => {
      const fd = new FormData(form);
      Object.assign(f, {
        level: fd.get('level'), klass: fd.get('klass'), medium: fd.get('medium'), institution: fd.get('institution'),
        studentGender: fd.get('studentGender'), area: fd.get('area'), location: fd.get('location'), days: Number(fd.get('days')),
        time: fd.get('time'), start: fd.get('start'), min: Number(fd.get('min')), max: Number(fd.get('max')), negotiable: $('#pf-neg').checked, notes: fd.get('notes'),
      });
      $('#pf-min').disabled = $('#pf-max').disabled = f.negotiable;
    };
    const build = (id = 'preview') => ({
      id, title: `${f.klass || D.LEVELS[f.level]} — ${f.subjects.length ? f.subjects.slice(0, 3).join(', ') + (f.subjects.length > 3 ? ' +' + (f.subjects.length - 3) : '') : 'Subjects'}`,
      level: f.level, klass: f.klass, medium: f.medium, subjects: [...f.subjects], institution: f.institution || '—', area: f.area,
      location: f.location || 'Shared after confirmation', days: f.days, time: f.time, salary: f.negotiable ? { negotiable: true } : { min: f.min, max: Math.max(f.max, f.min), negotiable: false },
      tutorGender: f.tutorGender, studentGender: f.studentGender, status: 'open', start: f.start, notes: f.notes,
      postedBy: f.who === 'guardian' ? { kind: 'guardian', id: ME_GUARDIAN } : { kind: 'relay', id: ME_TUTOR }, postedAt: Date.now(),
    });
    function preview() {
      read();
      const p = build();
      $('#preview').innerHTML = postCard(p, { preview: true }).replace('data-action="open-post"', '').replace(/data-action="(apply|save-post)"/g, 'tabindex="-1"');
      $('#err-sal').hidden = f.negotiable || f.max >= f.min;
      icons();
    }
    form.addEventListener('input', preview);
    form.addEventListener('change', preview);
    setWho(f.who);

    form.addEventListener('submit', (e) => {
      e.preventDefault(); read();
      if (!f.subjects.length) { $('#err-subjects').hidden = false; $('#pf-subjects').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (!f.negotiable && f.max < f.min) { $('#err-sal').hidden = false; return; }
      if (!f.klass.trim()) { $('#pf-klass').classList.add('invalid'); $('#pf-klass').focus(); return; }
      const needRole = f.who === 'guardian' ? 'guardian' : 'tutor';
      if (state.role !== needRole) {
        return openSignin(f.who === 'guardian' ? 'Sign in as the demo guardian to publish.' : 'Sign in as a BUETian to relay a post.');
      }
      const p = build(uid('p'));
      state.posts.unshift(p); save();
      toast(f.who === 'guardian' ? 'Your tuition is live. Applicants will appear in your dashboard.' : 'Thanks for relaying — fellow BUETians can see it now.');
      location.hash = '#/tuitions';
      setTimeout(() => { const c = $('#card-' + p.id); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.add('flash'); } }, 80);
    });
  }

  // ---------- Dashboard ----------
  let dashTab = null;
  function gate(title, sub) {
    app.innerHTML = `<div class="container gate">
      <h1>${title}</h1><p>${sub}</p>
      ${note('Each persona unlocks a different dashboard. You can switch anytime from the account button in the top bar.')}
      <div class="persona-grid">
        <button class="persona" data-action="choose-role" data-role="tutor"><span class="ico">${ic('graduation-cap')}</span><b>Verified tutor</b><span>Applications, shortlists, a confirmed tuition and fee savings.</span><span class="go">Continue ${ic('arrow-right')}</span></button>
        <button class="persona" data-action="choose-role" data-role="new"><span class="ico">${ic('id-card')}</span><b>New BUETian</b><span>Try the student verification flow first.</span><span class="go">Continue ${ic('arrow-right')}</span></button>
        <button class="persona" data-action="choose-role" data-role="guardian"><span class="ico">${ic('house')}</span><b>Guardian</b><span>Review applicants, shortlist and confirm a tutor.</span><span class="go">Continue ${ic('arrow-right')}</span></button>
      </div>
    </div>`;
  }

  function renderDashboard() {
    if (state.role === 'guest') return gate('Your dashboard', 'Pick a demo persona to see the dashboard from that side.');
    return state.role === 'tutor' ? tutorDash() : guardianDash();
  }

  function timeline(status) {
    const stages = ['applied', 'shortlisted', 'confirmed'];
    const idx = status === 'declined' || status === 'withdrawn' ? -1 : stages.indexOf(status);
    if (idx === -1) return `<div class="timeline"><span class="tl-step done"><i></i>Applied</span><span class="tl-line"></span><span class="tl-step fail"><i></i>${status === 'declined' ? 'Not selected' : 'Withdrawn'}</span></div>`;
    return `<div class="timeline">${stages.map((s, i) => `${i ? `<span class="tl-line ${i <= idx ? 'done' : ''}"></span>` : ''}<span class="tl-step ${i <= idx ? 'done' : ''}"><i></i>${s[0].toUpperCase() + s.slice(1)}</span>`).join('')}</div>`;
  }

  function tutorDash() {
    const t = D.tutors[ME_TUTOR];
    const apps = state.verified ? state.applications.filter((a) => a.tutorId === ME_TUTOR) : [];
    const active = apps.filter((a) => ['applied', 'shortlisted'].includes(a.status));
    const confirmed = apps.filter((a) => a.status === 'confirmed');
    const past = apps.filter((a) => ['declined', 'withdrawn'].includes(a.status));
    const saved = state.saved.map(post).filter(Boolean);
    const savedFees = confirmed.reduce((s, a) => s + (a.salary || 0) * 0.5, 0);
    dashTab = ['active', 'confirmed', 'saved', 'past'].includes(dashTab) ? dashTab : 'active';
    const lists = { active, confirmed, past };

    const row = (a) => {
      const p = post(a.postId); if (!p) return '';
      const thread = state.threads.find((th) => th.postId === p.id && th.tutorId === ME_TUTOR);
      const canChat = ['shortlisted', 'confirmed'].includes(a.status);
      return `<div class="app-row">
        <div>
          <h4 data-action="open-post" data-id="${p.id}">${esc(p.title)}</h4>
          <div class="meta"><span>${esc(p.area)}</span>·<span class="mono">${a.salary ? tk(a.salary) : salaryText(p)}</span>·<span>Applied ${ago(a.at)}</span></div>
          ${timeline(a.status)}
          ${a.status === 'confirmed' ? `<div class="privacy-note" style="margin-top:12px;padding:10px 12px">${ic('phone')}<span>Contact unlocked: guardian ${esc(guardianOf(p).short)} · <span class="mono">01X-XXXX-0000</span> (demo)</span></div>` : ''}
        </div>
        <div class="app-row-actions">
          <span class="pill ${a.status}">${ic(appStatusIcon[a.status])}${a.status[0].toUpperCase() + a.status.slice(1)}</span>
          ${canChat ? `<button class="btn btn-ghost btn-sm" data-action="chat-post" data-id="${p.id}">${ic('message-square')}${thread ? 'Open chat' : 'Message'}</button>` : ''}
          ${['applied', 'shortlisted'].includes(a.status) ? `<button class="btn btn-quiet btn-sm" data-action="simulate" data-id="${a.id}"${idea('Demo only: pretends the guardian responded, moving this application to the next stage so you can see every state.')}>${ic('fast-forward')}Simulate reply</button>
            <button class="btn btn-quiet btn-sm" data-action="withdraw" data-id="${a.id}">Withdraw</button>` : ''}
        </div>
      </div>`;
    };

    app.innerHTML = `
    <div class="container">
      <div class="page-head page-head-row">
        <div><h1>${state.verified ? `Good to see you, ${esc(t.short.split(' ')[0])}` : 'Welcome, new BUETian'}</h1><p>${state.verified ? 'Track your applications and tuitions in one place.' : 'Verify your student status to start applying.'}</p></div>
        <a href="#/tuitions" class="btn btn-primary">${ic('search')}Find tuitions</a>
      </div>
      ${note('The tutor dashboard. Every application moves through Applied → Shortlisted → Confirmed. Use "Simulate reply" to watch an application progress, and open the Confirmed tab to see unlocked contact details.')}
      <div class="kpis">
        <div class="kpi"><small>${ic('send')}Active applications</small><b class="mono">${active.length}</b></div>
        <div class="kpi"><small>${ic('star')}Shortlisted</small><b class="mono">${apps.filter((a) => a.status === 'shortlisted').length}</b></div>
        <div class="kpi"><small>${ic('circle-check')}Confirmed tuitions</small><b class="mono">${confirmed.length}</b></div>
        <div class="kpi highlight"${idea('Money you kept: half of the first month of every confirmed tuition — what a typical media would have charged.')}><small>${ic('piggy-bank')}Media fees saved</small><b class="mono">${tk(savedFees)}</b></div>
      </div>
      <div class="dash">
        <div class="card">
          <div class="tabs" role="tablist"${idea('Switch between active applications, confirmed tuitions, saved posts and past applications.')}>
            ${[['active', 'Active', active.length], ['confirmed', 'Confirmed', confirmed.length], ['saved', 'Saved', saved.length], ['past', 'Past', past.length]].map(([k, l, c]) => `<button class="${dashTab === k ? 'active' : ''}" data-action="dash-tab" data-tab="${k}">${l}<span class="count">${c}</span></button>`).join('')}
          </div>
          <div class="row-list">
            ${dashTab === 'saved'
              ? (saved.length ? `<div style="padding:16px;display:grid;gap:12px">${saved.map((p) => postCard(p)).join('')}</div>` : emptyState('bookmark', 'No saved posts', 'Tap the bookmark on any tuition to keep it here.', '#/tuitions', 'Browse tuitions'))
              : (lists[dashTab].length ? lists[dashTab].map(row).join('') : emptyState('inbox', 'Nothing here yet', dashTab === 'active' ? 'Apply to a tuition and it will show up here.' : 'Applications will appear here as they progress.', '#/tuitions', 'Browse tuitions'))}
          </div>
        </div>
        <div class="side-stack">
          ${state.verified ? '' : `<div class="verify-card"${idea('Unverified accounts can browse but not apply. Verification is a one-time step.')}><h4>${ic('shield-alert')}Verify to start applying</h4><p>Confirm you're a BUET student. It takes about a minute.</p><button class="btn btn-primary btn-sm" data-action="verify">${ic('id-card')}Start verification</button></div>`}
          <div class="card profile-card"${idea('Your public tutor profile — what guardians see when you apply. Phone number is never shown here.')}>
            <div class="profile-top"><span class="avatar lg">${initials(state.verified ? t.name : 'New Student')}</span><div><h3>${state.verified ? esc(t.short) : 'New BUETian'}</h3>${state.verified ? `<span class="verified">${ic('badge-check')}Verified BUETian</span>` : `<span class="subtle" style="font-size:13px">Not verified yet</span>`}</div></div>
            <div class="kv">
              <div><span>Department</span><span>${state.verified ? t.dept + ' ’' + t.batch : '—'}</span></div>
              <div><span>Rating</span><span>${state.verified ? `${t.rating} / 5` : '—'}</span></div>
              <div><span>Tuitions completed</span><span>${state.verified ? t.done : 0}</span></div>
            </div>
            ${state.verified ? `<div style="margin-top:16px"><div class="subtle" style="font-size:12.5px;margin-bottom:8px">Strong subjects</div><div class="tag-list">${t.strengths.map((s) => `<span class="chip">${s}</span>`).join('')}</div></div>` : ''}
          </div>
          <div class="card card-pad"${idea('Relay: hand off a tuition you can’t take to another BUETian instead of letting a paid media profit from it.')}>
            <h3 style="font-size:15px;margin-bottom:6px">Got an offer you can't take?</h3>
            <p class="muted" style="font-size:13.5px;margin-bottom:14px">Relay it to a fellow BUETian instead of a paid media.</p>
            <a class="btn btn-ghost btn-sm" href="#/post?relay=1">${ic('repeat-2')}Relay a tuition</a>
          </div>
        </div>
      </div>
    </div>`;
  }

  function emptyState(icon, title, sub, href, cta) {
    return `<div class="empty" style="border:0;border-radius:0"><div class="ico">${ic(icon)}</div><h3>${title}</h3><p>${sub}</p>${href ? `<a class="btn btn-ghost" href="${href}">${cta}</a>` : ''}</div>`;
  }

  function guardianDash() {
    const g = D.guardians[ME_GUARDIAN];
    const mine = state.posts.filter(isMine);
    const allApps = state.applications.filter((a) => mine.some((p) => p.id === a.postId) && a.status !== 'withdrawn');
    app.innerHTML = `
    <div class="container">
      <div class="page-head page-head-row">
        <div><h1>Welcome, ${esc(g.name)}</h1><p>Review applicants and confirm a tutor for each post.</p></div>
        <a href="#/post" class="btn btn-primary">${ic('plus')}New post</a>
      </div>
      ${note('The guardian dashboard. Shortlist applicants to unlock chat, then confirm one — the post is marked Booked and other applicants are notified automatically.')}
      <div class="kpis">
        <div class="kpi"><small>${ic('file-text')}Active posts</small><b class="mono">${mine.filter((p) => p.status !== 'booked').length}</b></div>
        <div class="kpi"><small>${ic('users')}Total applicants</small><b class="mono">${allApps.length}</b></div>
        <div class="kpi"><small>${ic('star')}Shortlisted</small><b class="mono">${allApps.filter((a) => a.status === 'shortlisted').length}</b></div>
        <div class="kpi highlight"><small>${ic('hand-coins')}Fees paid to platform</small><b class="mono">${tk(0)}</b></div>
      </div>
      <div class="card" style="margin-bottom:80px">
        <div class="card-head"><h3>Your posts</h3><span class="subtle" style="font-size:13px">${mine.length} total</span></div>
        ${mine.length ? mine.map((p) => {
          const apps = state.applications.filter((a) => a.postId === p.id && a.status !== 'withdrawn');
          return `<div class="post-manage">
            <div class="post-manage-head">
              <div>
                <span class="status ${p.status}">${statusLabel[p.status]}</span>
                <h4 style="margin-top:4px;cursor:pointer" data-action="open-post" data-id="${p.id}">${esc(p.title)}</h4>
                <div class="post-sub"><span>${esc(p.area)}</span><span class="sep"></span><span class="mono">${salaryText(p)}</span><span class="sep"></span><span>Posted ${ago(p.postedAt)}</span></div>
              </div>
              <div class="app-row-actions"${idea('Change post status: mark Temporarily booked while trialling a tutor, close it when booked, or reopen it.')}>
                <select class="select" data-action-change="post-status" data-id="${p.id}" style="height:32px;font-size:13px" aria-label="Post status">
                  ${Object.entries(statusLabel).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v}</option>`).join('')}
                </select>
              </div>
            </div>
            ${apps.length ? apps.map((a) => {
              const t = D.tutors[a.tutorId];
              return `<div class="applicant">
                <span class="avatar">${initials(t.name)}</span>
                <div>
                  <div class="who"><b>${esc(t.short)}</b><span class="verified">${ic('badge-check')}${t.dept} ’${t.batch}</span><span class="pill ${a.status}">${a.status[0].toUpperCase() + a.status.slice(1)}</span></div>
                  <p class="msg">“${esc(a.message)}”</p>
                  <div class="meta"><span>${ic('star')}${t.rating}</span><span>${ic('graduation-cap')}${t.done} tuitions done</span><span>${ic('banknote')}<span class="mono">${a.salary ? tk(a.salary) : 'Negotiable'}</span></span><span>${ic('clock')}${ago(a.at)}</span></div>
                </div>
                <div class="app-row-actions"${idea('Shortlist to unlock chat. Confirm to book this tutor — it reveals contacts to both sides and declines the rest.')}>
                  ${a.status === 'applied' ? `<button class="btn btn-ghost btn-sm" data-action="g-shortlist" data-id="${a.id}">${ic('star')}Shortlist</button>` : ''}
                  ${['applied', 'shortlisted'].includes(a.status) && p.status !== 'booked' ? `<button class="btn btn-accent btn-sm" data-action="g-confirm" data-id="${a.id}">${ic('check')}Confirm</button>` : ''}
                  ${a.status === 'shortlisted' || a.status === 'confirmed' ? `<button class="btn btn-ghost btn-sm" data-action="chat-app" data-id="${a.id}">${ic('message-square')}Chat</button>` : ''}
                  ${['applied', 'shortlisted'].includes(a.status) ? `<button class="btn btn-quiet btn-sm" data-action="g-decline" data-id="${a.id}" aria-label="Decline">${ic('x')}</button>` : ''}
                </div>
              </div>`;
            }).join('') : `<div class="applicant" style="grid-template-columns:1fr"><span class="subtle" style="font-size:13.5px">No applicants yet. Verified BUETians will appear here as they apply.</span></div>`}
          </div>`;
        }).join('') : emptyState('file-plus', 'No posts yet', 'Post a tuition and applicants will appear here.', '#/post', 'Post a tuition')}
      </div>
    </div>`;
  }

  // ---------- Messages ----------
  let activeThread = null;
  function myThreads() {
    if (state.role === 'tutor') return state.threads.filter((t) => t.tutorId === ME_TUTOR);
    if (state.role === 'guardian') return state.threads.filter((t) => t.guardianId === ME_GUARDIAN);
    return [];
  }
  const myBy = () => (state.role === 'tutor' ? 't' : 'g');
  const otherName = (th) => state.role === 'tutor' ? D.guardians[th.guardianId].short : D.tutors[th.tutorId].short;

  function renderMessages() {
    if (state.role === 'guest') return gate('Messages', 'Chat opens between a guardian and a tutor once the tutor is shortlisted. Pick a persona to see it.');
    const threads = myThreads().sort((a, b) => b.messages.at(-1).ts - a.messages.at(-1).ts);
    if (!threads.find((t) => t.id === activeThread)) activeThread = threads[0]?.id || null;
    app.innerHTML = `
    <div class="container">
      <div class="page-head"><h1>Messages</h1><p>Conversations unlock after shortlisting — no cold calls, no spam.</p></div>
      ${note('Messages are simulated: send something and the other side replies automatically after a moment. Quick replies help guardians and tutors settle details fast.')}
      <div class="card chat">
        <div class="chat-list"${idea('Each conversation is tied to one tuition post, so context is never lost.')}>
          <div class="chat-list-head">Inbox <span class="subtle mono" style="font-size:12px">${threads.length}</span></div>
          ${threads.length ? threads.map((th) => {
            const p = post(th.postId); const last = th.messages.at(-1);
            return `<button class="thread-item ${th.id === activeThread ? 'active' : ''}" data-action="open-thread" data-id="${th.id}">
              <span class="avatar ${state.role === 'tutor' ? 'warm' : ''}">${initials(otherName(th))}</span>
              <span class="t-main"><span class="t-top"><b>${esc(otherName(th))}${th.unread ? ' <span class="nav-badge" style="margin-left:4px">1</span>' : ''}</b><time>${ago(last.ts)}</time></span>
              <span class="t-post">${esc(p ? p.title : '')}</span><span class="t-last">${last.by === myBy() ? 'You: ' : ''}${esc(last.text)}</span></span>
            </button>`;
          }).join('') : `<div class="popover-empty">No conversations yet.</div>`}
        </div>
        <div class="chat-main" id="chat-main"></div>
      </div>
    </div>`;
    drawThread();
  }

  function drawThread() {
    const main = $('#chat-main'); if (!main) return;
    const th = state.threads.find((t) => t.id === activeThread);
    if (!th) { main.innerHTML = `<div class="chat-empty"><div>${ic('message-square')}<p style="margin-top:8px">Select a conversation</p></div></div>`; icons(); return; }
    if (th.unread) { th.unread = false; save(); renderHeader(); }
    const p = post(th.postId);
    const quick = state.role === 'tutor' ? ['Can we do a trial class?', 'Which chapters should we start with?', 'Is 6:30 PM okay?'] : ['When can you start?', 'Can you come for a trial class?', 'Please share your plan for the first month.'];
    main.innerHTML = `
      <div class="chat-head"><div style="display:flex;gap:10px;align-items:center"><span class="avatar ${state.role === 'tutor' ? 'warm' : ''}">${initials(otherName(th))}</span><div><b>${esc(otherName(th))}</b><small>${esc(p ? p.title : '')}</small></div></div>
        ${p ? `<button class="btn btn-ghost btn-sm" data-action="open-post" data-id="${p.id}">${ic('file-text')}View post</button>` : ''}</div>
      <div class="chat-body" id="chat-body">${th.messages.map((m) => `<div class="bubble ${m.by === myBy() ? 'me' : ''}">${esc(m.text)}<time>${ago(m.ts)}</time></div>`).join('')}</div>
      <div class="quick-replies"${idea('One-tap quick replies for common questions.')}>${quick.map((q) => `<button data-action="quick" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <form class="chat-compose" id="chat-form"><input class="input" id="chat-input" placeholder="Write a message" autocomplete="off" aria-label="Message"/><button class="btn btn-primary" aria-label="Send">${ic('send')}</button></form>`;
    const body = $('#chat-body'); body.scrollTop = body.scrollHeight;
    $('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); sendMsg($('#chat-input').value); });
    icons();
  }

  function sendMsg(text) {
    text = text.trim(); if (!text) return;
    const th = state.threads.find((t) => t.id === activeThread); if (!th) return;
    th.messages.push({ by: myBy(), text, ts: Date.now() }); save();
    const threadId = th.id;
    renderMessages();
    const body = $('#chat-body');
    body.insertAdjacentHTML('beforeend', '<div class="typing" id="typing"><span></span><span></span><span></span></div>');
    body.scrollTop = body.scrollHeight;
    const replies = state.role === 'tutor'
      ? ['Sounds good. Let’s confirm the time tomorrow.', 'Thank you, that works for us.', 'Sure — please bring the chapter list on day one.']
      : ['Yes, I can make that work.', 'Of course. I’ll prepare a short diagnostic test for the first class.', 'Thanks! Looking forward to it.'];
    setTimeout(() => {
      const t2 = state.threads.find((t) => t.id === threadId); if (!t2) return;
      t2.messages.push({ by: myBy() === 't' ? 'g' : 't', text: replies[Math.floor(Math.random() * replies.length)], ts: Date.now() });
      save();
      if (location.hash.startsWith('#/messages') && activeThread === threadId) renderMessages();
      else { t2.unread = true; save(); renderHeader(); }
    }, 1400);
  }

  function openChatFor(postId, tutorId) {
    const p = post(postId);
    let th = state.threads.find((t) => t.postId === postId && t.tutorId === tutorId);
    if (!th) {
      th = { id: uid('th'), postId, tutorId, guardianId: p.postedBy.kind === 'guardian' ? p.postedBy.id : 'g1', messages: [{ by: state.role === 'tutor' ? 'g' : 't', text: state.role === 'tutor' ? 'Hello! You have been shortlisted. Feel free to ask anything.' : 'Thank you for shortlisting me. Happy to answer any questions.', ts: Date.now() - 60000 }] };
      state.threads.push(th); save();
    }
    activeThread = th.id; location.hash = '#/messages';
  }

  // ======================================================
  // ROUTER
  // ======================================================
  function render() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [route, arg] = raw.split('?')[0].split('/');
    $('#mobile-nav').hidden = true;
    $('#notif-pop').hidden = true;
    switch (route) {
      case 'tuitions': renderTuitions(); break;
      case 'tuition': renderTuitions(arg); break;
      case 'post': renderPostForm(); break;
      case 'dashboard': renderDashboard(); break;
      case 'messages': renderMessages(); break;
      default: renderHome();
    }
    renderHeader();
    icons();
  }

  let lastRoute = null;
  window.addEventListener('hashchange', () => {
    const r = location.hash.split('?')[0];
    const isModalRoute = r.startsWith('#/tuition/');
    if (!isModalRoute) closeModal();
    if (isModalRoute && lastRoute === '#/tuitions') { openPost(r.split('/')[2]); lastRoute = '#/tuitions'; return; }
    if (r !== lastRoute) window.scrollTo(0, 0);
    lastRoute = isModalRoute ? '#/tuitions' : r;
    render();
  });

  // ======================================================
  // EVENTS (delegated)
  // ======================================================
  document.addEventListener('click', (e) => {
    // close notifications popover when clicking outside
    if (!e.target.closest('.notif-wrap')) $('#notif-pop').hidden = true;

    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (e.target.closest('[data-stop]')) return;
    const { action, id } = el.dataset;
    // nested buttons in cards shouldn't open the card
    if (action !== 'open-post') e.stopPropagation();

    switch (action) {
      case 'toggle-idea': setIdea(!document.body.classList.contains('idea-on')); break;
      case 'toggle-menu': $('#mobile-nav').hidden = !$('#mobile-nav').hidden; break;
      case 'toggle-notifs': { const p = $('#notif-pop'); if (p.hidden) renderNotifs(); p.hidden = !p.hidden; break; }
      case 'read-all': if (state.role !== 'guest') { state.notifications[state.role].forEach((n) => (n.read = true)); save(); renderNotifs(); renderHeader(); } break;
      case 'close-modal': closeModal(); break;
      case 'open-post':
        if (e.target.closest('button, a, select, input') && e.target.closest('[data-action]') !== el) return;
        openPost(id); break;
      case 'apply': openApply(id); break;
      case 'save-post': {
        const i = state.saved.indexOf(id);
        i >= 0 ? state.saved.splice(i, 1) : state.saved.push(id); save();
        toast(i >= 0 ? 'Removed from saved.' : 'Saved. Find it in your dashboard.', i >= 0 ? 'bookmark' : 'bookmark-check');
        if ($('#list')) updateList(); else if (location.hash.startsWith('#/dashboard')) render(); else {
          el.classList.toggle('saved', i < 0); el.innerHTML = ic(i < 0 ? 'bookmark-check' : 'bookmark'); icons();
        }
        break;
      }
      case 'share-post': {
        const url = location.href.split('#')[0] + '#/tuition/' + id;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copied to clipboard.', 'link'), () => toast('Link: ' + url, 'link'));
        break;
      }
      case 'report-post': closeModal(); toast('Thanks — a moderator will review this post.', 'flag'); break;
      case 'signin': openSignin(); break;
      case 'choose-role': {
        const r = el.dataset.role;
        state.role = r === 'new' ? 'tutor' : r;
        state.verified = r !== 'new';
        save(); closeModal();
        toast(r === 'guardian' ? 'Signed in as the demo guardian.' : r === 'new' ? 'Signed in as a new, unverified BUETian.' : 'Signed in as the demo tutor.', 'user-round-check');
        render();
        if (r === 'new' && !location.hash.startsWith('#/dashboard')) location.hash = '#/dashboard';
        break;
      }
      case 'signout': state.role = 'guest'; save(); closeModal(); toast('Signed out.', 'log-out'); render(); break;
      case 'verify': openVerify(); break;
      case 'reset-demo':
        state = seed(); save(); filters.levels.clear(); filters.mediums.clear();
        Object.assign(filters, { q: '', area: '', gender: 'Any', minSalary: 0, openOnly: false, savedOnly: false, sort: 'new' });
        closeModal(); render(); toast('Demo data restored.', 'rotate-ccw'); break;
      case 'how-tab': drawSteps(el.dataset.tab); break;
      case 'toggle-filters': $('#filters').classList.toggle('open'); break;
      case 'clear-filters':
        filters.levels.clear(); filters.mediums.clear();
        Object.assign(filters, { q: '', area: '', gender: 'Any', minSalary: 0, openOnly: false, savedOnly: false });
        renderTuitions(); break;
      case 'drop-filter': {
        const { k, v } = el.dataset;
        if (k === 'level') filters.levels.delete(v); else if (k === 'medium') filters.mediums.delete(v);
        else if (k === 'area') filters.area = ''; else if (k === 'gender') filters.gender = 'Any';
        else if (k === 'minSalary') filters.minSalary = 0; else filters[k] = false;
        const q = filters.q; renderTuitions(); filters.q = q; break;
      }
      case 'dash-tab': dashTab = el.dataset.tab; render(); break;
      case 'withdraw': {
        const a = state.applications.find((x) => x.id === id);
        if (a && confirm('Withdraw this application? The guardian will no longer see it.')) { a.status = 'withdrawn'; save(); render(); toast('Application withdrawn.', 'undo-2'); }
        break;
      }
      case 'simulate': {
        const a = state.applications.find((x) => x.id === id); if (!a) break;
        const p = post(a.postId);
        if (a.status === 'applied') { a.status = 'shortlisted'; notify('tutor', 'star', `You were shortlisted for "${p.title}".`); toast('Guardian shortlisted you. Chat is now unlocked.', 'star'); }
        else if (a.status === 'shortlisted') { a.status = 'confirmed'; p.status = 'booked'; notify('tutor', 'circle-check', `Confirmed for "${p.title}". Contact details unlocked.`); dashTab = 'confirmed'; toast('Confirmed! Contact details are now visible.', 'circle-check'); }
        save(); render(); break;
      }
      case 'g-shortlist': case 'g-confirm': case 'g-decline': {
        const a = state.applications.find((x) => x.id === id); if (!a) break;
        const p = post(a.postId); const t = D.tutors[a.tutorId];
        if (action === 'g-shortlist') { a.status = 'shortlisted'; toast(`${t.short} shortlisted. You can chat now.`, 'star'); }
        if (action === 'g-decline') { a.status = 'declined'; toast(`${t.short} was notified politely.`, 'circle-x'); }
        if (action === 'g-confirm') {
          if (!confirm(`Confirm ${t.short} for this tuition? Other applicants will be declined and the post marked Booked.`)) break;
          a.status = 'confirmed'; p.status = 'booked';
          state.applications.forEach((o) => { if (o.postId === p.id && o.id !== a.id && ['applied', 'shortlisted'].includes(o.status)) o.status = 'declined'; });
          toast(`${t.short} confirmed. Contact details shared with both sides.`, 'circle-check');
        }
        save(); render(); break;
      }
      case 'chat-post': openChatFor(id, ME_TUTOR); break;
      case 'chat-app': { const a = state.applications.find((x) => x.id === id); if (a) openChatFor(a.postId, a.tutorId); break; }
      case 'open-thread': activeThread = id; renderMessages(); break;
      case 'quick': sendMsg(el.dataset.text); break;
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-action-change="post-status"]');
    if (!el) return;
    const p = post(el.dataset.id); p.status = el.value; save();
    toast(`Post marked ${statusLabel[p.status]}.`, 'refresh-cw'); render();
  });

  // "FAQ" footer link scrolls on home
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-scroll]'); if (!a) return;
    e.preventDefault();
    const go = () => { const t = document.getElementById(a.dataset.scroll); t && t.scrollIntoView({ behavior: 'smooth' }); };
    if (location.hash && location.hash !== '#/') { location.hash = '#/'; setTimeout(go, 60); } else go();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); $('#notif-pop').hidden = true; $('#filters')?.classList.remove('open'); }
  });

  // ======================================================
  // IDEA MODE (off by default, not persisted)
  // ======================================================
  const tip = $('#idea-tip');
  const banner = document.createElement('div');
  banner.className = 'idea-banner';
  banner.innerHTML = `${ic('lightbulb')}<span>Idea mode — hover or tap highlighted items to learn what they do</span><button data-action="toggle-idea">Turn off</button>`;
  document.body.appendChild(banner);

  function setIdea(on) {
    document.body.classList.toggle('idea-on', on);
    $('#idea-toggle').setAttribute('aria-pressed', String(on));
    if (!on) tip.hidden = true;
    icons();
  }

  let tipTarget = null;
  function showTip(el) {
    tipTarget = el;
    tip.innerHTML = `<b>${ic('lightbulb')}What this does</b>${esc(el.dataset.idea)}`;
    tip.hidden = false; icons();
    const r = el.getBoundingClientRect(); const tr = tip.getBoundingClientRect();
    let top = r.bottom + 10; if (top + tr.height > innerHeight - 8) top = r.top - tr.height - 10;
    let left = r.left + r.width / 2 - tr.width / 2; left = Math.max(8, Math.min(left, innerWidth - tr.width - 8));
    tip.style.top = Math.max(8, top) + 'px'; tip.style.left = left + 'px';
  }
  document.addEventListener('mouseover', (e) => {
    if (!document.body.classList.contains('idea-on')) return;
    const el = e.target.closest('[data-idea]');
    if (el && el !== tipTarget) showTip(el);
    else if (!el) { tip.hidden = true; tipTarget = null; }
  });
  document.addEventListener('focusin', (e) => {
    if (!document.body.classList.contains('idea-on')) return;
    const el = e.target.closest('[data-idea]'); if (el) showTip(el);
  });
  window.addEventListener('scroll', () => { tip.hidden = true; tipTarget = null; }, { passive: true });

  // ---------- boot ----------
  lastRoute = location.hash.split('?')[0];
  render();
})();
