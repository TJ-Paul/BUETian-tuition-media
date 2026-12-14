/* BUETian Tuition — front-end prototype (no backend). State lives in localStorage. */
(() => {
  'use strict';

  const D = window.DEMO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const STORE = 'buetian-tuition-demo-v5';

  // ---------- helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (name, cls = '') => `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ''}></i>`;
  const tk = (n) => '৳' + Number(n).toLocaleString('en-IN');
  const initials = (name) => name.replace(/^(Mrs?\.|Ms\.)\s*/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const idea = (text) => ` data-idea="${esc(text)}"`;
  const note = (text) => `<div class="idea-note">${ic('lightbulb')}<div>${text}</div></div>`;
  const uid = (p) => p + Math.random().toString(36).slice(2, 8);
  const icons = () => window.lucide && window.lucide.createIcons();
  const cap = (x) => x[0].toUpperCase() + x.slice(1);
  const goOrRender = (h) => { if (location.hash === h) render(); else location.hash = h; };
  const isPhone = () => window.matchMedia('(max-width: 860px)').matches;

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

  // ---------- language and theme (saved on this device) ----------
  const pref = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  let LANG = pref('lang') === 'bn' ? 'bn' : 'en';
  // A key heading's second line in the other language: Bangla under English, English under Bangla
  const altLine = (en, bn) => `<p class="alt-line" data-no-tr lang="${LANG === 'bn' ? 'en' : 'bn'}">${esc(LANG === 'bn' ? en : bn)}</p>`;
  function setDark(on) {
    document.body.classList.toggle('dark', on);
    try { localStorage.setItem('theme', on ? 'dark' : 'light'); } catch { /* ignore */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? '#1A221D' : '#FFFFFF');
  }
  // Switching language reloads: every page is rebuilt from scratch in the chosen language.
  function setLang(l) { try { localStorage.setItem('lang', l); } catch { /* ignore */ } location.reload(); }

  // ---------- state ----------
  function seed() {
    return {
      v: 5,
      role: 'guest', // guest | tutor | guardian
      verified: true,
      posts: structuredClone(D.posts),
      applications: structuredClone(D.applications),
      threads: structuredClone(D.threads),
      notifications: structuredClone(D.notifications),
      saved: ['p6', 'p12'],
      savedTutors: ['t7'],
      interested: [],
      qa: structuredClone(D.qa),
      requests: structuredClone(D.requests),
      engagements: D.engagements.map((e) => ({ ...structuredClone(e), classes: genClasses(e), paid: genPaid(e) })),
      alerts: [{ id: 'al1', label: 'HSC · Physics', f: { q: 'physics', levels: ['hsc'], mediums: [], area: '', gender: 'Any', minSalary: 0, openOnly: true, savedOnly: false, sort: 'new' }, ts: Date.now() - 864e5 * 12 }],
      profile: {
        tutor: { bio: D.tutors.t0.bio, subjects: [...D.tutors.t0.strengths], areas: ['Palashi', 'Azimpur', 'Dhanmondi', 'Shantinagar'], available: true, headline: D.listings.t0.headline, rateMin: D.listings.t0.rate[0], rateMax: D.listings.t0.rate[1], listed: true, ad: structuredClone(D.ads.t0) },
        guardian: { area: 'Dhanmondi', contact: 'In-app chat first', about: 'Two children, Class 5 and HSC 1st year. We value punctuality and regular progress updates.' },
      },
    };
  }

  // ---------- dates ----------
  const DAY = 864e5;
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const monthKey = (d = new Date()) => dayKey(d).slice(0, 7);
  const monthName = (d = new Date()) => d.toLocaleString('en-US', { month: 'long' });
  // A class entry: { d: 'YYYY-MM-DD', by: 't' | 'g', ok: confirmed by the other side, disputed?, ts }
  function genClasses(e) {
    const out = [];
    const start = new Date(Math.max(e.startedAt, Date.now() - 95 * DAY)); start.setHours(12, 0, 0, 0);
    const end = new Date(); end.setHours(0, 0, 0, 0);
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      if (!e.dow.includes(d.getDay())) continue;
      const h = (Math.floor(d.getTime() / DAY) * 37 + e.id.charCodeAt(1) * 11) % 100;
      if (h < 87) out.push({ d: dayKey(d), by: h % 9 === 0 ? 'g' : 't', ok: true, ts: d.getTime() });
    }
    if (e.seedPending && out.length) Object.assign(out[out.length - 1], { by: e.seedPending, ok: false });
    return out;
  }
  function genPaid(e) {
    const paid = {}; const d = new Date(e.startedAt); d.setDate(1);
    const cur = monthKey();
    while (monthKey(d) < cur) { paid[monthKey(d)] = 'g'; d.setMonth(d.getMonth() + 1); }
    if (e.paidThisMonth) paid[cur] = 'g';
    return paid;
  }
  let state;
  try { state = JSON.parse(localStorage.getItem(STORE)); } catch { state = null; }
  if (!state || state.v !== 5) state = seed();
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

  // ---------- peak moments: a stamped card instead of a passing toast ----------
  // The first one also asks for feedback, right at the high point of the demo.
  function celebrate({ stamp, title, line, go, goLabel }) {
    let ask = false;
    try { ask = !localStorage.getItem('fb-asked'); if (ask) localStorage.setItem('fb-asked', '1'); } catch { /* ignore */ }
    openModal(`<div class="modal-pad cel">
      <span class="cel-stamp" aria-hidden="true">${stamp}</span>
      <h2>${title}</h2>
      <p class="modal-lead">${line}</p>
      <div class="modal-actions"><button class="btn btn-quiet" data-action="close-modal">Close</button>${go ? `<a class="btn btn-primary" href="${go}" data-action="close-modal">${goLabel}</a>` : ''}</div>
      ${ask ? `<div class="cel-ask"><b>That's the demo in action.</b><span>What would make it better? I read every message.</span>
        <div class="dn-links"><a href="mailto:tjpaul770@gmail.com?subject=BUETian%20Tuition%20feedback" data-no-tr>${ic('mail')}<span>Email</span></a><a href="https://www.facebook.com/turjjo.paul" target="_blank" rel="noopener" data-no-tr>${ic('facebook')}<span>Facebook</span></a></div></div>` : ''}
    </div>`, 'sm');
  }
  const celebrateLater = (opts) => setTimeout(() => celebrate(opts), 150); // after a page change has settled

  // ---------- header ----------
  function renderHeader() {
    const route = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || '';
    const navRoute = ['tuition', 'tutors', 'tutor'].includes(route) ? 'tuitions' : route;
    $$('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === navRoute));
    const tabRoute = ['tuition', 'tutors', 'tutor'].includes(route) ? 'tuitions' : route === 'dashboard' ? 'profile' : route === 'post' ? '' : route;
    $$('.tabbar a').forEach((a, i) => { const on = a.dataset.tab === tabRoute; a.classList.toggle('active', on); if (on) a.closest('.tabbar').style.setProperty('--ti', i); });
    $('.tabbar')?.classList.toggle('no-active', !$('.tabbar a.active'));
    const searchHref = state.role === 'guardian' ? '#/tutors' : '#/tuitions';
    $$('.main-nav a[data-nav="tuitions"], .hdr-search, .tabbar a[data-tab="tuitions"]').forEach((a) => a.setAttribute('href', searchHref));
    $$('.hdr-search').forEach((a) => a.classList.toggle('active', ['tuitions', 'tuition', 'tutors', 'tutor'].includes(route)));
    const u = me();
    const cr = roleOf(currentRole());
    const who = !u ? null : state.role === 'tutor' && !state.verified ? { init: 'NB', name: 'New BUETian', full: 'New BUETian' } : { init: initials(u.name), name: u.short, full: u.name };
    $('#account-slot').innerHTML = u
      ? `<div class="acct-wrap"><button class="account-btn" data-action="toggle-account" aria-haspopup="menu"${idea('Your account: profile, dashboard, messages — and Switch role to see the demo from another side, without reloading.')}>
           <span class="avatar ${state.role === 'guardian' ? 'warm' : ''}">${who.init}</span>
           <span class="name">${esc(who.name)}</span>${ic('chevron-down')}
         </button>
         <div class="popover menu" id="acct-pop" role="menu" hidden>
           <div class="menu-head"><span class="avatar ${state.role === 'guardian' ? 'warm' : ''}">${who.init}</span><div><b>${esc(who.full)}</b><small>${{ tutor: 'Verified tutor', new: 'Not verified yet', guardian: 'Guardian' }[cr.key]}</small></div></div>
           <a href="#/profile" role="menuitem">${ic('circle-user-round')}Profile</a>
           <a href="#/dashboard" role="menuitem">${ic('layout-dashboard')}Dashboard</a>
           <a href="#/messages" role="menuitem">${ic('message-square')}Messages</a>
           <div class="menu-sep"></div>
           <button role="menuitem" data-action="signin">${ic('arrow-left-right')}Switch role</button>
           <button role="menuitem" data-action="toggle-dark">${ic(document.body.classList.contains('dark') ? 'sun' : 'moon')}${document.body.classList.contains('dark') ? 'Light mode' : 'Dark mode'}</button>
           <button role="menuitem" data-action="reset-demo">${ic('rotate-ccw')}Reset demo data</button>
         </div></div>`
      : `<button class="btn btn-primary btn-sm" data-action="signin"${idea('Pick a role to explore the demo: tutor, new BUETian or guardian. Switches instantly, no reload.')}>Choose role</button>`;
    // badges
    const notes = state.role === 'guest' ? [] : state.notifications[state.role];
    $('#notif-dot').hidden = !notes.some((n) => !n.read);
    const unreadThreads = state.role === 'guest' ? 0 : myThreads().filter((t) => t.unread).length;
    $$('#msg-badge, #msg-badge-2').forEach((b) => { b.hidden = !unreadThreads; b.textContent = unreadThreads; });
    icons();
  }

  function renderNotifs() {
    const pop = $('#notif-pop');
    const list = state.role === 'guest' ? [] : state.notifications[state.role];
    pop.innerHTML = `<div class="popover-head">Notifications ${list.length ? `<button class="link-btn" data-action="read-all" style="font-size:12.5px">Mark all read</button>` : ''}</div>
      ${state.role === 'guest' ? `<div class="popover-empty">Pick a role from the top-right to see notifications.</div>`
        : list.length ? list.slice(0, 8).map((n) => `<div class="notif-item ${n.read ? '' : 'unread'}">${ic(n.icon)}<div>${esc(n.text)}<time>${ago(n.ts)}</time></div></div>`).join('')
        : `<div class="popover-empty">You're all caught up.</div>`}`;
    icons();
  }

  // ---------- post card (compact) ----------
  function postCard(p, opts = {}) {
    const a = state.role === 'tutor' ? myApp(p.id) : null;
    const saved = state.saved.includes(p.id);
    let action;
    if (opts.preview) action = `<span class="btn btn-primary btn-sm">Apply</span>`;
    else if (isMine(p)) action = `<a class="btn btn-ghost btn-sm" href="#/dashboard" data-stop>Manage</a>`;
    else if (a) action = `<span class="pill ${a.status}">${ic(appStatusIcon[a.status])}${cap(a.status)}</span>`;
    else if (p.status === 'booked') action = `<span class="pc-closed">Booked</span>`;
    else action = `<button class="btn btn-primary btn-sm" data-action="apply" data-id="${p.id}"${opts.ideas ? idea('Apply in one step with a short note. Guests are asked to sign in; unverified tutors are asked to verify first.') : ''}>Apply</button>`;
    const meta = [p.area, `${p.days} days/week`, p.medium];
    if (p.tutorGender !== 'Any') meta.push(`${p.tutorGender} tutor`);
    const tags = [];
    if (p.status !== 'open') tags.push(`<span class="status ${p.status}">${statusLabel[p.status]}</span>`);
    if (p.postedBy.kind === 'relay') tags.push(`<span class="tag-relay">${ic('repeat-2')}Relayed</span>`);

    return `<article class="post-card ${p.status === 'booked' ? 'is-booked' : ''}" data-action="open-post" data-id="${p.id}" id="card-${p.id}"${opts.ideas ? idea('A tuition at a glance. Tap the card for every detail: institution, schedule, notes, who posted it and how many applied.') : ''}>
      <div class="pc-head">
        <div class="pc-titles">
          ${tags.length ? `<div class="pc-tags">${tags.join('')}</div>` : ''}
          <h3 class="post-title">${esc(p.title)}</h3>
          <p class="pc-meta">${meta.map(esc).join('<span class="dot"></span>')}</p>
        </div>
        <button class="save-btn ${saved ? 'saved' : ''}" data-action="save-post" data-id="${p.id}" aria-label="${saved ? 'Remove from saved' : 'Save post'}"${opts.ideas ? idea('Bookmark a post to revisit it from your dashboard or the "Saved only" filter.') : ''}>${ic(saved ? 'bookmark-check' : 'bookmark')}</button>
      </div>
      <div class="pc-foot">
        <div class="pc-money"><span class="mono">${salaryText(p)}</span><span class="pc-time">${ago(p.postedAt)}</span></div>
        <div class="post-actions">${action}</div>
      </div>
    </article>`;
  }

  // A guardian's (or relayer's) note, shown the same way everywhere
  const guardianNote = (p, cls = '') => `<figure class="g-note ${cls}">
      <figcaption>${ic('message-square-quote')}Note</figcaption>
      <blockquote>${esc(p.notes)}</blockquote>
    </figure>`;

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
        <div class="detail-groups"${idea('The details in three groups: who the student is, when and where, and the money.')}>
          <section class="dg"><h4>${ic('graduation-cap')}Student</h4><dl>
            <div><dt>Class</dt><dd>${esc(p.klass)}</dd></div>
            <div><dt>Medium</dt><dd>${esc(p.medium)}</dd></div>
            <div><dt>Institution</dt><dd>${esc(p.institution)}</dd></div>
            <div><dt>Student</dt><dd>${esc(p.studentGender)}</dd></div>
          </dl></section>
          <section class="dg"><h4>${ic('map-pin')}When and where</h4><dl>
            <div><dt>Location</dt><dd>${esc(p.area)} · ${esc(p.location)}</dd></div>
            <div><dt>Schedule</dt><dd>${p.days} days/week · ${esc(p.time)}</dd></div>
            <div><dt>Start</dt><dd>${esc(p.start)}</dd></div>
          </dl></section>
          <section class="dg"><h4>${ic('wallet')}Money and tutor</h4><dl>
            <div><dt>Salary</dt><dd class="mono">${salaryText(p)}</dd></div>
            <div><dt>Media fee</dt><dd style="color:var(--accent)">${tk(0)} — none</dd></div>
            <div><dt>Tutor preference</dt><dd>${p.tutorGender === 'Any' ? 'Male / Female' : esc(p.tutorGender)}</dd></div>
          </dl></section>
        </div>
        <div class="detail-section"><h4>Subjects</h4><div class="tag-list">${p.subjects.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>
        ${p.notes ? guardianNote(p) : ''}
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
    if (state.role === 'guest') return openSignin('Switch to a tutor role to apply');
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
      save(); closeModal(); render();
      celebrate({ stamp: 'Applied', title: 'Application sent', line: `${esc(p.title)}. The guardian sees your note and profile; you'll be notified when they shortlist.`, go: '#/dashboard', goLabel: 'Track it' });
    });
  }

  // ---------- demo roles ----------
  const ROLES = [
    { key: 'tutor', icon: 'graduation-cap', title: 'Tutor', sub: 'A verified BUET student looking for tuitions', start: '#/tuitions' },
    { key: 'new', icon: 'id-card', title: 'New BUETian', sub: 'Not verified yet — try the verification flow', start: '#/profile' },
    { key: 'guardian', icon: 'house', title: 'Guardian', sub: 'A parent looking for a tutor', start: '#/dashboard' },
    { key: 'guest', icon: 'eye', title: 'Just looking', sub: 'Browse as a visitor, no account', start: '#/' },
  ];
  const currentRole = () => state.role === 'tutor' ? (state.verified ? 'tutor' : 'new') : state.role;
  const roleOf = (k) => ROLES.find((r) => r.key === k);
  const roleOption = (r, cls = 'role-opt', mark = true) => { const on = mark && currentRole() === r.key; return `<button class="${cls} ${on ? 'on' : ''}" data-action="choose-role" data-role="${r.key}" role="menuitemradio" aria-checked="${on}">
      <span class="ro-ico">${ic(r.icon)}</span><span class="ro-text"><b>${r.title}</b><small>${r.sub}</small></span><span class="ro-check">${ic('check')}</span></button>` };

  function setRole(k) {
    state.role = k === 'new' ? 'tutor' : k;
    state.verified = k !== 'new';
    save();
  }

  // Used when a feature needs a specific role (e.g. applying as a visitor)
  let signinStay = false;
  function openSignin(msg) {
    signinStay = !!msg;
    openModal(`<div class="modal-pad">
      <h2>${esc(msg || 'Switch role')}</h2>
      <p class="modal-lead">Pick who you want to be in the demo. You can switch again anytime from the top-right.</p>
      ${note('In production: tutors sign in with a BUET email (one-time code) or get verified from their student ID card. Guardians sign up with a phone number. Nothing here asks for real credentials.')}
      <div class="role-list" style="margin-top:18px">${ROLES.map((r) => roleOption(r)).join('')}</div>
    </div>`, 'sm');
  }

  // First visit: ask which role to play
  function showWelcome() {
    const el = document.createElement('div');
    el.className = 'welcome'; el.id = 'welcome';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'welcome-title');
    el.innerHTML = `<div class="welcome-card">
      <svg class="welcome-mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#111418"/><circle cx="20" cy="11.6" r="3.7" fill="#2FB58A"/><path d="M8.5 18.2c4-1.1 8-.3 11.5 2.3v12c-3.5-2.6-7.5-3.4-11.5-2.3z" fill="#fff"/><path d="M31.5 18.2c-4-1.1-8-.3-11.5 2.3v12c3.5-2.6 7.5-3.4 11.5-2.3z" fill="#fff" fill-opacity=".7"/></svg>
      <h1 id="welcome-title">Welcome to BUETian Tuition</h1>
      <p>A demo of a zero-fee tuition board for BUET students. Who do you want to be?</p>
      <div class="guide-cta-wrap">
        <button class="glow-btn welcome-guide" data-action="open-guide">${ic('book-open')}<span>New here? See everything this app can do</span>${ic('arrow-right')}</button>
      </div>
      <div class="role-list">${ROLES.map((r) => roleOption(r, 'role-opt welcome-opt', false)).join('')}</div>
      <small class="welcome-foot">${ic('repeat')}Switch roles anytime from the top right. All data is fictional.</small>
    </div>`;
    document.body.appendChild(el);
    document.body.style.overflow = 'hidden';
    icons();
    setTimeout(() => $('.welcome-opt', el)?.focus({ preventScroll: true }), 50);
  }
  function closeWelcome() {
    const el = $('#welcome'); if (!el) return;
    el.classList.add('out'); document.body.style.overflow = '';
    setTimeout(() => el.remove(), 260);
    maybeSpotlight();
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
  const QUICK_G = [
    { label: 'Physics', set: () => tf.subjects.add('Physics') },
    { label: 'Higher Math', set: () => tf.subjects.add('Higher Math') },
    { label: 'English', set: () => tf.subjects.add('English') },
    { label: 'Dhanmondi', set: () => (tf.area = 'Dhanmondi') },
    { label: 'Female tutor', set: () => (tf.gender = 'Female') },
    { label: 'Online classes', set: () => (tf.mode = 'Online') },
  ];

  function renderHome() {
    const g = state.role === 'guardian';
    app.innerHTML = `
    <section class="hero-c">
      <div class="hero-doodles" aria-hidden="true" data-no-tr>
        <svg class="dd d-graph" viewBox="0 0 120 100"><path pathLength="1" d="M12 88 H112"/><path pathLength="1" d="M22 94 V8"/><path pathLength="1" d="M30 18 Q64 150 102 18"/><path pathLength="1" d="M106 84 l6 4 -6 4 M18 14 l4 -6 4 6"/></svg>
        <svg class="dd d-atom" viewBox="0 0 100 100"><ellipse pathLength="1" cx="50" cy="50" rx="42" ry="14"/><ellipse pathLength="1" cx="50" cy="50" rx="42" ry="14" transform="rotate(60 50 50)"/><ellipse pathLength="1" cx="50" cy="50" rx="42" ry="14" transform="rotate(-60 50 50)"/><circle class="fill" cx="50" cy="50" r="4"/></svg>
        <svg class="dd d-int" viewBox="0 0 176 72"><text class="tx" x="2" y="52" font-size="50">∫</text><text class="tx" x="30" y="16" font-size="14">π</text><text class="tx" x="24" y="66" font-size="14">0</text><text class="tx" x="44" y="44" font-size="23">sin x dx = 2</text><path class="hl" pathLength="1" d="M44 56 Q100 50 166 56"/></svg>
        <svg class="dd d-benzene" viewBox="0 0 100 100"><polygon pathLength="1" points="50.0,12.0 82.9,31.0 82.9,69.0 50.0,88.0 17.1,69.0 17.1,31.0"/><circle pathLength="1" cx="50" cy="50" r="22"/></svg>
      </div>
      <div class="container hero-c-grid">
      <div class="hero-c-inner">
        <h1>Tuition for BUETians.<br/><em>Zero media fee.</em></h1>
        ${altLine('Tuition for BUETians, with zero media fee', 'বুয়েটিয়ানদের জন্য টিউশন, মিডিয়া ফি শূন্য')}
        <form class="hero-search" id="hero-search"${idea('Quick search: jumps straight to the tuition board with your search applied.')}>
          ${ic('search')}<input id="hero-q" type="search" placeholder="${g ? 'Subject, area or tutor name' : 'Subject, class or area'}" aria-label="${g ? 'Search tutors' : 'Search tuitions'}" autocomplete="off"/>
          <button type="button" class="hero-filter" data-action="home-filters" aria-label="Filters" title="Filters"${idea('Open every filter at once: class, medium, area, salary and more.')}>${ic('sliders-horizontal')}</button>
          <button class="btn btn-primary" type="submit">Search</button>
        </form>
        <div class="hero-links">
          <a class="glow-btn hero-guide" href="#/guide"${idea('The full guide: every feature explained, with a one-tap copy to paste into Claude for a detailed breakdown.')}>${ic('book-open')}<span>See everything this app can do</span>${ic('arrow-right')}</a>
        </div>
        <div class="dn-links hero-contact">
            <a href="mailto:tjpaul770@gmail.com?subject=BUETian%20Tuition" aria-label="Email Turjjo Paul" title="tjpaul770@gmail.com" data-no-tr>${ic('mail')}<span>Email</span></a>
            <a href="https://www.facebook.com/turjjo.paul" target="_blank" rel="noopener" aria-label="Turjjo Paul on Facebook" title="Turjjo Paul on Facebook" data-no-tr>${ic('facebook')}<span>Facebook</span><span class="fb-hand" aria-hidden="true">${ic('pointer')}<i></i></span></a>
        </div>
        <p class="demo-note"${idea('This is a working demo. The maker is looking for feedback, ideas and collaborators.')}>
          <span class="dn-tag">Demo</span>
          <span class="dn-text">Have feedback or ideas, or want to build this together?</span>
        </p>
      </div>
      </div>
    </section>`;

    $('#hero-search').addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.role === 'guardian') { resetTf(); tf.q = $('#hero-q').value; location.hash = '#/tutors'; }
      else { resetFilters(); filters.q = $('#hero-q').value; location.hash = '#/tuitions'; }
    });
  }

  // ---------- About (moved off Home to keep it clear) ----------
  function renderAbout() {
    app.innerHTML = `
    <div class="container narrow"><div class="page-head"><h1>How it works</h1>${altLine('How it works', 'যেভাবে কাজ করে')}<p>Why BUETian Tuition exists, and how it stays free.</p></div>
      <div class="hero-meta about-meta"${idea('Demo figures for the pitch. Real numbers would come from the database.')}>
        <span><b class="mono">1,240</b> verified tutors</span><i></i>
        <span><b class="mono">${state.posts.filter((p) => p.status !== 'booked').length + 370}</b> open tuitions</span><i></i>
        <span><b class="mono">${tk(0)}</b> media fee</span>
      </div>
    </div>
    <section class="section-c">
      <div class="container narrow why">
        <div>
          <div class="kicker">Why this exists</div>
          <h2>Keep your whole first month.</h2>
          <p class="muted" style="margin-top:10px">Typical medias take half of a tutor's first salary. Here, nothing — not now, not later.</p>
          <div class="vs"${idea('How this compares with a typical tuition media, point by point.')}>
            <div class="vs-row vs-head"><span></span><span>Typical media</span><span>Here</span></div>
            ${[
              ['Fee', '50–60% of month one', `${tk(0)}`],
              ['Who applies', 'Anyone', 'Verified BUETians'],
              ['Your number', 'Shared early', 'After both confirm'],
              ['Offers you can’t take', 'Lost', 'Relayed to a BUETian'],
            ].map(([k, a, b]) => `<div class="vs-row"><span>${k}</span><span class="vs-bad">${a}</span><span class="vs-good">${ic('check')}${b}</span></div>`).join('')}
          </div>
        </div>
        <div class="receipt"${idea('Fee calculator: drag the slider to see how much a typical media would take from your first month versus here.')}>
          <div class="receipt-head"><span>First month, compared</span><span class="mono">BDT</span></div>
          <div class="receipt-row"><span>Monthly salary</span><span class="mono" id="r-sal">${tk(8000)}</span></div>
          <div class="receipt-row strike"><span>Typical media fee <span class="subtle">(50%)</span></span><span class="mono" id="r-fee">−${tk(4000)}</span></div>
          <div class="receipt-row"><span>Fee here</span><span class="mono">${tk(0)}</span></div>
          <div class="receipt-total"><span style="font-weight:500">You keep</span><span class="mono" id="r-keep">${tk(8000)}</span></div>
          <div class="receipt-slider"><label for="r-range"><span>Adjust salary</span><span class="mono" id="r-range-val">${tk(8000)}</span></label><input type="range" id="r-range" min="3000" max="20000" step="500" value="8000" /></div>
          <p class="receipt-foot">Tutoring two students a year, that's <b class="mono" id="r-year">${tk(8000)}</b> that stays with you.</p>
        </div>
      </div>
    </section>

    <section class="section-c">
      <div class="container narrow">
        <div class="section-head-c">
          <h2>How it works</h2>
          <div class="steps-tabs" role="tablist"${idea('Switch between the tutor journey and the guardian journey.')}>
            <button class="active" data-action="how-tab" data-tab="tutor">Tutors</button>
            <button data-action="how-tab" data-tab="guardian">Guardians</button>
          </div>
        </div>
        <div class="steps" id="steps"></div>
      </div>
    </section>

    <section class="section-c" id="faq">
      <div class="container narrow">
        <div class="section-head-c"><h2>Questions</h2></div>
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

    <section class="section-c" style="padding-bottom:96px">
      <div class="container narrow">
        <div class="cta-band">
          <div><h2>Have a tuition you can't take?</h2><p class="muted" style="margin-top:6px">Relay it to a fellow BUETian in under a minute.</p></div>
          <a href="#/post?relay=1" class="btn btn-primary">${ic('repeat-2')}Relay a tuition</a>
        </div>
      </div>
    </section>`;
    drawSteps('tutor');
    const range = $('#r-range');
    range.addEventListener('input', () => {
      const v = Number(range.value);
      $('#r-sal').textContent = tk(v); $('#r-fee').textContent = '−' + tk(v / 2); $('#r-keep').textContent = tk(v);
      $('#r-range-val').textContent = tk(v); $('#r-year').textContent = tk(v); // 50% of first month × 2 students
    });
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
  const BOARD = filters; // default for filtered()
  function resetFilters() {
    filters.levels.clear(); filters.mediums.clear();
    Object.assign(filters, { q: '', area: '', gender: 'Any', minSalary: 0, openOnly: false, savedOnly: false, sort: 'new' });
  }
  const snapFilters = () => ({ ...filters, levels: [...filters.levels], mediums: [...filters.mediums] });
  const fromSnap = (f) => ({ ...f, levels: new Set(f.levels), mediums: new Set(f.mediums) });
  function filterLabel(f) {
    const parts = [];
    if (f.q.trim()) parts.push(`“${f.q.trim()}”`);
    f.levels.forEach((l) => parts.push(D.LEVELS[l].replace(/ \(.*\)/, '')));
    f.mediums.forEach((m) => parts.push(m));
    if (f.area) parts.push(f.area);
    if (f.gender !== 'Any') parts.push(f.gender + ' tutor');
    if (f.minSalary) parts.push(tk(f.minSalary) + '+');
    return parts.join(' · ') || 'All new tuitions';
  }
  const QUICK = [
    { label: 'HSC', set: (f) => f.levels.add('hsc') },
    { label: 'Physics', set: (f) => (f.q = 'physics') },
    { label: 'Dhanmondi', set: (f) => (f.area = 'Dhanmondi') },
    { label: 'English medium', set: (f) => f.mediums.add('English medium') },
    { label: 'Admission prep', set: (f) => f.levels.add('admission') },
    { label: '৳10k+', set: (f) => (f.minSalary = 10000) },
  ];

  function renderTuitions(openId) {
    const levelCounts = Object.keys(D.LEVELS).map((k) => [k, state.posts.filter((p) => p.level === k).length]);
    app.innerHTML = `
    <div class="container narrow">
      <div class="me-switch explore-switch"><a href="#/tuitions" class="active">Tuitions</a><a href="#/tutors">Tutors</a></div>
      ${note('This board is the heart of the platform. Try searching (for example "physics"), combining filters, saving posts, or clicking a card to see full details and apply.')}
      <div class="board">
        <aside class="filters" id="filters">
          <div class="sheet-grip" aria-hidden="true"></div>
          <div class="filters-head"><h3 style="font-size:17px">Filters</h3><button class="icon-btn" data-action="toggle-filters" aria-label="Close filters">${ic('x')}</button></div>
          <div class="f-group"><h4>Sort by</h4>
            <select class="select" id="sort" aria-label="Sort" style="width:100%"${idea('Sort by newest, highest salary, or fewest applicants (better odds).')}>
              <option value="new" ${filters.sort === 'new' ? 'selected' : ''}>Newest</option>
              <option value="salary" ${filters.sort === 'salary' ? 'selected' : ''}>Highest salary</option>
              <option value="few" ${filters.sort === 'few' ? 'selected' : ''}>Fewest applicants</option>
            </select>
          </div>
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
          <div class="filters-foot">
            <button class="btn btn-ghost" data-action="clear-filters">Clear</button>
            <button class="btn btn-primary" data-action="toggle-filters" id="show-results">Show results</button>
          </div>
        </aside>
        <div class="drawer-backdrop" data-action="toggle-filters"></div>
        <section>
          <div class="toolbar">
            <label class="search"${idea('Searches titles, subjects, areas, institutions and notes.')}>${ic('search')}<input id="q" type="search" placeholder="Search subject, class or area" value="${esc(filters.q)}" aria-label="Search tuitions"/></label>
            <button class="btn btn-ghost filter-btn" data-action="toggle-filters"${idea('All filters live in one panel: class, medium, area, tutor preference, minimum salary, open-only and saved-only.')}>${ic('sliders-horizontal')}<span>Filters</span><span class="fcount" id="fcount" hidden></span></button>
            <button class="btn btn-ghost alert-btn" data-action="save-alert" aria-label="Alerts"${idea('Alerts: while searching, tap to save the search — new matches land in your notifications. Not searching? Tap to see your saved alerts.')}>${ic('bell-plus')}<span>Alert me</span>${state.role === 'tutor' && state.alerts.length ? `<span class="fcount">${state.alerts.length}</span>` : ''}</button>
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

  function filtered(filters = BOARD) {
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

  // Small ink sketches for empty states, the same family as the Home doodles
  const SKETCHES = [
    '<svg viewBox="0 0 120 100"><path d="M12 88 H112"/><path d="M22 94 V8"/><path d="M30 18 Q64 150 102 18"/></svg>',
    '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="50" rx="42" ry="14"/><ellipse cx="50" cy="50" rx="42" ry="14" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="42" ry="14" transform="rotate(-60 50 50)"/><circle class="fill" cx="50" cy="50" r="4"/></svg>',
    '<svg viewBox="0 0 100 90"><path d="M10 80 L90 80 L32 12 Z"/><path d="M74 80 A16 16 0 0 0 79 68"/><path d="M32 80 V68 H44"/></svg>',
    '<svg viewBox="0 0 140 60"><path d="M4 32 q8 -16 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0"/><path class="hi" d="M20 52 L120 52"/></svg>',
  ];
  const sketch = (seed = '') => `<span class="sketch" aria-hidden="true">${SKETCHES[[...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 0) % SKETCHES.length]}</span>`;

  // Search pages start empty: results appear only once you type or pick a filter.
  function searchStart(kind) {
    const tutors = kind === 'tutors';
    const chips = tutors ? QUICK_G.map((q, i) => `<button class="chip-link" data-action="quick-tf" data-i="${i}">${q.label}</button>`)
      : QUICK.map((q, i) => `<button class="chip-link" data-action="quick-filter" data-i="${i}">${q.label}</button>`);
    return `<div class="search-start"${idea('Search starts empty to stay calm. Type, tap a shortcut, or open Filters — results appear right away.')}>
      ${sketch(tutors ? 'b' : 'a')}
      <h3>${tutors ? 'Find the right tutor' : 'Find a tuition'}</h3>
      <p>${tutors ? 'Type a subject, area or name — or tap a shortcut.' : 'Type a subject, class or area — or tap a shortcut.'}</p>
      <div class="hero-chips">${chips.join('')}</div>
      <a class="link-arrow" href="#/explore">Or swipe through everything in Explore ${ic('arrow-right')}</a>
    </div>`;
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
    const fc = $('#fcount'); fc.hidden = !chips.length; fc.textContent = chips.length;
    $('#show-results').textContent = `Show ${list.length} result${list.length === 1 ? '' : 's'}`;
    $('#active-filters').innerHTML = chips.map(([k, v, label]) => `<button class="chip" data-action="drop-filter" data-k="${k}" data-v="${esc(v)}">${esc(label)}${ic('x')}</button>`).join('');
    if (!filters.q.trim() && !chips.length) { $('#count').textContent = ''; $('#list').innerHTML = searchStart('tuitions'); icons(); return; }
    $('#list').innerHTML = list.length ? list.map((p, i) => postCard(p, { ideas: i === 0 })).join('')
      : `<div class="empty">${sketch('c')}<h3>No tuitions match these filters</h3><p>Try removing a filter or widening the salary range.</p><button class="btn btn-ghost" data-action="clear-filters">${ic('rotate-ccw')}Clear filters</button></div>`;
    icons();
  }

  // ---------- Post a tuition ----------
  function renderPostForm() {
    if (state.role === 'tutor' && !location.hash.includes('relay=1')) {
      app.innerHTML = `<div class="container narrow">
        <div class="page-head"><h1>What would you like to post?</h1>${altLine('What would you like to post?', 'আপনি কী পোস্ট করতে চান?')}<p>Both are free and reach only the right people.</p></div>
        <div class="choice-grid">
          <a class="choice" href="#/ad"${idea('Build a poster-style ad about yourself — subjects, areas, results, rate. Guardians find it in Explore and Search.')}><span class="ro-ico">${ic('megaphone')}</span><b>Advertise yourself</b><span>Make a tutor poster guardians can find.</span>${ic('arrow-right', 'choice-go')}</a>
          <a class="choice" href="#/post?relay=1"><span class="ro-ico">${ic('repeat-2')}</span><b>Relay a tuition</b><span>Share an offer you can’t take with fellow BUETians.</span>${ic('arrow-right', 'choice-go')}</a>
        </div>
      </div>`;
      return;
    }
    // Who is posting follows the role: tutors relay an offer, everyone else posts as a guardian.
    const relay = state.role === 'tutor';
    const f = { who: relay ? 'relay' : 'guardian', level: 'hsc', klass: 'HSC 1st year', medium: 'Bangla medium', subjects: ['Physics', 'Higher Math'], institution: '', area: 'Dhanmondi', location: '', days: 3, time: 'After 5:00 PM', min: 7000, max: 9000, negotiable: false, tutorGender: 'Any', studentGender: 'Female', start: 'ASAP', notes: '' };
    app.innerHTML = `
    <div class="container">
      <div class="page-head"><h1>${relay ? 'Relay a tuition' : 'Post a tuition'}</h1><p>${relay
        ? 'Share an offer you can’t take with fellow BUETians — instead of a paid media.'
        : `Free, and it reaches only verified BUET students. <a class="link-arrow" style="display:inline-flex" href="#/tutors">Or pick a tutor yourself ${ic('arrow-right')}</a>`}</p></div>
      ${note('The preview on the right updates live as you type, so guardians see exactly what tutors will see. Posting adds the tuition to the board in this demo.')}
      <form class="compose" id="post-form" novalidate>
        <div class="card">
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
    preview();

    form.addEventListener('submit', (e) => {
      e.preventDefault(); read();
      if (!f.subjects.length) { $('#err-subjects').hidden = false; $('#pf-subjects').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (!f.negotiable && f.max < f.min) { $('#err-sal').hidden = false; return; }
      if (!f.klass.trim()) { $('#pf-klass').classList.add('invalid'); $('#pf-klass').focus(); return; }
      const needRole = f.who === 'guardian' ? 'guardian' : 'tutor';
      if (state.role !== needRole) {
        return openSignin(f.who === 'guardian' ? 'Switch to Guardian to publish' : 'Switch to Tutor to relay a post');
      }
      const p = build(uid('p'));
      state.posts.unshift(p);
      state.alerts.forEach((al) => { if (filtered(fromSnap(al.f)).some((x) => x.id === p.id)) notify('tutor', 'bell-ring', `New tuition matches your alert “${al.label}”.`); });
      save();
      celebrateLater(f.who === 'guardian'
        ? { stamp: 'Posted', title: 'Your tuition is live', line: 'Verified BUETians can see it and apply now. Applicants appear in your dashboard.', go: '#/dashboard', goLabel: 'See applicants' }
        : { stamp: 'Relayed', title: 'Thanks for relaying', line: 'Fellow BUETians can see it now, with no media fee for anyone.' });
      location.hash = '#/tuitions';
      setTimeout(() => { const c = $('#card-' + p.id); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.add('flash'); } }, 80);
    });
  }

  // ---------- Dashboard ----------
  let dashTab = null;
  function gate(title, sub) {
    app.innerHTML = `<div class="container gate">
      <h1>${title}</h1><p>${sub}</p>
      ${note('Each role unlocks a different view. You can switch anytime from the role button in the top-right.')}
      <div class="persona-grid">
        <button class="persona" data-action="choose-role" data-role="tutor"><span class="ico">${ic('graduation-cap')}</span><b>Verified tutor</b><span>Applications, shortlists, a confirmed tuition and fee savings.</span><span class="go">Continue ${ic('arrow-right')}</span></button>
        <button class="persona" data-action="choose-role" data-role="new"><span class="ico">${ic('id-card')}</span><b>New BUETian</b><span>Try the student verification flow first.</span><span class="go">Continue ${ic('arrow-right')}</span></button>
        <button class="persona" data-action="choose-role" data-role="guardian"><span class="ico">${ic('house')}</span><b>Guardian</b><span>Review applicants, shortlist and confirm a tutor.</span><span class="go">Continue ${ic('arrow-right')}</span></button>
      </div>
    </div>`;
  }

  const meSwitch = (cur) => `<div class="me-switch" role="tablist"><a href="#/profile" class="${cur === 'profile' ? 'active' : ''}">Profile</a><a href="#/dashboard" class="${cur === 'dashboard' ? 'active' : ''}">Dashboard</a></div>`;
  const stats3 = (items) => `<div class="stats3">${items.map(([v, l, h]) => `<div${h ? idea(h) : ''}><b class="mono">${v}</b><span>${l}</span></div>`).join('')}</div>`;
  const expanded = new Set();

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
    const savedFees = state.verified ? feesSaved() : 0;
    const reqs = state.verified ? state.requests.filter((r) => r.tutorId === ME_TUTOR && r.status !== 'declined') : [];
    const pendingReqs = reqs.filter((r) => r.status === 'pending');
    dashTab = ['requests', 'active', 'confirmed', 'saved', 'past'].includes(dashTab) ? dashTab : (pendingReqs.length ? 'requests' : 'active');
    const lists = { active, confirmed, past };
    const reqRow = (r) => {
      const g = D.guardians[r.guardianId];
      return `<div class="app-row">
        <div style="min-width:0">
          <h4>${esc(r.klass)} — ${esc(r.subjects.join(', '))}</h4>
          <div class="meta"><span>${esc(g.short)}</span><span class="dot"></span><span>${esc(r.area)}</span><span class="dot"></span><span>${r.days} days/week</span><span class="dot"></span><span class="mono">${tk(r.salary)}</span></div>
          <p class="req-msg">“${esc(r.message)}”</p>
        </div>
        <div class="app-row-actions"${idea('A guardian picked you from Find tutors. Accept to open chat; the guardian then hires you.')}>
          ${r.status === 'pending' ? `<button class="btn btn-accent btn-sm" data-action="accept-request" data-id="${r.id}">${ic('check')}Accept</button><button class="btn btn-quiet btn-sm" data-action="decline-request" data-id="${r.id}">Decline</button>`
            : r.status === 'accepted' ? `<span class="pill shortlisted">Waiting for guardian</span><button class="btn btn-ghost btn-sm" data-action="chat-request" data-id="${r.id}">${ic('message-square')}Chat</button><button class="btn btn-quiet btn-sm" data-action="hire-request" data-id="${r.id}"${idea('Demo only: pretends the guardian hired you.')}>${ic('fast-forward')}Simulate hire</button>`
            : `<span class="pill confirmed">${ic('circle-check')}Hired</span><button class="btn btn-ghost btn-sm" data-action="chat-request" data-id="${r.id}">${ic('message-square')}Chat</button>`}
        </div>
      </div>`;
    };

    const row = (a) => {
      const p = post(a.postId); if (!p) return '';
      const thread = state.threads.find((th) => th.postId === p.id && th.tutorId === ME_TUTOR);
      const canChat = ['shortlisted', 'confirmed'].includes(a.status);
      return `<div class="app-row">
        <div style="min-width:0">
          <h4 data-action="open-post" data-id="${p.id}">${esc(p.title)}</h4>
          <div class="meta"><span>${esc(p.area)}</span><span class="dot"></span><span class="mono">${a.salary ? tk(a.salary) : salaryText(p)}</span><span class="dot"></span><span>${ago(a.at)}</span></div>
          ${timeline(a.status)}
          ${a.status === 'confirmed' ? `<div class="privacy-note" style="margin-top:12px;padding:10px 12px">${ic('phone')}<span>Contact unlocked: ${esc(guardianOf(p).short)} · <span class="mono">01X-XXXX-0000</span> (demo)</span></div>` : ''}
        </div>
        <div class="app-row-actions">
          ${canChat ? `<button class="btn btn-ghost btn-sm" data-action="chat-post" data-id="${p.id}">${ic('message-square')}${thread ? 'Chat' : 'Message'}</button>` : ''}
          ${['applied', 'shortlisted'].includes(a.status) ? `<button class="btn btn-quiet btn-sm" data-action="simulate" data-id="${a.id}"${idea('Demo only: pretends the guardian responded, moving this application to the next stage so you can see every state.')}>${ic('fast-forward')}Simulate reply</button>
            <button class="btn btn-quiet btn-sm" data-action="withdraw" data-id="${a.id}">Withdraw</button>` : ''}
        </div>
      </div>`;
    };

    app.innerHTML = `
    <div class="container me-page">
      ${meSwitch('dashboard')}
      <div class="page-head page-head-row">
        <div><h1>Dashboard</h1></div>
        <a href="#/tuitions" class="btn btn-ghost btn-sm hide-phone">${ic('search')}Find tuitions</a>
      </div>
      ${note('The tutor dashboard. Every application moves through Applied → Shortlisted → Confirmed. Use "Simulate reply" to watch an application progress, and open the Confirmed tab to see unlocked contact details.')}
      ${state.verified ? '' : `<div class="verify-card" style="margin-bottom:20px"${idea('Unverified accounts can browse but not apply. Verification is a one-time step.')}><h4>${ic('shield-alert')}Verify to start applying</h4><p>Confirm you're a BUET student. It takes about a minute.</p><button class="btn btn-primary btn-sm" data-action="verify">${ic('id-card')}Start verification</button></div>`}
      ${stats3([
        [active.length, 'In progress'],
        [confirmed.length, 'Confirmed'],
        [tk(savedFees), 'Fees saved', 'Money you kept: half of the first month of every tuition, which a typical media would have charged.'],
      ])}
      <div class="card">
        <div class="tabs" role="tablist"${idea('Switch between active applications, confirmed tuitions, saved posts and past applications.')}>
          ${[['requests', 'Requests', pendingReqs.length], ['active', 'Active', active.length], ['confirmed', 'Confirmed', confirmed.length], ['saved', 'Saved', saved.length], ['past', 'Past', past.length]].map(([k, l, c]) => `<button class="${dashTab === k ? 'active' : ''}" data-action="dash-tab" data-tab="${k}">${l}<span class="count">${c}</span></button>`).join('')}
        </div>
        <div class="row-list">
          ${dashTab === 'requests'
            ? (reqs.length ? reqs.map(reqRow).join('') : emptyState('hand', 'No requests yet', 'When a guardian picks you from Find tutors, their request shows up here.', '#/tutor/t0', 'See my listing'))
            : dashTab === 'saved'
            ? (saved.length ? `<div class="saved-list">${saved.map((p) => postCard(p)).join('')}</div>` : emptyState('bookmark', 'No saved posts', 'Tap the bookmark on any tuition to keep it here.', '#/tuitions', 'Browse tuitions'))
            : (lists[dashTab].length ? lists[dashTab].map(row).join('') : emptyState('inbox', 'Nothing here yet', dashTab === 'active' ? 'Apply to a tuition and it will show up here.' : 'Applications will appear here as they progress.', '#/tuitions', 'Browse tuitions'))}
        </div>
      </div>
    </div>`;
  }

  function emptyState(icon, title, sub, href, cta) {
    return `<div class="empty" style="border:0;border-radius:0">${sketch(icon)}<h3>${title}</h3><p>${sub}</p>${href ? `<a class="btn btn-ghost" href="${href}">${cta}</a>` : ''}</div>`;
  }

  function guardianDash() {
    const g = D.guardians[ME_GUARDIAN];
    const mine = state.posts.filter(isMine);
    const allApps = state.applications.filter((a) => mine.some((p) => p.id === a.postId) && a.status !== 'withdrawn');
    if (!expanded.size) { const first = mine.find((p) => p.status !== 'booked' && allApps.some((a) => a.postId === p.id)); if (first) expanded.add(first.id); }
    app.innerHTML = `
    <div class="container me-page">
      ${meSwitch('dashboard')}
      <div class="page-head page-head-row">
        <div><h1>Dashboard</h1></div>
        <a href="#/post" class="btn btn-ghost btn-sm hide-phone">${ic('plus')}New post</a>
      </div>
      ${note('The guardian dashboard. Tap a post to see its applicants. Shortlist to unlock chat, then confirm one — the post is marked Booked and other applicants are notified automatically.')}
      ${stats3([
        [mine.filter((p) => p.status !== 'booked').length, 'Active posts'],
        [allApps.length, 'Applicants'],
        [state.requests.filter((r) => r.guardianId === ME_GUARDIAN).length, 'Tutors requested'],
      ])}
      <div class="card">
        ${mine.length ? mine.map((p) => {
          const apps = state.applications.filter((a) => a.postId === p.id && a.status !== 'withdrawn');
          const open = expanded.has(p.id);
          return `<div class="post-manage ${open ? 'open' : ''}">
            <button class="post-manage-head" data-action="toggle-post" data-id="${p.id}" aria-expanded="${open}"${idea('Tap to show or hide the applicants for this post.')}>
              <div style="min-width:0;text-align:left">
                <h4>${esc(p.title)}</h4>
                <div class="post-sub"><span class="status ${p.status}">${statusLabel[p.status]}</span><span class="sep"></span><span>${esc(p.area)}</span><span class="sep"></span><span>${ago(p.postedAt)}</span></div>
              </div>
              <span class="pm-right"><span class="avatar-stack">${apps.slice(0, 3).map((a) => `<span class="avatar">${initials(D.tutors[a.tutorId].name)}</span>`).join('')}</span><span class="pm-count">${apps.length}</span>${ic('chevron-down', 'pm-chev')}</span>
            </button>
            ${open ? `<div class="pm-body">
              <div class="pm-tools">
                <span class="subtle">${apps.length} applicant${apps.length === 1 ? '' : 's'}</span>
                <span style="display:flex;gap:6px;align-items:center">
                  <button class="btn btn-quiet btn-sm" data-action="open-post" data-id="${p.id}">${ic('file-text')}View post</button>
                  <select class="select" data-action-change="post-status" data-id="${p.id}" style="height:32px;font-size:13px" aria-label="Post status"${idea('Change post status: mark Temporarily booked while trialling a tutor, close it when booked, or reopen it.')}>
                    ${Object.entries(statusLabel).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v}</option>`).join('')}
                  </select>
                </span>
              </div>
              ${apps.length ? apps.map((a) => {
                const t = D.tutors[a.tutorId];
                return `<div class="applicant">
                  <span class="avatar">${initials(t.name)}</span>
                  <div style="min-width:0">
                    <div class="who"><b>${esc(t.short)}</b><span class="verified">${ic('badge-check')}${t.dept} ’${t.batch}</span>${a.status !== 'applied' ? `<span class="pill ${a.status}">${cap(a.status)}</span>` : ''}</div>
                    <p class="msg">“${esc(a.message)}”</p>
                    <div class="meta"><span>${ic('star')}${t.rating}</span><span>${t.done} tuitions</span><span class="mono">${a.salary ? tk(a.salary) : 'Negotiable'}</span><span>${ago(a.at)}</span></div>
                  </div>
                  <div class="app-row-actions"${idea('Shortlist to unlock chat. Confirm to book this tutor — it reveals contacts to both sides and declines the rest.')}>
                    ${a.status === 'applied' ? `<button class="btn btn-ghost btn-sm" data-action="g-shortlist" data-id="${a.id}">${ic('star')}Shortlist</button>` : ''}
                    ${['applied', 'shortlisted'].includes(a.status) && p.status !== 'booked' ? `<button class="btn btn-accent btn-sm" data-action="g-confirm" data-id="${a.id}">${ic('check')}Confirm</button>` : ''}
                    ${a.status === 'shortlisted' || a.status === 'confirmed' ? `<button class="btn btn-ghost btn-sm" data-action="chat-app" data-id="${a.id}">${ic('message-square')}Chat</button>` : ''}
                    ${['applied', 'shortlisted'].includes(a.status) ? `<button class="btn btn-quiet btn-sm" data-action="g-decline" data-id="${a.id}" aria-label="Decline">${ic('x')}</button>` : ''}
                  </div>
                </div>`;
              }).join('') : `<p class="subtle" style="padding:14px 20px;font-size:13.5px">No applicants yet. Verified BUETians will appear here as they apply.</p>`}
            </div>` : ''}
          </div>`;
        }).join('') : emptyState('file-plus', 'No posts yet', 'Post a tuition and applicants will appear here.', '#/post', 'Post a tuition')}
      </div>
      ${(() => {
        const mineReq = state.requests.filter((r) => r.guardianId === ME_GUARDIAN);
        const label = { pending: ['applied', 'Waiting'], accepted: ['shortlisted', 'Interested'], hired: ['confirmed', 'Hired'], declined: ['declined', 'Declined'] };
        return `<div class="card" style="margin-top:16px"${idea('Tutors you picked directly from Find tutors. When one is interested, chat and hire.')}>
          <div class="card-head"><h3>Tutors you requested</h3><a class="link-arrow" href="#/tutors">Find tutors ${ic('arrow-right')}</a></div>
          ${mineReq.length ? mineReq.map((r) => { const t = D.tutors[r.tutorId]; const [cls, txt] = label[r.status]; return `<div class="applicant">
            <span class="avatar ${tone(t.id)}">${initials(t.name)}</span>
            <div style="min-width:0"><div class="who"><b data-action="open-tutor" data-id="${t.id}" style="cursor:pointer">${esc(t.short)}</b><span class="verified">${ic('badge-check')}${t.dept} ’${t.batch}</span><span class="pill ${cls}">${txt}</span></div>
              <div class="meta"><span>${esc(r.klass)} · ${esc(r.subjects.join(', '))}</span><span class="mono">${tk(r.salary)}</span><span>${ago(r.at)}</span></div></div>
            <div class="app-row-actions">
              ${r.status === 'accepted' ? `<button class="btn btn-accent btn-sm" data-action="hire-request" data-id="${r.id}">${ic('check')}Hire</button>` : ''}
              ${['accepted', 'hired'].includes(r.status) ? `<button class="btn btn-ghost btn-sm" data-action="chat-request" data-id="${r.id}">${ic('message-square')}Chat</button>` : ''}
              ${r.status === 'pending' ? `<button class="btn btn-quiet btn-sm" data-action="open-tutor" data-id="${t.id}">View profile</button>` : ''}
            </div></div>`; }).join('') : `<div class="p-empty" style="margin:16px">${ic('user-search')}<span>Prefer to choose? Browse verified BUETians and request one directly.</span><a class="link-arrow" href="#/tutors">Find tutors ${ic('arrow-right')}</a></div>`}
        </div>`;
      })()}
    </div>`;
  }

  // ---------- Messages ----------
  let activeThread = null;
  let keepThread = false;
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
    if (!threads.find((t) => t.id === activeThread)) activeThread = isPhone() ? null : threads[0]?.id || null;
    app.innerHTML = `
    <div class="container">
      <div class="page-head msg-head"><h1>Messages</h1></div>
      ${note('Messages are simulated: send something and the other side replies automatically after a moment. Quick replies help guardians and tutors settle details fast.')}
      <div class="card chat ${activeThread ? 'has-thread' : ''}">
        <div class="chat-list"${idea('Each conversation is tied to one tuition post, so context is never lost.')}>
          <div class="chat-list-head">Inbox <span class="subtle mono" style="font-size:12px">${threads.length}</span></div>
          ${threads.length ? threads.map((th) => {
            const p = post(th.postId); const last = th.messages.at(-1);
            return `<button class="thread-item ${th.id === activeThread ? 'active' : ''}" data-action="open-thread" data-id="${th.id}">
              <span class="avatar ${state.role === 'tutor' ? 'warm' : ''}">${initials(otherName(th))}</span>
              <span class="t-main"><span class="t-top"><b>${esc(otherName(th))}${th.unread ? ' <span class="nav-badge" style="margin-left:4px">1</span>' : ''}</b><time>${ago(last.ts)}</time></span>
              <span class="t-post">${esc(p ? p.title : th.title || '')}</span><span class="t-last">${last.by === myBy() ? 'You: ' : ''}${esc(last.text)}</span></span>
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
    if (!th) { main.innerHTML = `<div class="chat-empty"><div>${sketch('m')}<p style="margin-top:8px">Select a conversation</p></div></div>`; icons(); return; }
    if (th.unread) { th.unread = false; save(); renderHeader(); }
    const p = post(th.postId);
    const quick = state.role === 'tutor' ? ['Can we do a trial class?', 'Which chapters should we start with?', 'Is 6:30 PM okay?'] : ['When can you start?', 'Can you come for a trial class?', 'Please share your plan for the first month.'];
    main.innerHTML = `
      <div class="chat-head"><div style="display:flex;gap:10px;align-items:center;min-width:0"><button class="icon-btn back-btn" data-action="close-thread" aria-label="Back to inbox">${ic('arrow-left')}</button><span class="avatar ${state.role === 'tutor' ? 'warm' : ''}">${initials(otherName(th))}</span><div><b>${esc(otherName(th))}</b><small>${esc(p ? p.title : th.title || '')}</small></div></div>
        ${p ? `<button class="btn btn-ghost btn-sm" data-action="open-post" data-id="${p.id}" aria-label="View post">${ic('file-text')}<span class="hide-phone">View post</span></button>` : ''}</div>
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
    activeThread = th.id; keepThread = true; location.hash = '#/messages';
  }



  // ======================================================
  // FIND TUTORS (marketplace)
  // ======================================================
  const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const TONES = 6;
  const tone = (id) => 'tone-' + (Number(String(id).replace(/\D/g, '')) % TONES);
  const kfmt = (n) => (n / 1000).toFixed(n % 1000 ? 1 : 0) + 'k';
  const rateText = (t) => `${tk(t.rate[0])}–${kfmt(t.rate[1])}`;

  function tutorListing(id) {
    const t = D.tutors[id]; const L = D.listings[id];
    if (!t || !L) return null;
    const own = id === ME_TUTOR; const pr = state.profile.tutor;
    const A = own ? pr.ad : D.ads[id];
    const subjects = [...new Set(A.plan.flatMap((r) => r.subjects))];
    const base = own
      ? { ...t, ...L, ...A, areas: pr.areas, bio: pr.bio, headline: pr.headline || L.headline, rate: [pr.rateMin, pr.rateMax], available: pr.available && A.slots > 0, listed: pr.listed }
      : { ...t, ...L, ...A, available: L.available && A.slots > 0, listed: true };
    return { ...base, subjects: subjects.length ? subjects : t.strengths, levels: [...new Set(A.plan.map((r) => r.level))].length ? [...new Set(A.plan.map((r) => r.level))] : L.levels,
      online: A.plan.some((r) => r.mode !== 'Offline'), offline: A.plan.some((r) => r.mode !== 'Online') };
  }
  const interestCount = (t) => t.interested + (state.interested.includes(t.id) ? 1 : 0);
  const modeLabel = (m) => (m === 'Both' ? 'Online & offline' : m);
  const PZ_LEVEL = { primary: 'Class 1–5', junior: 'Class 6–8', ssc: 'SSC', hsc: 'HSC', olevel: 'O Level', alevel: 'A Level', admission: 'Admission' };

  // The self-advertisement poster (original styles, rendered in HTML)
  function posterHTML(t, opts = {}) {
    const c = !!opts.compact;
    const plan = c ? t.plan.slice(0, 3) : t.plan;
    const ranks = (t.ranks || []).filter((r) => r[0] && r[1]).slice(0, c ? 3 : 6);
    return `<div class="poster theme-print ${c ? 'compact' : ''}">
      <div class="pz-head">
        <p class="pz-tag">${esc(t.tagline || 'Your headline here')}</p>
        <span class="pz-slots ${t.slots ? '' : 'full'}">${t.slots ? `${t.slots} slot${t.slots > 1 ? 's' : ''} open` : 'Fully booked'}</span>
      </div>
      <div class="pz-id">
        <span class="pz-avatar">${initials(t.name)}</span>
        <div><b class="pz-name">${esc(t.name)}</b><span class="pz-dept">BUET · ${t.dept} ’${t.batch}</span></div>
      </div>
      <div class="pz-plan">${plan.length ? plan.map((r) => `<div class="pz-row"><b>${esc(PZ_LEVEL[r.level] || shortLevel(r.level))}</b><span>${r.subjects.length ? r.subjects.map(esc).join(' · ') : '—'}</span><em>${modeLabel(r.mode)}</em></div>`).join('') : '<div class="pz-row"><span>Add what you teach</span></div>'}</div>
      ${ranks.length ? `<div class="pz-ranks">${ranks.map(([e, r]) => `<span><small>${esc(e)}</small><b>${esc(r)}</b></span>`).join('')}</div>` : ''}
      <div class="pz-foot"><span>${ic('map-pin')}${esc(t.areas.slice(0, 3).join(', ') || 'Areas')}</span><span class="pz-rate">${rateText(t)}<small>/mo</small></span></div>
    </div>`;
  }

  const allTutors = () => Object.keys(D.listings).map(tutorListing).filter((t) => t && t.listed);
  const myRequest = (tid) => state.requests.find((r) => r.tutorId === tid && r.guardianId === ME_GUARDIAN && r.status !== 'declined');
  const reviewsFor = (t) => t.id === ME_TUTOR ? D.reviews.map((r) => ({ ...r, days: Math.round((Date.now() - r.ts) / 864e5) }))
    : [0, 1, 2].map((i) => D.reviewPool[(Number(t.id.slice(1)) + i) % D.reviewPool.length]);

  const tf = { q: '', subjects: new Set(), levels: new Set(), area: '', gender: 'Any', mode: 'Any', maxRate: 0, availableOnly: false, savedOnly: false, sort: 'rating' };
  function resetTf() { tf.subjects.clear(); tf.levels.clear(); Object.assign(tf, { q: '', area: '', gender: 'Any', mode: 'Any', maxRate: 0, availableOnly: false, savedOnly: false, sort: 'rating' }); }

  function filteredTutors() {
    const q = tf.q.trim().toLowerCase();
    const list = allTutors().filter((t) => {
      if (q && ![t.name, t.dept, t.headline, t.tagline, t.bio, t.prefer, ...t.subjects, ...t.areas, ...t.mediums, ...t.levels.map((l) => D.LEVELS[l])].join(' ').toLowerCase().includes(q)) return false;
      if (tf.subjects.size && ![...tf.subjects].some((x) => t.subjects.includes(x))) return false;
      if (tf.levels.size && ![...tf.levels].some((x) => t.levels.includes(x))) return false;
      if (tf.area && !t.areas.includes(tf.area)) return false;
      if (tf.gender !== 'Any' && t.gender !== tf.gender) return false;
      if (tf.mode === 'Online' && !t.online) return false;
      if (tf.mode === 'Offline' && !t.offline) return false;
      if (tf.maxRate && t.rate[0] > tf.maxRate) return false;
      if (tf.availableOnly && !t.available) return false;
      if (tf.savedOnly && !state.savedTutors.includes(t.id)) return false;
      return true;
    });
    const by = { rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews, experience: (a, b) => b.done - a.done, rate: (a, b) => a.rate[0] - b.rate[0] };
    return list.sort((a, b) => (b.available - a.available) || by[tf.sort](a, b));
  }

  function tutorCard(t, opts = {}) {
    const saved = state.savedTutors.includes(t.id);
    const rq = state.role === 'guardian' ? myRequest(t.id) : null;
    return `<article class="tutor-card" data-action="open-tutor" data-id="${t.id}"${opts.ideas ? idea('A verified BUETian advertising themselves. Tap to see their full profile, reviews and availability, then request them directly.') : ''}>
      <div class="tc-top">
        <span class="avatar lg ${tone(t.id)}">${initials(t.name)}</span>
        <div class="tc-id">
          <div class="tc-name"><b>${esc(t.short)}</b>${ic('badge-check', 'tc-badge')}</div>
          <div class="tc-sub"><span>${t.dept} ’${t.batch}</span><span class="dot"></span><span class="tc-rate">${ic('star')}${t.rating.toFixed(1)}</span><span class="subtle">(${t.reviews})</span></div>
        </div>
        <button class="save-btn ${saved ? 'saved' : ''}" data-action="save-tutor" data-id="${t.id}" aria-label="${saved ? 'Remove from saved' : 'Save tutor'}"${opts.ideas ? idea('Save tutors to compare later. Use the "Saved only" filter to see them together.') : ''}>${ic(saved ? 'bookmark-check' : 'bookmark')}</button>
      </div>
      <p class="tc-headline">${esc(t.tagline || t.headline)}</p>
      <div class="tc-tags">${t.subjects.slice(0, 3).map((x) => `<span class="chip">${esc(x)}</span>`).join('')}${t.subjects.length > 3 ? `<span class="chip chip-quiet">+${t.subjects.length - 3}</span>` : ''}</div>
      <div class="tc-foot">
        <div class="tc-price"><span class="mono">${rateText(t)}</span><span class="subtle">/mo</span></div>
        ${rq ? `<span class="pill ${rq.status === 'pending' ? 'applied' : 'confirmed'}">${rq.status === 'pending' ? 'Requested' : rq.status === 'hired' ? 'Hired' : 'Interested'}</span>`
          : `<span class="tc-avail ${t.available ? 'on' : ''}">${t.available ? `${t.slots} slot${t.slots > 1 ? 's' : ''} open` : 'Fully booked'}</span>`}
      </div>
    </article>`;
  }

  function renderTutors() {
    app.innerHTML = `
    <div class="container narrow">
      ${state.role === 'guardian' ? '' : `<div class="me-switch explore-switch"><a href="#/tuitions">Tuitions</a><a href="#/tutors" class="active">Tutors</a></div>`}
      ${state.role === 'guardian' ? `<div class="page-head"><h1>Find a tutor</h1></div>` : ''}
      ${note('Guardians can skip posting and pick a tutor here. Every profile is a verified BUET student. Tap a tutor to see their full profile and send a request; the tutor accepts or declines, then you hire.')}
      <aside class="filters" id="filters">
        <div class="sheet-grip" aria-hidden="true"></div>
        <div class="filters-head"><h3 style="font-size:17px">Filters</h3><button class="icon-btn" data-action="toggle-filters" aria-label="Close filters">${ic('x')}</button></div>
        <div class="f-group"><h4>Sort by</h4>
          <select class="select" id="tsort" aria-label="Sort" style="width:100%"${idea('Sort by best rated, most experienced, or lowest starting rate.')}>
            <option value="rating" ${tf.sort === 'rating' ? 'selected' : ''}>Best rated</option>
            <option value="experience" ${tf.sort === 'experience' ? 'selected' : ''}>Most experienced</option>
            <option value="rate" ${tf.sort === 'rate' ? 'selected' : ''}>Lowest rate</option>
          </select>
        </div>
        <div class="f-group"><h4>Subject</h4><div class="chip-select" id="tf-subjects">${D.SUBJECTS.map((x) => `<button type="button" data-v="${x}" class="${tf.subjects.has(x) ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <div class="f-group"><h4>Class</h4>${Object.entries(D.LEVELS).map(([k, v]) => `<label class="check"><input type="checkbox" data-tf="level" value="${k}" ${tf.levels.has(k) ? 'checked' : ''}/>${v}</label>`).join('')}</div>
        <div class="f-group"><h4>Area</h4><select class="select" data-tf="area" style="width:100%"><option value="">All areas</option>${D.AREAS.map((a) => `<option ${tf.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
        <div class="f-group"><h4>Classes</h4><div class="seg" id="tf-mode">${['Any', 'Online', 'Offline'].map((m) => `<button type="button" data-v="${m}" class="${tf.mode === m ? 'active' : ''}">${m}</button>`).join('')}</div></div>
        <div class="f-group"><h4>Tutor</h4><div class="seg" id="tf-gender">${['Any', 'Male', 'Female'].map((g) => `<button type="button" data-v="${g}" class="${tf.gender === g ? 'active' : ''}">${g}</button>`).join('')}</div></div>
        <div class="f-group"><h4>Budget</h4><div class="range-wrap"><span class="range-val" id="tf-rate-val">${tf.maxRate ? 'Starts under ' + tk(tf.maxRate) : 'Any'}</span><input type="range" min="0" max="16000" step="1000" value="${tf.maxRate}" data-tf="maxRate" aria-label="Budget"/></div></div>
        <div class="f-group">
          <label class="switch-row">Available now<span class="switch"><input type="checkbox" data-tf="availableOnly" ${tf.availableOnly ? 'checked' : ''}/></span></label>
          <label class="switch-row">Saved only<span class="switch"><input type="checkbox" data-tf="savedOnly" ${tf.savedOnly ? 'checked' : ''}/></span></label>
        </div>
        <div class="filters-foot"><button class="btn btn-ghost" data-action="clear-tf">Clear</button><button class="btn btn-primary" data-action="toggle-filters" id="show-results">Show results</button></div>
      </aside>
      <div class="drawer-backdrop" data-action="toggle-filters"></div>
      <div class="toolbar">
        <label class="search"${idea('Search by name, subject, department, area or class.')}>${ic('search')}<input id="tq" type="search" placeholder="Subject, area or name" value="${esc(tf.q)}" aria-label="Search tutors"/></label>
        <button class="btn btn-ghost filter-btn" data-action="toggle-filters"${idea('Filter by subject, class, area, tutor gender, budget and availability.')}>${ic('sliders-horizontal')}<span>Filters</span><span class="fcount" id="fcount" hidden></span></button>
      </div>
      <div class="result-meta"><span id="count"></span><div class="active-filters" id="active-filters"></div></div>
      <div class="tutor-grid" id="tlist"></div>
    </div>`;
    const fEl = $('#filters');
    fEl.addEventListener('change', (e) => {
      const t = e.target; const k = t.dataset.tf; if (!k) return;
      if (k === 'level') t.checked ? tf.levels.add(t.value) : tf.levels.delete(t.value);
      else if (k === 'area') tf.area = t.value;
      else if (k === 'availableOnly' || k === 'savedOnly') tf[k] = t.checked;
      updateTutors();
    });
    fEl.addEventListener('input', (e) => { if (e.target.dataset.tf === 'maxRate') { tf.maxRate = Number(e.target.value); $('#tf-rate-val').textContent = tf.maxRate ? 'Starts under ' + tk(tf.maxRate) : 'Any'; updateTutors(); } });
    $('#tf-subjects').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; b.classList.toggle('on'); b.classList.contains('on') ? tf.subjects.add(b.dataset.v) : tf.subjects.delete(b.dataset.v); updateTutors(); });
    $('#tf-mode').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; tf.mode = b.dataset.v; $$('#tf-mode button').forEach((x) => x.classList.toggle('active', x === b)); updateTutors(); });
    $('#tf-gender').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; tf.gender = b.dataset.v; $$('#tf-gender button').forEach((x) => x.classList.toggle('active', x === b)); updateTutors(); });
    $('#tq').addEventListener('input', (e) => { tf.q = e.target.value; updateTutors(); });
    $('#tsort').addEventListener('change', (e) => { tf.sort = e.target.value; updateTutors(); });
    updateTutors();
  }

  function updateTutors() {
    const list = filteredTutors();
    $('#count').textContent = `${list.length} tutor${list.length === 1 ? '' : 's'}`;
    const chips = [];
    tf.subjects.forEach((x) => chips.push(['subject', x, x]));
    tf.levels.forEach((x) => chips.push(['level', x, D.LEVELS[x].replace(/ \(.*\)/, '')]));
    if (tf.area) chips.push(['area', '', tf.area]);
    if (tf.gender !== 'Any') chips.push(['gender', '', tf.gender + ' tutor']);
    if (tf.mode !== 'Any') chips.push(['mode', '', tf.mode]);
    if (tf.maxRate) chips.push(['maxRate', '', 'Under ' + tk(tf.maxRate)]);
    if (tf.availableOnly) chips.push(['availableOnly', '', 'Available']);
    if (tf.savedOnly) chips.push(['savedOnly', '', 'Saved']);
    const fc = $('#fcount'); fc.hidden = !chips.length; fc.textContent = chips.length;
    $('#show-results').textContent = `Show ${list.length} tutor${list.length === 1 ? '' : 's'}`;
    $('#active-filters').innerHTML = chips.map(([k, v, l]) => `<button class="chip" data-action="drop-tf" data-k="${k}" data-v="${esc(v)}">${esc(l)}${ic('x')}</button>`).join('');
    if (!tf.q.trim() && !chips.length) { $('#count').textContent = ''; $('#tlist').innerHTML = searchStart('tutors'); icons(); return; }
    $('#tlist').innerHTML = list.length ? list.map((t, i) => tutorCard(t, { ideas: i === 0 })).join('')
      : `<div class="empty" style="grid-column:1/-1">${sketch('d')}<h3>No tutors match</h3><p>Try fewer filters, or post a tuition and let tutors come to you.</p><a class="btn btn-ghost" href="#/post">Post a tuition</a></div>`;
    icons();
  }

  let tutorTab = 'overview'; let lastTutorId = null; let answeringQ = null;
  function renderTutorPage(id) {
    const t = tutorListing(id);
    if (!t) { location.hash = '#/tutors'; return; }
    if (lastTutorId !== id) {
      tutorTab = 'overview'; lastTutorId = id; answeringQ = null;
      if (id === ME_TUTOR && state.role !== 'tutor') { state.profile.tutor.ad.views++; save(); }
    }
    const own = state.role === 'tutor' && id === ME_TUTOR;
    const rq = state.role === 'guardian' ? myRequest(id) : null;
    const saved = state.savedTutors.includes(id);
    const isInt = state.interested.includes(id);
    const reviews = reviewsFor(t);
    const qas = state.qa.filter((q) => q.tutorId === id).sort((a, b) => b.ts - a.ts);
    let cta;
    if (own) cta = `<a class="btn btn-primary btn-block" href="#/ad">${ic('pencil')}Edit my ad</a>`;
    else if (!rq) cta = `<button class="btn btn-primary btn-block" data-action="request-tutor" data-id="${id}"${idea('Send a direct request with your child’s class, subjects and an offer. The tutor accepts or declines — no media in between.')}>${ic('send')}Request ${esc(t.short.split(' ')[0])}</button>`;
    else if (rq.status === 'pending') cta = `<button class="btn btn-ghost btn-block" disabled>${ic('clock')}Request sent</button>`;
    else if (rq.status === 'accepted') cta = `<div class="cta-pair"><button class="btn btn-accent" data-action="hire-request" data-id="${rq.id}">${ic('check')}Hire</button><button class="btn btn-ghost" data-action="chat-request" data-id="${rq.id}">${ic('message-square')}Chat</button></div>`;
    else cta = `<div class="cta-pair"><span class="pill confirmed" style="justify-content:center">${ic('circle-check')}Hired</span><button class="btn btn-ghost" data-action="chat-request" data-id="${rq.id}">${ic('message-square')}Chat</button></div>`;
    const interestBtn = (cls = '') => own ? '' : `<button class="btn btn-ghost interest-btn ${isInt ? 'on' : ''} ${cls}" data-action="interested" data-id="${id}" aria-pressed="${isInt}"${idea('Like a reaction on a post: shows the tutor you’re interested, without committing. They see how many guardians are interested.')}>${ic('hand-heart')}<span>${interestCount(t)}</span></button>`;
    const unanswered = qas.filter((q) => !q.answer).length;

    let body = '';
    if (tutorTab === 'overview') {
      body = pSec('About', '', `<p class="tp-bio">${esc(t.bio)}</p>${t.approach.length ? `<h3 class="tp-sub">How students benefit</h3><ul class="tp-highlights">${t.approach.map((h) => `<li>${ic('check')}${esc(h)}</li>`).join('')}</ul>` : ''}`)
        + pSec('Teaching plan', '', `<div class="plan-table">${t.plan.map((r) => `<div class="plan-row"><b>${esc(D.LEVELS[r.level])}</b><span>${r.subjects.map(esc).join(', ')}</span><span class="mode-chip ${r.mode.toLowerCase()}">${modeLabel(r.mode)}</span></div>`).join('')}</div>
            ${t.onlineMin > 1 ? `<p class="tp-note">${ic('users')}Online batches need at least ${t.onlineMin} students.</p>` : ''}${t.prefer ? `<p class="tp-note">${ic('target')}${esc(t.prefer)}</p>` : ''}`, 'What they teach at each level, and whether it is online, offline or both.')
        + pSec('Payment', '', `<p><span class="mono tp-rate">${rateText(t)}</span><span class="subtle"> /month</span></p><p class="tp-note">${ic('banknote')}${esc(t.payNote)}</p>`)
        + pSec('Where & when', '', `<div class="tag-list">${t.areas.map((a) => `<span class="chip chip-quiet">${ic('map-pin')}${esc(a)}</span>`).join('')}</div><div class="days">${DAYS.map((d, i) => `<span class="day ${t.days.includes(i) ? 'on' : ''}">${d}</span>`).join('')}</div><p class="subtle" style="font-size:13.5px;margin-top:8px">${esc(t.time)}</p>`);
    } else if (tutorTab === 'record') {
      const a = t.academics || {};
      body = (t.ranks && t.ranks.length ? pSec('Admission results', '', `<div class="rank-grid">${t.ranks.map(([e, r]) => `<div><small>${esc(e)}</small><b class="mono">${esc(r)}</b></div>`).join('')}</div>`, 'Merit positions in university admission tests — common in tutor posts, shown here as the tutor entered them.') : '')
        + pSec('Academics', '', `<dl class="tp-dl"><div><dt>SSC</dt><dd>${esc(a.ssc || '—')}${a.school ? ` · ${esc(a.school)}` : ''}</dd></div><div><dt>HSC</dt><dd>${esc(a.hsc || '—')}${a.college ? ` · ${esc(a.college)}` : ''}</dd></div>${a.scholarship ? `<div><dt>Award</dt><dd>${esc(a.scholarship)}</dd></div>` : ''}<div><dt>Now</dt><dd>BUET · ${t.dept} ’${t.batch}</dd></div></dl>`)
        + pSec('Experience', `${t.done} tuitions taken`, `<ul class="tp-highlights">${t.experience.map((h) => `<li>${ic('check')}${esc(h)}</li>`).join('')}</ul>`)
        + pSec('Verified', '', `<div class="card card-pad tips"><p>${ic('id-card')}Student ID checked by a moderator</p><p>${ic('mail-check')}BUET email confirmed</p><p>${ic('calendar')}Member since ${t.joined}</p></div>`);
    } else if (tutorTab === 'reviews') {
      body = reviews.map((r) => `<figure class="review"><div class="stars">${ic('star')}${ic('star')}${ic('star')}${ic('star')}${ic('star')}</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.by)} · ${r.days < 31 ? r.days + 'd ago' : Math.round(r.days / 30) + 'mo ago'}</figcaption></figure>`).join('');
    } else {
      body = `${own ? '' : `<form class="qa-ask" id="qa-form"${idea('Ask in public, like a comment under a post. The tutor answers here, so other guardians can read it too.')}><input class="input" id="qa-text" maxlength="200" placeholder="Ask ${esc(t.short.split(' ')[0])} a question" autocomplete="off"/><button class="btn btn-primary" type="submit" aria-label="Ask">${ic('send')}</button></form>`}
        <div class="qa-list">${qas.length ? qas.map((q) => `<div class="qa-item">
          <div class="qa-q"><b>${esc(q.name)}</b><span class="subtle"> · ${ago(q.ts)}</span><p>${esc(q.text)}</p></div>
          ${q.answer ? `<div class="qa-a"><span class="avatar ${tone(id)}">${initials(t.name)}</span><p>${esc(q.answer)}</p></div>`
            : own ? (answeringQ === q.id ? `<form class="qa-answer" data-q="${q.id}"><input class="input" maxlength="240" placeholder="Write your answer" autocomplete="off" autofocus/><button class="btn btn-primary btn-sm" type="submit">Post</button></form>` : `<button class="btn btn-ghost btn-sm" data-action="answer-q" data-id="${q.id}">${ic('reply')}Answer</button>`)
            : `<p class="qa-wait">Waiting for ${esc(t.short.split(' ')[0])} to answer</p>`}
        </div>`).join('') : `<p class="subtle" style="font-size:14px">No questions yet.</p>`}</div>`;
    }

    app.innerHTML = `
    <div class="container narrow tutor-page">
      <a href="#/tutors" class="back-link">${ic('arrow-left')}All tutors</a>
      ${own ? `<div class="privacy-note" style="margin-bottom:16px">${ic('chart-no-axes-column')}<span><b>${t.views}</b> views · <b>${interestCount(t)}</b> interested · <b>${qas.length}</b> questions${unanswered ? ` (${unanswered} to answer)` : ''}${state.profile.tutor.listed ? '' : ' · <b>hidden from guardians</b>'}</span></div>` : ''}
      <div class="tp-grid">
        <div class="tp-main">
          ${posterHTML(t)}
          <div class="tp-meta">
            <span class="tc-rate">${ic('star')}${t.rating.toFixed(1)}</span><span class="subtle">${t.reviews} reviews</span><span class="dot"></span>
            <span>${t.done} tuitions</span><span class="dot"></span><span>Replies ${esc(t.response)}</span>
            <button class="save-btn ${saved ? 'saved' : ''}" data-action="save-tutor" data-id="${id}" aria-label="${saved ? 'Remove from saved' : 'Save tutor'}">${ic(saved ? 'bookmark-check' : 'bookmark')}</button>
            <button class="save-btn" data-action="share-tutor" data-id="${id}" aria-label="Share">${ic('share-2')}</button>
          </div>
          ${note('This is a tutor’s self-advertisement — the kind usually posted on social media, built right here with the Ad builder. Guardians can show interest, ask public questions, or request directly.')}
          <div class="seg-tabs" role="tablist">${[['overview', 'Overview'], ['record', 'Record'], ['reviews', 'Reviews'], ['qa', `Q&A${qas.length ? ' · ' + qas.length : ''}`]].map(([k, l]) => `<button role="tab" class="${tutorTab === k ? 'active' : ''}" data-action="tutor-tab" data-tab="${k}">${l}</button>`).join('')}</div>
          <div class="p-body">${body}</div>
        </div>
        <aside class="tp-side">
          <div class="card tp-action">
            <div class="tp-price"><span class="mono">${rateText(t)}</span><span class="subtle">/month</span></div>
            <div class="tc-avail ${t.available ? 'on' : ''}" style="margin:6px 0 16px">${t.slots ? `${t.slots} slot${t.slots > 1 ? 's' : ''} open` : 'Fully booked right now'}</div>
            ${cta}
            ${interestBtn('btn-block')}
            <p class="tp-fine">${ic('shield-check')}Free to request. No media fee, ever.</p>
          </div>
        </aside>
      </div>
      <div class="tp-bar">
        ${interestBtn()}
        <div class="tp-bar-price"><span class="mono">${rateText(t)}</span><span class="subtle">/mo</span></div>
        ${cta.replace(/btn-block/g, '')}
      </div>
    </div>`;

    const qf = $('#qa-form');
    qf && qf.addEventListener('submit', (e) => {
      e.preventDefault(); const text = $('#qa-text').value.trim(); if (!text) return;
      const name = state.role === 'guardian' ? D.guardians[ME_GUARDIAN].short : state.role === 'tutor' ? 'A fellow BUETian' : 'Visitor';
      const q = { id: uid('q'), tutorId: id, by: state.role === 'guardian' ? ME_GUARDIAN : 'gx', name, text, answer: null, ts: Date.now() };
      state.qa.push(q);
      if (id === ME_TUTOR) notify('tutor', 'message-circle-question', `New question on your ad: “${text.slice(0, 60)}”`);
      save(); render(); toast('Question posted. Everyone can see the answer.', 'message-circle-question');
      if (id !== ME_TUTOR) setTimeout(() => {
        const qq = state.qa.find((x) => x.id === q.id); if (!qq || qq.answer) return;
        qq.answer = ['Yes, that works for me. Send a request with the details and I’ll confirm.', 'Good question — yes. I usually start with a short diagnostic class.', 'I can manage that. Let’s talk details after you send a request.'][Math.floor(Math.random() * 3)];
        save(); if (location.hash === '#/tutor/' + id) render();
        toast(`${t.short} answered your question.`, 'reply');
      }, 2600);
    });
    $$('.qa-answer').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault(); const v = $('input', f).value.trim(); if (!v) return;
      const q = state.qa.find((x) => x.id === f.dataset.q); if (!q) return;
      q.answer = v; answeringQ = null;
      if (q.by === ME_GUARDIAN) notify('guardian', 'reply', `${t.short} answered your question.`);
      save(); render(); toast('Answer posted.', 'reply');
    }));
  }

  function openRequest(tid) {
    if (state.role === 'guest') return openSignin('Switch to Guardian to request a tutor');
    if (state.role !== 'guardian') return openSignin('Requests come from guardians — switch to Guardian');
    const t = tutorListing(tid); const pr = state.profile.guardian;
    const lvl = t.levels.includes('hsc') ? 'hsc' : t.levels[0];
    openModal(`<form class="modal-pad" id="rq-form">
      <h2>Request ${esc(t.short)}</h2>
      <p class="modal-lead">Tell ${esc(t.short.split(' ')[0])} about your child. They'll accept or decline — usually ${esc(t.response)}.</p>
      ${note('In production the tutor gets a notification and sees this request in their dashboard. Your phone number stays hidden until you hire.')}
      <div class="form-grid" style="margin-top:18px">
        <div class="field"><label for="rq-level">Level</label><select class="select" id="rq-level">${Object.entries(D.LEVELS).map(([k, v]) => `<option value="${k}" ${k === lvl ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div class="field"><label for="rq-klass">Class / year</label><input class="input" id="rq-klass" value="${lvl === 'hsc' ? 'HSC 1st year' : D.LEVELS[lvl].replace(/ \(.*\)/, '')}"/></div>
        <div class="field full"><span class="field-label">Subjects</span><div class="chip-select" id="rq-subjects">${t.subjects.map((x, i) => `<button type="button" data-v="${x}" class="${i < 2 ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <div class="field"><label for="rq-days">Days per week</label><select class="select" id="rq-days">${[1, 2, 3, 4, 5, 6].map((d) => `<option ${d === Math.min(3, t.days.length) ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
        <div class="field"><label for="rq-area">Area</label><select class="select" id="rq-area">${D.AREAS.map((a) => `<option ${a === pr.area ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
        <div class="field full"><label for="rq-sal">Your offer per month</label><div class="input-prefix"><span>৳</span><input class="input mono" id="rq-sal" type="number" step="500" min="0" value="${t.rate[0]}"/></div><span class="hint">${esc(t.short.split(' ')[0])} usually charges ${rateText(t)}</span></div>
        <div class="field full"><label for="rq-msg">Message</label><textarea class="textarea" id="rq-msg" maxlength="400">Assalamu alaikum. We liked your profile and would love for you to teach our child. Would you be interested?</textarea></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit">${ic('send')}Send request</button></div>
    </form>`);
    $('#rq-subjects').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.classList.toggle('on'); });
    $('#rq-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const subjects = $$('#rq-subjects .on').map((b) => b.dataset.v);
      if (!subjects.length) { toast('Pick at least one subject.', 'circle-alert'); return; }
      const rq = { id: uid('rq'), tutorId: tid, guardianId: ME_GUARDIAN, level: $('#rq-level').value, klass: $('#rq-klass').value.trim() || D.LEVELS[$('#rq-level').value], subjects, days: Number($('#rq-days').value), area: $('#rq-area').value, salary: Number($('#rq-sal').value) || t.rate[0], message: $('#rq-msg').value.trim(), status: 'pending', at: Date.now() };
      state.requests.unshift(rq);
      if (tid === ME_TUTOR) notify('tutor', 'hand', `${D.guardians[ME_GUARDIAN].short} asked if you can teach ${rq.klass}.`);
      save(); closeModal(); render();
      celebrate({ stamp: 'Requested', title: `Request sent to ${esc(t.short)}`, line: tid === ME_TUTOR ? 'Switch to Tutor to answer it yourself.' : 'They usually reply within a few hours. Here it takes a few seconds.', go: '#/dashboard', goLabel: 'See requests' });
      if (tid !== ME_TUTOR) setTimeout(() => acceptRequest(rq.id, true), 2600); // demo: other tutors reply on their own
    });
  }

  function threadForRequest(rq) {
    let th = state.threads.find((x) => x.requestId === rq.id);
    if (!th) {
      th = { id: uid('th'), postId: null, requestId: rq.id, title: `Direct request · ${rq.klass}, ${rq.subjects.slice(0, 2).join(' & ')}`, tutorId: rq.tutorId, guardianId: rq.guardianId,
        messages: [{ by: 't', text: `Thanks for reaching out! I’d be happy to teach ${rq.klass} ${rq.subjects[0]}. When would suit you for a trial class?`, ts: Date.now() }] };
      state.threads.push(th);
    }
    return th;
  }

  function acceptRequest(id, auto = false) {
    const rq = state.requests.find((r) => r.id === id); if (!rq || rq.status !== 'pending') return;
    rq.status = 'accepted';
    const th = threadForRequest(rq);
    const t = D.tutors[rq.tutorId];
    if (rq.guardianId === ME_GUARDIAN) { notify('guardian', 'hand-heart', `${t.short} is interested in teaching ${rq.klass}. Chat is open.`); if (state.role === 'guardian') th.unread = true; }
    save();
    if (auto) { if (state.role === 'guardian') { toast(`${t.short} accepted your request. Chat is open.`, 'hand-heart'); render(); } }
    else { toast('Accepted. The guardian can now chat and hire you.', 'check'); render(); }
  }

  function hireRequest(id) {
    const rq = state.requests.find((r) => r.id === id); if (!rq) return;
    rq.status = 'hired';
    const t = D.tutors[rq.tutorId];
    const title = `${rq.klass} — ${rq.subjects.slice(0, 2).join(' & ')}`;
    const base = { postId: null, requestId: rq.id, title, area: rq.area, days: rq.days, dow: DOW[rq.days] || [0, 2, 4], salary: rq.salary, startedAt: Date.now(), classes: [], paid: {}, rating: null };
    if (!state.engagements.some((e) => e.requestId === rq.id)) state.engagements.unshift({ ...base, id: uid('e'), tutorId: rq.tutorId, guardianId: rq.guardianId });
    if (rq.tutorId === ME_TUTOR) notify('tutor', 'circle-check', `Hired for ${title}. Contact details unlocked.`);
    save(); render();
    celebrate({ stamp: 'Hired', title: state.role === 'guardian' ? `${esc(t.short)} is your tutor` : 'You’re hired', line: 'Contact details are unlocked. Classes and payments are tracked on your profile, the same for both sides.', go: '#/profile', goLabel: 'Open profile' });
  }


  // ======================================================
  // EXPLORE — one card per screen, swipe up for the next
  // ======================================================
  let feed = null;
  const reelIdx = { tuitions: 0, tutors: 0 };
  let reelRaf = 0;
  const shortLevel = (k) => D.LEVELS[k].replace(/ \(.*\)/, '');

  function reelPostCta(p) {
    const a = state.role === 'tutor' ? myApp(p.id) : null;
    if (isMine(p)) return `<a class="btn btn-ghost btn-lg" href="#/dashboard">${ic('users')}Manage</a>`;
    if (a) return `<span class="pill ${a.status} reel-pill">${ic(appStatusIcon[a.status])}${cap(a.status)}</span>`;
    return `<button class="btn btn-primary btn-lg" data-action="apply" data-id="${p.id}"${idea('Apply right from the feed. Your verified profile goes with a short note.')}>${ic('send')}Apply</button>`;
  }

  function reelPost(p, i) {
    const by = poster(p); const saved = state.saved.includes(p.id);
    return `<section class="reel" data-i="${i}">
      <div class="reel-card r-${tone(p.id)}">
        <div class="reel-top">
          <span class="status ${p.status}">${statusLabel[p.status]}</span>
          ${p.postedBy.kind === 'relay' ? `<span class="tag-relay">${ic('repeat-2')}Relayed</span>` : ''}
          <span class="reel-time">${ago(p.postedAt)}</span>
        </div>
        <div class="reel-body">
          <div class="reel-kicker">${esc(shortLevel(p.level))} · ${esc(p.medium)}</div>
          <h2 class="reel-title">${esc(p.title)}</h2>
          <div class="reel-price mono">${salaryText(p)}</div>
          <div class="reel-facts">
            <div>${ic('map-pin')}<span><small>Area</small>${esc(p.area)}</span></div>
            <div>${ic('calendar-days')}<span><small>Schedule</small>${p.days} days · ${esc(p.time)}</span></div>
            <div>${ic('user-round')}<span><small>Tutor</small>${p.tutorGender === 'Any' ? 'Male or female' : esc(p.tutorGender)}</span></div>
            <div>${ic('school')}<span><small>Student</small>${esc(p.studentGender)}${p.institution !== '—' ? ' · ' + esc(p.institution) : ''}</span></div>
          </div>
          <div class="tag-list">${p.subjects.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>
          ${p.notes ? guardianNote(p, 'reel-notes') : ''}
        </div>
        <div class="reel-foot">
          <div class="posted-by"><span class="avatar ${p.postedBy.kind === 'relay' ? '' : 'warm'}">${initials(by.name)}</span><span>${p.postedBy.kind === 'relay' ? `Relayed by ${esc(by.short)}` : `Guardian · ${esc(by.short)}`}</span></div>
          ${reelPostCta(p)}
        </div>
        <div class="reel-rail"${i === 0 ? idea('Quick actions: save for later, share the link, or open every detail.') : ''}>
          <button class="rail-btn ${saved ? 'saved' : ''}" data-action="save-post" data-id="${p.id}" aria-label="Save">${ic(saved ? 'bookmark-check' : 'bookmark')}<span>${saved ? 'Saved' : 'Save'}</span></button>
          <button class="rail-btn" data-action="share-post" data-id="${p.id}" aria-label="Share">${ic('share-2')}<span>Share</span></button>
          <button class="rail-btn" data-action="open-post" data-id="${p.id}" aria-label="Details">${ic('info')}<span>Details</span></button>
        </div>
      </div>
    </section>`;
  }

  function reelTutorCta(t) {
    const rq = state.role === 'guardian' ? myRequest(t.id) : null;
    if (!rq) return `<button class="btn btn-primary btn-lg" data-action="request-tutor" data-id="${t.id}"${idea('Request this tutor directly. They accept or decline; then you hire.')}>${ic('send')}Request</button>`;
    if (rq.status === 'pending') return `<span class="pill applied reel-pill">${ic('clock')}Requested</span>`;
    if (rq.status === 'accepted') return `<button class="btn btn-accent btn-lg" data-action="hire-request" data-id="${rq.id}">${ic('check')}Hire</button>`;
    return `<span class="pill confirmed reel-pill">${ic('circle-check')}Hired</span>`;
  }

  function reelTutor(t, i) {
    const saved = state.savedTutors.includes(t.id); const isInt = state.interested.includes(t.id);
    return `<section class="reel" data-i="${i}">
      <div class="reel-card reel-poster-card">
        <div class="reel-poster" data-action="open-tutor" data-id="${t.id}"${i === 0 ? idea('Tutors advertise themselves with a poster. Tap it to open the full ad.') : ''}>${posterHTML(t, { compact: true })}</div>
        <div class="reel-foot">
          <div class="reel-icons"${i === 0 ? idea('Interested (like a reaction), save for later, share the ad.') : ''}>
            <button class="ri ${isInt ? 'on' : ''}" data-action="interested" data-id="${t.id}" aria-label="Interested">${ic('hand-heart')}<span>${interestCount(t)}</span></button>
            <button class="ri ${saved ? 'saved' : ''}" data-action="save-tutor" data-id="${t.id}" aria-label="Save">${ic(saved ? 'bookmark-check' : 'bookmark')}</button>
            <button class="ri" data-action="share-tutor" data-id="${t.id}" aria-label="Share">${ic('share-2')}</button>
          </div>
          ${reelTutorCta(t)}
        </div>
      </div>
    </section>`;
  }

  function renderExplore() {
    const guardianView = state.role === 'guardian';
    if (guardianView) feed = 'tutors'; else if (!feed) feed = 'tuitions';
    const items = feed === 'tuitions'
      ? state.posts.filter((p) => p.status !== 'booked').sort((a, b) => b.postedAt - a.postedAt)
      : allTutors().filter((t) => !(state.role === 'tutor' && t.id === ME_TUTOR)).sort((a, b) => (b.available - a.available) || b.rating - a.rating);
    app.innerHTML = `
    <div class="explore">
      ${guardianView ? `<div class="reel-switch solo"${idea('Guardians explore tutors only. Swipe up (or use the arrow keys) to see the next one.')}><span>Tutors for you</span></div>`
      : `<div class="reel-switch" role="tablist"${idea('Switch the feed between tuition offers and tutors. Swipe up (or use the arrow keys) to see the next one.')}>
        <button role="tab" class="${feed === 'tuitions' ? 'active' : ''}" data-action="feed" data-feed="tuitions">Tuitions</button>
        <button role="tab" class="${feed === 'tutors' ? 'active' : ''}" data-action="feed" data-feed="tutors">Tutors</button>
      </div>`}
      <div class="reels" id="reels" tabindex="0" aria-label="${feed === 'tuitions' ? 'Tuition feed' : 'Tutor feed'}">
        ${items.map((x, i) => (feed === 'tuitions' ? reelPost(x, i) : reelTutor(x, i))).join('')}
        <section class="reel reel-end"><div class="reel-card">
          <div class="end-ico">${ic('check-check')}</div>
          <h2>You're all caught up</h2>
          <p class="muted">That's every ${feed === 'tuitions' ? 'open tuition' : 'tutor'} for now.</p>
          <div class="end-actions"><a class="btn btn-primary" href="${feed === 'tuitions' ? '#/tuitions' : '#/tutors'}">${ic('sliders-horizontal')}Search with filters</a><button class="btn btn-ghost" data-action="reel-top">${ic('arrow-up')}Back to top</button></div>
          <div class="cel-ask end-ask"><b>That's every card in this demo.</b><span>What would make it better?</span><div class="dn-links"><a href="mailto:tjpaul770@gmail.com?subject=BUETian%20Tuition%20feedback" data-no-tr>${ic('mail')}<span>Email</span></a><a href="https://www.facebook.com/turjjo.paul" target="_blank" rel="noopener" data-no-tr>${ic('facebook')}<span>Facebook</span></a></div></div>
        </div></section>
      </div>
      <div class="reel-nav">
        <button class="icon-btn" data-action="reel-prev" aria-label="Previous">${ic('chevron-up')}</button>
        <span class="mono" id="reel-count"></span>
        <button class="icon-btn" data-action="reel-next" aria-label="Next">${ic('chevron-down')}</button>
      </div>
    </div>`;
    const reels = $('#reels');
    const h = () => (reels.querySelector('.reel') || reels).offsetHeight || 1;
    reels.scrollTop = Math.min(reelIdx[feed], items.length) * h();
    const upd = () => {
      const i = Math.round(reels.scrollTop / h()); reelIdx[feed] = i;
      $('#reel-count').textContent = i >= items.length ? 'End' : `${i + 1} / ${items.length}`;
    };
    reels.addEventListener('scroll', () => { cancelAnimationFrame(reelRaf); reelRaf = requestAnimationFrame(upd); }, { passive: true });
    upd();
  }
  const reelStep = (dir) => { const r = $('#reels'); if (r) r.scrollBy({ top: dir * ((r.querySelector('.reel') || r).offsetHeight), behavior: 'smooth' }); };


  // ======================================================
  // AD BUILDER — tutors advertise themselves
  // ======================================================
  function renderAdBuilder() {
    if (state.role !== 'tutor') return gate('Advertise yourself', 'Only verified BUETians can post a tutor ad. Switch to Tutor to try the ad builder.');
    if (!state.verified) {
      app.innerHTML = `<div class="container narrow gate"><h1>Verify first</h1><p>Only verified BUETians can advertise. It takes about a minute.</p><button class="btn btn-primary" data-action="verify">${ic('id-card')}Start verification</button></div>`;
      return;
    }
    const pr = state.profile.tutor;
    const ad = structuredClone(pr.ad);
    const f = { areas: [...pr.areas], rateMin: pr.rateMin, rateMax: pr.rateMax };
    const lines = (a) => a.join('\n');

    app.innerHTML = `
    <div class="container ad-page">
      <div class="page-head"><h1>Your tutor ad</h1><p>Like a tuition poster, without designing one. Guardians see it in Explore and Search.</p></div>
      ${note('Everything common in tutor posts has a place here: subjects per level with online/offline, areas, admission results, academics, experience, how students benefit, payment terms and open slots. Your phone number is never shown — guardians reach you through requests and Q&A.')}
      <div class="compose">
        <form class="card" id="ad-form" novalidate>
          <div class="form-section">
            <h3>Headline</h3><p>Every ad is printed in the same poster style, so guardians compare tutors, not designs.</p>
            <div class="field"><label for="ad-tag">Headline</label><input class="input" id="ad-tag" maxlength="48" value="${esc(ad.tagline)}" placeholder="e.g. From basics to board top"/><span class="hint">Short and memorable — it’s the biggest text on your poster</span></div>
          </div>
          <div class="form-section">
            <h3>What you teach</h3><p>One row per level. Choose subjects and whether it’s online, offline or both.</p>
            <div id="ad-plan" class="plan-edit"></div>
            <button type="button" class="btn btn-ghost btn-sm" id="ad-plan-add">${ic('plus')}Add a level</button>
            <div class="form-grid" style="margin-top:16px">
              <div class="field"><label for="ad-min">Online batch minimum</label><select class="select" id="ad-min">${[0, 1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${ad.onlineMin === n ? 'selected' : ''}>${n ? n + ' student' + (n > 1 ? 's' : '') : 'No minimum'}</option>`).join('')}</select></div>
              <div class="field"><label for="ad-prefer">Who you prefer</label><input class="input" id="ad-prefer" maxlength="80" value="${esc(ad.prefer)}" placeholder="e.g. HSC ’26 and ’27 candidates"/></div>
            </div>
          </div>
          <div class="form-section">
            <h3>Where & availability</h3><p>Areas for offline classes, and how many students you can still take.</p>
            <div class="chip-select" id="ad-areas">${D.AREAS.map((a) => `<button type="button" data-v="${a}" class="${f.areas.includes(a) ? 'on' : ''}">${a}</button>`).join('')}</div>
            <div class="stepper"${idea('Open slots show on your poster. At zero, you appear as fully booked.')}><span>Slots open</span><button type="button" data-step="-1" aria-label="Fewer">${ic('minus')}</button><b class="mono" id="ad-slots">${ad.slots}</b><button type="button" data-step="1" aria-label="More">${ic('plus')}</button></div>
          </div>
          <div class="form-section">
            <h3>Payment</h3><p>A range helps guardians decide quickly.</p>
            <div class="form-grid">
              <div class="field"><label for="ad-rmin">From</label><div class="input-prefix"><span>৳</span><input class="input mono" id="ad-rmin" type="number" step="500" min="0" value="${f.rateMin}"/></div></div>
              <div class="field"><label for="ad-rmax">To</label><div class="input-prefix"><span>৳</span><input class="input mono" id="ad-rmax" type="number" step="500" min="0" value="${f.rateMax}"/></div></div>
              <div class="field full"><label for="ad-pay">Note</label><input class="input" id="ad-pay" maxlength="90" value="${esc(ad.payNote)}" placeholder="e.g. Negotiable — depends on subjects, distance and number of students"/></div>
            </div>
          </div>
          <div class="form-section">
            <h3>Results</h3><p>Optional. Admission merit positions and your SSC/HSC record.</p>
            <div id="ad-ranks" class="rank-edit"></div>
            <button type="button" class="btn btn-ghost btn-sm" id="ad-rank-add">${ic('plus')}Add a result</button>
            <div class="form-grid" style="margin-top:16px">
              <div class="field"><label for="ad-ssc">SSC</label><input class="input" id="ad-ssc" value="${esc(ad.academics.ssc)}" placeholder="GPA 5.00"/></div>
              <div class="field"><label for="ad-school">School</label><input class="input" id="ad-school" value="${esc(ad.academics.school)}"/></div>
              <div class="field"><label for="ad-hsc">HSC</label><input class="input" id="ad-hsc" value="${esc(ad.academics.hsc)}" placeholder="GPA 5.00"/></div>
              <div class="field"><label for="ad-college">College</label><input class="input" id="ad-college" value="${esc(ad.academics.college)}"/></div>
              <div class="field full"><label for="ad-sch">Scholarship or award <span class="subtle">(optional)</span></label><input class="input" id="ad-sch" value="${esc(ad.academics.scholarship)}"/></div>
            </div>
          </div>
          <div class="form-section">
            <h3>Experience & approach</h3><p>One point per line.</p>
            <div class="form-grid">
              <div class="field full"><label for="ad-exp">Experience</label><textarea class="textarea" id="ad-exp" rows="3">${esc(lines(ad.experience))}</textarea></div>
              <div class="field full"><label for="ad-app">How students benefit</label><textarea class="textarea" id="ad-app" rows="3">${esc(lines(ad.approach))}</textarea></div>
            </div>
          </div>
          <div class="form-actions"><a class="btn btn-ghost" href="#/profile">Cancel</a><button class="btn btn-primary" type="submit">${ic('megaphone')}${pr.listed ? 'Update ad' : 'Publish ad'}</button></div>
        </form>
        <div class="preview-col ad-preview-col">
          <span class="preview-label">${ic('eye')}Live preview</span>
          <div id="ad-preview"></div>
        </div>
      </div>
      <div class="ad-bar"><button class="btn btn-ghost" id="ad-preview-btn" type="button">${ic('eye')}Preview</button><button class="btn btn-primary" id="ad-publish-btn" type="button">${ic('megaphone')}${pr.listed ? 'Update' : 'Publish'}</button></div>
    </div>`;

    const form = $('#ad-form');
    const listing = () => ({ ...tutorListing(ME_TUTOR), ...ad, areas: f.areas, rate: [f.rateMin, Math.max(f.rateMin, f.rateMax)] });
    const preview = () => { $('#ad-preview').innerHTML = posterHTML(listing()); icons(); };
    const read = () => {
      ad.tagline = $('#ad-tag').value.trim();
      ad.onlineMin = Number($('#ad-min').value); ad.prefer = $('#ad-prefer').value.trim();
      f.rateMin = Number($('#ad-rmin').value) || 0; f.rateMax = Number($('#ad-rmax').value) || 0;
      ad.payNote = $('#ad-pay').value.trim();
      ad.academics = { ssc: $('#ad-ssc').value.trim(), school: $('#ad-school').value.trim(), hsc: $('#ad-hsc').value.trim(), college: $('#ad-college').value.trim(), scholarship: $('#ad-sch').value.trim() };
      ad.experience = $('#ad-exp').value.split('\n').map((x) => x.trim()).filter(Boolean);
      ad.approach = $('#ad-app').value.split('\n').map((x) => x.trim()).filter(Boolean);
    };
    function drawPlan() {
      $('#ad-plan').innerHTML = ad.plan.map((r, i) => `<div class="plan-edit-row" data-i="${i}">
        <div class="per-top">
          <select class="select" data-k="level" aria-label="Level">${Object.entries(D.LEVELS).map(([k, v]) => `<option value="${k}" ${k === r.level ? 'selected' : ''}>${v}</option>`).join('')}</select>
          <div class="seg" data-k="mode">${['Offline', 'Online', 'Both'].map((m) => `<button type="button" data-v="${m}" class="${r.mode === m ? 'active' : ''}">${m}</button>`).join('')}</div>
          <button type="button" class="icon-btn sm" data-k="remove" aria-label="Remove level">${ic('x')}</button>
        </div>
        <div class="chip-select">${D.SUBJECTS.map((x) => `<button type="button" data-k="subject" data-v="${x}" class="${r.subjects.includes(x) ? 'on' : ''}">${x}</button>`).join('')}</div>
      </div>`).join('') || '<p class="subtle" style="font-size:13.5px;margin-bottom:10px">No levels yet.</p>';
      icons();
    }
    function drawRanks() {
      $('#ad-ranks').innerHTML = ad.ranks.map(([e, r], i) => `<div class="rank-edit-row" data-i="${i}"><input class="input" data-k="exam" value="${esc(e)}" placeholder="Exam, e.g. BUET" aria-label="Exam"/><input class="input mono" data-k="rank" value="${esc(r)}" placeholder="Position" aria-label="Position"/><button type="button" class="icon-btn sm" data-k="remove" aria-label="Remove result">${ic('x')}</button></div>`).join('');
      icons();
    }
    $('#ad-plan').addEventListener('click', (e) => {
      const row = e.target.closest('.plan-edit-row'); const b = e.target.closest('button'); if (!row || !b) return;
      const r = ad.plan[Number(row.dataset.i)];
      const k = b.dataset.k || b.parentElement.dataset.k;
      if (k === 'remove') ad.plan.splice(Number(row.dataset.i), 1);
      else if (k === 'mode') r.mode = b.dataset.v;
      else if (k === 'subject') { const j = r.subjects.indexOf(b.dataset.v); j >= 0 ? r.subjects.splice(j, 1) : r.subjects.push(b.dataset.v); }
      drawPlan(); preview();
    });
    $('#ad-plan').addEventListener('change', (e) => { const row = e.target.closest('.plan-edit-row'); if (row && e.target.dataset.k === 'level') { ad.plan[Number(row.dataset.i)].level = e.target.value; preview(); } });
    $('#ad-plan-add').addEventListener('click', () => { ad.plan.push({ level: 'hsc', subjects: [], mode: 'Both' }); drawPlan(); preview(); });
    $('#ad-ranks').addEventListener('input', (e) => { const row = e.target.closest('.rank-edit-row'); if (!row) return; const i = Number(row.dataset.i); ad.ranks[i][e.target.dataset.k === 'exam' ? 0 : 1] = e.target.value; preview(); });
    $('#ad-ranks').addEventListener('click', (e) => { const b = e.target.closest('[data-k="remove"]'); if (!b) return; ad.ranks.splice(Number(b.closest('.rank-edit-row').dataset.i), 1); drawRanks(); preview(); });
    $('#ad-rank-add').addEventListener('click', () => { if (ad.ranks.length >= 6) return toast('Up to six results.', 'info'); ad.ranks.push(['', '']); drawRanks(); $('#ad-ranks .rank-edit-row:last-child input').focus(); });
    $('#ad-areas').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; b.classList.toggle('on'); f.areas = $$('#ad-areas .on').map((x) => x.dataset.v); preview(); });
    $('.stepper').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ad.slots = Math.max(0, Math.min(9, ad.slots + Number(b.dataset.step))); $('#ad-slots').textContent = ad.slots; preview(); });
    form.addEventListener('input', () => { read(); preview(); });
    const publish = () => {
      read();
      if (!ad.tagline) { toast('Add a headline first.', 'circle-alert'); $('#ad-tag').focus(); return; }
      if (!ad.plan.some((r) => r.subjects.length)) { toast('Add at least one subject.', 'circle-alert'); return; }
      ad.ranks = ad.ranks.filter((r) => r[0].trim() && r[1].trim());
      pr.ad = ad; pr.areas = f.areas; pr.rateMin = f.rateMin; pr.rateMax = Math.max(f.rateMin, f.rateMax); pr.listed = true;
      save(); celebrateLater({ stamp: 'Live', title: 'Your ad is live', line: 'Guardians can find it in Explore and Search, and request you directly.' });
      location.hash = '#/tutor/' + ME_TUTOR;
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); publish(); });
    $('#ad-publish-btn').addEventListener('click', publish);
    $('#ad-preview-btn').addEventListener('click', () => { read(); openModal(`<div class="modal-pad"><h2 style="margin-bottom:16px">Preview</h2>${posterHTML(listing())}</div>`, 'sm'); });
    drawPlan(); drawRanks(); preview();
  }


  // ======================================================
  // GUIDE — every feature, copyable for Claude
  // ======================================================
  const GUIDE_PROMPT = 'Please give me a detailed breakdown of this app idea. Explain what it does, who it is for, and how each feature works:\n\n';
  function guideHTML(text) {
    const inline = (x) => esc(x).replace(/“|”/g, '"');
    let html = ''; let inList = false; let n = 0;
    const close = () => { if (inList) { html += '</ul>'; inList = false; } };
    text.trim().split('\n').forEach((line) => {
      const l = line.trimEnd();
      if (!l.trim()) { close(); return; }
      if (l.startsWith('# ')) { close(); return; } // page title rendered separately
      if (l.startsWith('## ')) { close(); n++; const t = l.slice(3).replace(/^\d+\.\s*/, ''); html += `<h2 id="g${n}"><span class="g-num mono">${String(n).padStart(2, '0')}</span>${inline(t)}</h2>`; return; }
      if (l.startsWith('### ')) { close(); html += `<h3>${inline(l.slice(4))}</h3>`; return; }
      if (l.startsWith('- ')) { if (!inList) { html += '<ul>'; inList = true; } const t = l.slice(2); const m = t.match(/^([^:]{2,40}):\s(.+)$/); html += `<li>${m ? `<b>${inline(m[1])}:</b> ${inline(m[2])}` : inline(t)}</li>`; return; }
      close(); html += `<p>${inline(l)}</p>`;
    });
    close();
    return html;
  }
  function copyGuide(btn) {
    const text = GUIDE_PROMPT + window.GUIDE_TEXT.trim();
    const done = () => {
      toast('Copied. Paste it into Claude for a detailed breakdown.', 'clipboard-check');
      $$('[data-action="copy-guide"]').forEach((b) => { b.classList.add('copied'); const sp = b.querySelector('span'); if (sp) sp.textContent = 'Copied'; });
      setTimeout(() => $$('[data-action="copy-guide"]').forEach((b) => { b.classList.remove('copied'); const sp = b.querySelector('span'); if (sp) sp.textContent = b.dataset.label; }), 2400);
    };
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch { toast('Select the text on this page and copy it manually.', 'info'); }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  function renderGuide() {
    const text = window.GUIDE_TEXT || '';
    const sections = [...text.matchAll(/^## (?:\d+\.\s*)?(.+)$/gm)].map((m) => m[1]);
    app.innerHTML = `
    <div class="container guide-page">
      <div class="guide-hero">
        <h1>Everything BUETian Tuition can do</h1>
        ${LANG === 'bn' ? '<p class="guide-lang-note" data-no-tr>গাইডটি এখনো ইংরেজিতে। অ্যাপের বাকি সবকিছু বাংলায় দেখা যাবে।</p>' : ''}
        <p class="muted">Every feature, explained in one place — for tutors, guardians and the curious.</p>
      </div>
      <div class="copy-card"${idea('Copies this whole guide, ready to paste into Claude (or any AI assistant) for a detailed breakdown.')}>
        <div class="copy-text">${ic('clipboard-list')}<div><b>Copy and paste this into Claude for a detailed breakdown.</b><span>One tap copies the whole guide below, with a short prompt in front.</span></div></div>
        <button class="btn btn-primary copy-btn" data-action="copy-guide" data-label="Copy guide">${ic('copy')}<span>Copy guide</span></button>
      </div>
      <nav class="guide-toc" aria-label="Sections">${sections.map((t, i) => `<a href="#/guide" data-goto="g${i + 1}">${esc(t)}</a>`).join('')}</nav>
      <article class="guide-body">${guideHTML(text)}</article>
      <div class="guide-end">
        <h2>Ready to try it?</h2>
        <p class="muted">Pick a role — you can switch any time without reloading.</p>
        <div class="end-actions"><button class="btn btn-primary" data-action="signin">${ic('user-round')}Choose a role</button><button class="btn btn-ghost" data-action="copy-guide" data-label="Copy guide">${ic('copy')}<span>Copy guide</span></button></div>
      </div>
      <button class="copy-fab" data-action="copy-guide" data-label="Copy" aria-label="Copy guide for Claude">${ic('copy')}<span>Copy</span></button>
    </div>`;
    $('.guide-toc').addEventListener('click', (e) => {
      const a = e.target.closest('[data-goto]'); if (!a) return; e.preventDefault();
      const el = document.getElementById(a.dataset.goto); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' });
    });
  }

  // ======================================================
  // PROFILE
  // ======================================================
  const myEngagements = () => state.role === 'tutor' ? state.engagements.filter((e) => e.tutorId === ME_TUTOR)
    : state.role === 'guardian' ? state.engagements.filter((e) => e.guardianId === ME_GUARDIAN) : [];
  const plannedPerMonth = (e) => Math.round((e.days * 52) / 12);
  const feesSaved = () => state.engagements.filter((e) => e.tutorId === ME_TUTOR).reduce((sum, e) => sum + e.salary * 0.5, 0);
  const DOW = { 1: [0], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [6, 0, 1, 2, 3, 4] };

  function addEngagement(p, tutorId, guardianId, salary) {
    if (state.engagements.some((e) => e.postId === p.id && e.tutorId === tutorId)) return;
    state.engagements.unshift({
      id: uid('e'), postId: p.id, tutorId, guardianId, title: p.title, area: p.area, days: p.days, dow: DOW[p.days] || [0, 2, 4],
      salary: salary || (p.salary.negotiable ? 6000 : p.salary.max || p.salary.min), startedAt: Date.now(), classes: [], paid: {}, rating: null,
    });
  }

  // ---- shared class log helpers ----
  const myBySide = () => (state.role === 'tutor' ? 't' : 'g');
  const fmtDay = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const playable = (e, by) => by === 't' ? e.tutorId === ME_TUTOR : e.guardianId === ME_GUARDIAN;
  const sideName = (e, by) => by === 't' ? D.tutors[e.tutorId].short : D.guardians[e.guardianId].short;
  const openLogs = new Set();

  function notifyOther(e, text, icon = 'calendar-check') {
    const other = myBySide() === 't' ? 'g' : 't';
    if (playable(e, other)) notify(other === 't' ? 'tutor' : 'guardian', icon, text);
  }
  // Demo: when the other side isn't a playable persona, they respond by themselves.
  function autoConfirm(e, d) {
    const other = myBySide() === 't' ? 'g' : 't';
    if (playable(e, other)) return;
    setTimeout(() => {
      const en = state.engagements.find((x) => x.id === e.id); const c = en && en.classes.find((x) => x.d === d && !x.ok && !x.disputed);
      if (!c) return;
      c.ok = true; c.okTs = Date.now(); save(); stampTile(en.id);
      if (location.hash.startsWith('#/profile')) render();
      toast(`${sideName(en, other)} confirmed ${fmtDay(d)}.`, 'check-check');
    }, 2600);
  }

  function heatmap(engs) {
    const counts = {};
    engs.forEach((e) => e.classes.forEach((c) => { if (!c.disputed) counts[c.d] = (counts[c.d] || 0) + 1; }));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(today); start.setDate(start.getDate() - today.getDay() - 7 * 11);
    let cells = ''; let total = 0;
    const weeks = [];
    for (let i = 0; i < 84; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const c = d > today ? -1 : counts[dayKey(d)] || 0;
      if (c > 0) total += c;
      weeks[Math.floor(i / 7)] = (weeks[Math.floor(i / 7)] || 0) + Math.max(0, c);
      const label = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      cells += `<i class="hm ${c < 0 ? 'lx' : 'l' + Math.min(c, 2)}" title="${label}${c > 0 ? ` · ${c} class${c > 1 ? 'es' : ''}` : ''}"></i>`;
    }
    let streak = 0;
    for (let w = 11; w >= 0; w--) { if (weeks[w]) streak++; else if (w === 11) continue; else break; }
    const months = [];
    for (let w = 0; w < 12; w++) { const d = new Date(start); d.setDate(start.getDate() + w * 7); months.push(d.getDate() <= 7 ? d.toLocaleString('en-US', { month: 'short' }) : ''); }
    return {
      total, streak,
      html: `<div class="heat-wrap"><div class="heat-months">${months.map((m) => `<span>${m}</span>`).join('')}</div><div class="heat">${cells}</div></div>
        <div class="heat-legend"><span>Less</span><i class="hm l0"></i><i class="hm l1"></i><i class="hm l2"></i><span>More</span></div>`,
    };
  }

  function monthlyBars(engs, label) {
    const now = new Date(); const out = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime();
      const mk = monthKey(d);
      const v = engs.filter((e) => e.startedAt < end && (i > 0 || e.paid[mk])).reduce((sum, e) => sum + e.salary, 0);
      out.push({ m: d.toLocaleString('en-US', { month: 'short' }), v, cur: i === 0 });
    }
    const max = Math.max(...out.map((o) => o.v), 1);
    const total = out.reduce((sum, o) => sum + o.v, 0);
    return `<div class="bars" role="img" aria-label="${label} for the last six months">${out.map((o) => `<div class="bar ${o.cur ? 'cur' : ''}">
        <span class="mono">${o.v ? (o.v / 1000).toFixed(o.v % 1000 ? 1 : 0) + 'k' : '—'}</span><i style="height:${o.v ? Math.max(6, (o.v / max) * 100) : 2}%"></i><small>${o.m}</small></div>`).join('')}</div>
      <div class="bars-foot"><span>${label}, 6 months</span><b class="mono">${tk(total)}</b></div>`;
  }

  function engagementCard(e) {
    const tutorSide = state.role === 'tutor'; const me = myBySide(); const other = me === 't' ? 'g' : 't';
    const otherName = sideName(e, other);
    const who = (by) => (by === me ? 'You' : sideName(e, by));
    const mk = monthKey(); const plan = plannedPerMonth(e);
    const month = e.classes.filter((c) => c.d.startsWith(mk) && !c.disputed);
    const confirmed = month.filter((c) => c.ok).length; const waiting = month.length - confirmed;
    const today = dayKey(new Date()); const todayC = e.classes.find((c) => c.d === today && !c.disputed);
    const toConfirm = e.classes.filter((c) => !c.ok && !c.disputed && c.by !== me);
    const paidBy = e.paid[mk]; const paidWho = paidBy ? who(paidBy === true ? 'g' : paidBy) : '';
    const logOpen = openLogs.has(e.id);
    const status = (c) => c.disputed ? `<span class="log-st bad">${ic('circle-x')}Disputed</span>`
      : c.ok ? `<span class="log-st ok">${ic('check-check')}Confirmed</span>`
      : c.by === me ? `<span class="log-st wait">${ic('clock')}Waiting</span>`
      : `<span class="log-st wait">${ic('bell-dot')}Needs you</span>`;
    let todayBtn;
    if (!todayC) todayBtn = `<button class="btn btn-primary btn-sm" data-action="log-class" data-id="${e.id}"${idea('Tap after each class. It shows up instantly for the other side, who confirms it — so both always agree on how many classes happened.')}>${ic('check')}${tutorSide ? 'Log today’s class' : 'Mark class held'}</button>`;
    else if (!todayC.ok && todayC.by === me) todayBtn = `<button class="btn btn-ghost btn-sm" data-action="log-class" data-id="${e.id}">${ic('undo-2')}Undo today</button>`;
    else if (!todayC.ok) todayBtn = `<span class="today-ok wait">${ic('bell-dot')}Confirm today above</span>`;
    else todayBtn = `<span class="today-ok">${ic('check-check')}Today confirmed</span>`;

    const pct = Math.min(100, (confirmed / plan) * 100);
    return `<article class="eng">
      <div class="eng-top">
        <div style="min-width:0">
          <div class="eng-title"><h4>${esc(engName(e))}</h4><button class="icon-btn sm eng-rename" data-action="rename-eng" data-id="${e.id}" aria-label="Rename this tuition" title="Rename — only you see this name"${idea('Call this tuition whatever helps you remember it. Only you see the name.')}>${ic('pencil')}</button></div>
          ${engName(e) !== e.title ? `<p class="eng-orig">Posted as ${esc(e.title)}</p>` : ''}
          <p class="eng-sub">${esc(otherName)} · <span class="mono">${tk(e.salary)}/mo</span></p>
        </div>
        <button class="eng-pay ${paidBy ? 'paid' : ''}" data-action="toggle-paid" data-id="${e.id}" title="${paidBy ? `Marked paid by ${paidWho} — tap to undo` : `Tap to mark ${monthName()} ${tutorSide ? 'received' : 'paid'}`}"${idea('This month’s salary. Tap to mark it paid — both sides see it, with who marked it.')}>${ic(paidBy ? 'circle-check' : 'clock')}${paidBy ? 'Paid' : 'Due'}</button>
      </div>
      ${toConfirm.length ? toConfirm.slice(-2).map((c) => `<div class="eng-ask"${idea('The other side marked a class. Confirm it, or say it didn’t happen — nothing is counted silently.')}>
          <span>${esc(who(c.by))} marked <b>${fmtDay(c.d)}</b></span>
          <span class="eng-ask-btns"><button class="btn btn-primary btn-sm" data-action="confirm-class" data-id="${e.id}" data-d="${c.d}">Confirm</button><button class="btn btn-quiet btn-sm" data-action="dispute-class" data-id="${e.id}" data-d="${c.d}">No</button></span>
        </div>`).join('') : ''}
      <div class="eng-bar"${idea('Confirmed classes this month (solid) and ones still waiting for a confirmation (striped), against the plan.')}>
        <div class="meter two"><i style="width:${pct}%"></i><i class="wait" style="width:${Math.min(100 - pct, (waiting / plan) * 100)}%"></i></div>
        <span class="eng-count"><span class="mono">${confirmed}/${plan}</span> classes</span>
      </div>
      <div class="eng-foot">
        ${todayBtn}
        <button class="log-link" data-action="toggle-log" data-id="${e.id}" aria-expanded="${logOpen}"${idea('The shared class log. You and the other side see exactly the same entries, who marked each one, and whether it was confirmed.')}>Log${ic('chevron-down', 'log-chev')}</button>
      </div>
      ${logOpen ? `<div class="log-panel">
        <ul class="log-list">${e.classes.slice(-6).reverse().map((c) => `<li><span class="log-day">${fmtDay(c.d)}</span><span class="log-by">by ${esc(who(c.by))}</span>${status(c)}</li>`).join('') || '<li class="subtle">No classes logged yet.</li>'}</ul>
        <div class="log-meta">
          <span>${ic('eye')}Shared with ${esc(otherName)}</span>
          <span>Since ${new Date(e.startedAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>
          ${paidBy ? `<span>${monthName()} paid · by ${esc(paidWho)}</span>` : ''}
          ${tutorSide ? '' : `<button class="link-btn" data-action="rate" data-id="${e.id}">${e.rating ? `Rated ${e.rating}/5` : 'Rate tutor'}</button>`}
        </div>
      </div>` : ''}
    </article>`;
  }

  // Each side can give a tuition its own name; only they see it. Messages to the other side keep the original title.
  const stamped = new Set(); // engagements confirmed a moment ago: their tile shows an ink stamp
  const stampTile = (id) => { stamped.add(id); setTimeout(() => stamped.delete(id), 2400); };
  const engName = (e) => (e.nick && e.nick[myBySide()]) || e.title;

  // Compact tile: title, who, progress, and one action. Tap the tile for everything else.
  function engagementTile(e) {
    const tutorSide = state.role === 'tutor'; const me = myBySide(); const other = me === 't' ? 'g' : 't';
    const mk = monthKey(); const plan = plannedPerMonth(e);
    const month = e.classes.filter((c) => c.d.startsWith(mk) && !c.disputed);
    const confirmed = month.filter((c) => c.ok).length; const waiting = month.length - confirmed;
    const todayC = e.classes.find((c) => c.d === dayKey(new Date()) && !c.disputed);
    const toConfirm = e.classes.filter((c) => !c.ok && !c.disputed && c.by !== me);
    const paid = !!e.paid[mk];
    const pct = Math.min(100, (confirmed / plan) * 100);
    let act;
    if (toConfirm.length) act = `<button class="et-act need" data-action="open-eng" data-id="${e.id}" aria-label="Confirm a class" title="${toConfirm.length} to confirm">${ic('bell-dot')}</button>`;
    else if (!todayC) act = `<button class="et-act" data-action="log-class" data-id="${e.id}" aria-label="${tutorSide ? 'Log today’s class' : 'Mark today’s class held'}" title="${tutorSide ? 'Log today’s class' : 'Mark class held'}"${idea('One tap after each class. The other side sees it and confirms.')}>${ic('check')}</button>`;
    else if (!todayC.ok && todayC.by === me) act = `<button class="et-act wait" data-action="log-class" data-id="${e.id}" aria-label="Logged, waiting for confirmation. Tap to undo" title="Waiting for ${esc(sideName(e, other))}. Tap to undo">${ic('clock')}</button>`;
    else act = `<span class="et-act done" role="img" aria-label="Today confirmed" title="Today confirmed">${ic('check-check')}</span>`;
    return `<article class="eng-tile">${stamped.has(e.id) ? '<span class="et-stamp" aria-hidden="true">Confirmed</span>' : ''}
      <div class="et-top">
        <span class="et-pay ${paid ? 'paid' : ''}">${paid ? 'Paid' : 'Due'}</span>
        ${toConfirm.length ? `<span class="et-flag">${toConfirm.length} to confirm</span>` : ''}
        <span class="et-count" title="Classes confirmed this month"><b class="mono">${confirmed}</b>/${plan}</span>
      </div>
      <h4><button class="et-open" data-action="open-eng" data-id="${e.id}" aria-label="${esc(engName(e))}: open details">${esc(engName(e))}</button></h4>
      <div class="et-foot">
        <p class="et-sub">${esc(sideName(e, other))}</p>
        ${act}
      </div>
      <div class="meter two"><i style="width:${pct}%"></i><i class="wait" style="width:${Math.min(100 - pct, (waiting / plan) * 100)}%"></i></div>
    </article>`;
  }
  function openEng(id) {
    const e = state.engagements.find((x) => x.id === id); if (!e) return;
    openLogs.add(id);
    openModal(`<div class="eng-detail" data-eng="${id}">${engagementCard(e)}</div>`, 'sm');
  }
  // Keep an open detail sheet in step after an action re-renders the page
  function refreshEngSheet() {
    const box = $('#modal-root:not([hidden]) .eng-detail'); if (!box) return;
    const e = state.engagements.find((x) => x.id === box.dataset.eng); if (!e) return;
    box.innerHTML = engagementCard(e); icons();
  }

  const pStat = (value, label, hint) => `<div class="p-stat"${hint ? idea(hint) : ''}><b class="mono">${value}</b><span>${label}</span></div>`;
  const pSec = (title, meta, body, ideaText) => `<section class="p-sec"${ideaText ? idea(ideaText) : ''}><div class="p-sec-head"><h2>${title}</h2>${meta ? `<span class="subtle">${meta}</span>` : ''}</div>${body}</section>`;
  const quietEmpty = (icon, text, href, cta) => `<div class="p-empty">${sketch(icon)}<span>${text}</span>${href ? `<a class="link-arrow" href="${href}">${cta} ${ic('arrow-right')}</a>` : ''}</div>`;

  function renderProfile() {
    if (state.role === 'guest') return gate('Your profile', 'Track your tuitions, classes and earnings in one calm place. Pick a persona to see it.');
    return state.role === 'tutor' ? tutorProfile() : guardianProfile();
  }

  let profileTab = null;
  const pTabs = (tabs) => {
    if (!tabs.some(([k]) => k === profileTab)) profileTab = tabs[0][0];
    return `<div class="seg-tabs" role="tablist"${idea('Your profile is split into tabs so only one thing is on screen at a time.')}>${tabs.map(([k, l]) => `<button role="tab" class="${profileTab === k ? 'active' : ''}" data-action="profile-tab" data-tab="${k}">${l}</button>`).join('')}</div>`;
  };

  function tutorProfile() {
    const t = D.tutors[ME_TUTOR]; const pr = state.profile.tutor; const v = state.verified;
    const engs = v ? myEngagements() : [];
    const history = v ? D.history : [];
    const relays = state.posts.filter((p) => p.postedBy.kind === 'relay' && p.postedBy.id === ME_TUTOR);
    const filled = relays.filter((p) => p.status === 'booked').length;
    const hm = heatmap(engs);
    const mk = monthKey();
    const received = engs.reduce((sum, e) => sum + (e.paid[mk] ? e.salary : 0), 0);
    const expected = engs.reduce((sum, e) => sum + e.salary, 0);
    const lifetime = history.length + engs.length;
    const badges = [
      ['badge-check', 'Verified', v],
      ['graduation-cap', 'First tuition', lifetime > 0],
      ['repeat-2', 'Relay helper', relays.length > 0],
      ['flame', '4-week streak', hm.streak >= 4],
      ['star', 'Top rated', v && t.rating >= 4.8],
      ['trophy', '10 tuitions', lifetime >= 10],
    ];
    const tabs = pTabs([['tuitions', 'Tuitions'], ['activity', 'Activity'], ['about', 'About']]);
    let body = '';
    if (profileTab === 'tuitions') {
      body = engs.length ? `<div class="eng-grid">${engs.map(engagementTile).join('')}</div>` : quietEmpty('book-open', 'No active tuitions yet.', '#/tuitions', 'Find one');
    } else if (profileTab === 'activity') {
      body = pSec('Classes', `${hm.total} in 12 weeks · ${hm.streak}-week streak`, `<div class="card card-pad">${hm.html}</div>`, 'Every logged class fills a square. Weeks in a row with at least one class build your streak.')
        + pSec('Earnings', `${tk(received)} of ${tk(expected)} this month`, `<div class="card card-pad">${monthlyBars(engs, 'Received')}</div>`, 'Salary you marked as received each month. The current month counts only what is already paid.')
        + pSec('Past tuitions', history.length ? `${lifetime} taken in total` : '', history.length ? `<div class="card">${history.map((h) => `<div class="hist-row"><div><b>${esc(h.title)}</b><span>${esc(h.area)} · ${h.period}</span></div><span class="hist-rate">${ic('star')}${h.rating}</span></div>`).join('')}</div>` : quietEmpty('history', 'Finished tuitions will be listed here.'))
        + pSec('Shared with BUETians', relays.length ? `${filled} of ${relays.length} filled` : '', relays.length ? `<div class="card">${relays.map((r) => `<div class="side-row"><button class="side-main" data-action="open-post" data-id="${r.id}"><b>${esc(r.title)}</b><span>${esc(r.area)} · ${statusLabel[r.status]}</span></button></div>`).join('')}</div>` : quietEmpty('repeat-2', 'Offers you relay will show here.', '#/post', 'Relay a tuition'), 'Tuitions you relayed to fellow BUETians instead of a paid media.');
    } else {
      body = `<div class="card about-card">
          <p class="about-bio">${esc(pr.bio)}</p>
          <div class="tag-list">${pr.subjects.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}${pr.areas.map((x) => `<span class="chip chip-quiet">${ic('map-pin')}${esc(x)}</span>`).join('')}</div>
          <div class="about-rows">
            <label class="about-row"${idea('Let guardians know if you are taking new tuitions.')}><span><b>Open to tuitions</b><small>${pr.available ? 'Guardians see you as available' : 'Shown as fully booked'}</small></span><span class="switch"><input type="checkbox" data-action-change="availability" ${pr.available ? 'checked' : ''}/></span></label>
            <label class="about-row"${idea('How guardians find you in Explore and Search. Turn it off to hide your listing.')}><span><b>Show me to guardians</b><small>${esc(pr.headline)} · ${tk(pr.rateMin)}–${kfmt(pr.rateMax)}/mo</small></span><span class="switch"><input type="checkbox" data-action-change="listed" ${pr.listed ? 'checked' : ''}/></span></label>
          </div>
          <div class="ad-insights"${idea('How your ad is doing. Views, guardians who tapped Interested, and public questions.')}>
            <span><b class="mono">${pr.ad.views}</b>views</span><span><b class="mono">${interestCount(tutorListing(ME_TUTOR))}</b>interested</span><span><b class="mono">${state.qa.filter((q) => q.tutorId === ME_TUTOR).length}</b>questions</span>
          </div>
          <div class="eng-actions"><a class="btn btn-primary btn-sm" href="#/ad">${ic('megaphone')}Edit my ad</a><a class="btn btn-ghost btn-sm" href="#/tutor/t0">${ic('eye')}View</a></div>
        </div>`
        + pSec('Reputation', v ? `${t.rating.toFixed(1)} · ${D.reviews.length} reviews` : '', `<div class="badge-row"${idea('Milestones. Locked ones are faded until you earn them.')}>${badges.map(([i, l, on]) => `<span class="badge-dot ${on ? 'on' : ''}" title="${l}${on ? '' : ' (locked)'}">${ic(i)}</span>`).join('')}</div>
          ${v ? D.reviews.slice(0, 2).map((r) => `<figure class="review"><blockquote>${esc(r.text)}</blockquote><figcaption>${ic('star')}${r.rating} · ${esc(r.by)}</figcaption></figure>`).join('') : ''}`);
    }

    app.innerHTML = `
    <div class="container me-page">
      ${meSwitch('profile')}
      <section class="p-hero">
        <span class="avatar xl">${v ? initials(t.name) : 'NB'}</span>
        <div class="p-id">
          <h1>${esc(v ? t.name : 'New BUETian')}${v ? `<span class="p-tick" title="Verified BUETian" aria-label="Verified">${ic('badge-check')}</span>` : ''}</h1>
          <div class="p-sub">${v ? `<span>${t.dept} ’${t.batch}</span>` : `<span>Not verified yet</span>`}</div>
        </div>
        <button class="icon-btn" data-action="edit-profile" aria-label="Edit profile" title="Edit profile"${idea('Edit your headline, bio, rate, subjects and areas — what guardians see.')}>${ic('pencil')}</button>
      </section>
      ${note('Your home base: log each class in one tap, mark salary received, keep your streak going. History holds past and shared tuitions; About holds your bio, listing and reviews.')}
      ${v ? '' : `<div class="verify-card" style="margin-top:20px"><h4>${ic('shield-alert')}Verify to unlock your profile</h4><p>Once verified, your tuitions, earnings and activity show up here.</p><button class="btn btn-primary btn-sm" data-action="verify">${ic('id-card')}Start verification</button></div>`}
      ${stats3([
        [engs.length, 'Active'],
        [tk(received), `Received in ${monthName().slice(0, 3)}`, 'Salary marked received this month.'],
        [tk(v ? feesSaved() : 0), 'Fees saved', 'Half of the first month of every tuition — what a typical media would have taken.'],
      ])}
      ${tabs}
      <div class="p-body">${body}</div>
    </div>`;
    refreshEngSheet();
  }

  function guardianProfile() {
    const g = D.guardians[ME_GUARDIAN]; const pr = state.profile.guardian;
    const mine = state.posts.filter(isMine);
    const engs = myEngagements();
    const apps = state.applications.filter((a) => mine.some((p) => p.id === a.postId) && a.status !== 'withdrawn');
    const hm = heatmap(engs);
    const mk = monthKey();
    const paidNow = engs.reduce((sum, e) => sum + (e.paid[mk] ? e.salary : 0), 0);
    const tabs = pTabs([['tutors', 'Tutors'], ['activity', 'Activity'], ['posts', 'Posts'], ['about', 'About']]);
    let body = '';
    if (profileTab === 'tutors') {
      body = engs.length ? `<div class="eng-grid">${engs.map(engagementTile).join('')}</div>` : quietEmpty('users', 'Hire a tutor and they will show up here.', '#/tutors', 'Find tutors');
    } else if (profileTab === 'activity') {
      body = pSec('Classes held', `${hm.total} in 12 weeks`, `<div class="card card-pad">${hm.html}</div>`, 'Each class marked as held fills a square — an easy way to keep an eye on regularity.')
        + pSec('Payments', 'To tutors', `<div class="card card-pad">${monthlyBars(engs, 'Paid to tutors')}</div>`);
    } else if (profileTab === 'posts') {
      body = mine.length ? `<div class="card">${mine.map((p) => `<div class="side-row"><button class="side-main" data-action="open-post" data-id="${p.id}"><b>${esc(p.title)}</b><span><span class="status ${p.status}">${statusLabel[p.status]}</span> · ${applicantCount(p)} applied · ${ago(p.postedAt)}</span></button></div>`).join('')}</div>` : quietEmpty('file-plus', 'No posts yet.', '#/post', 'Post a tuition');
    } else {
      body = `<div class="card about-card">
          <p class="about-bio">${esc(pr.about)}</p>
          <div class="tag-list"><span class="chip chip-quiet">${ic('map-pin')}${esc(pr.area)}</span><span class="chip chip-quiet">${ic('message-square')}${esc(pr.contact)}</span></div>
          <p class="about-fine">${ic('shield-check')}Your phone number stays hidden until you confirm a tutor. Never pay anyone to “unlock” a tutor.</p>
        </div>`;
    }
    app.innerHTML = `
    <div class="container me-page">
      ${meSwitch('profile')}
      <section class="p-hero">
        <span class="avatar xl warm">${initials(g.name)}</span>
        <div class="p-id">
          <h1>${esc(g.name)}</h1>
          <div class="p-sub"><span>Guardian</span><span>${esc(pr.area)}</span></div>
        </div>
        <button class="icon-btn" data-action="edit-profile" aria-label="Edit profile" title="Edit profile">${ic('pencil')}</button>
      </section>
      ${note('Transparent by design: when your tutor logs a class, it appears here right away for you to confirm (or flag). Payments show who marked them. Both sides always see the same record.')}
      ${stats3([
        [engs.length, 'Tutors'],
        [tk(paidNow), `Paid in ${monthName().slice(0, 3)}`],
        [tk(0), 'Paid to platform'],
      ])}
      ${tabs}
      <div class="p-body">${body}</div>
    </div>`;
    refreshEngSheet();
  }

  // ---------- search alerts (managed from the Search page) ----------
  function openAlerts() {
    openModal(`<div class="modal-pad">
      <h2>Your alerts</h2>
      <p class="modal-lead">Saved searches. When a new tuition matches one, you get a notification.</p>
      <div class="card" style="margin-top:18px">${state.alerts.length ? state.alerts.map((al) => { const n = filtered(fromSnap(al.f)).filter((x) => x.status !== 'booked').length; return `<div class="side-row"><button class="side-main" data-action="open-alert" data-id="${al.id}"><b>${esc(al.label)}</b><span>${n} open match${n === 1 ? '' : 'es'}</span></button><button class="icon-btn sm" data-action="del-alert" data-id="${al.id}" aria-label="Delete alert">${ic('x')}</button></div>`; }).join('')
        : `<div class="p-empty" style="border:0">${ic('bell-plus')}<span>No alerts yet. Search or set filters, then tap the bell to save it.</span></div>`}</div>
    </div>`, 'sm');
  }

  function openEditProfile() {
    if (state.role === 'tutor') {
      const pr = state.profile.tutor;
      openModal(`<form class="modal-pad" id="edit-form">
        <h2>Edit profile</h2><p class="modal-lead">This is what guardians see when you apply.</p>
        <div class="form-grid" style="margin-top:20px">
          <div class="field full"><label for="ep-head">Headline</label><input class="input" id="ep-head" maxlength="70" value="${esc(pr.headline)}" autofocus/><span class="hint">One line guardians see first in Find tutors</span></div>
          <div class="field full"><label for="ep-bio">Short bio</label><textarea class="textarea" id="ep-bio" maxlength="200">${esc(pr.bio)}</textarea></div>
          <div class="field"><label for="ep-rmin">Rate from</label><div class="input-prefix"><span>৳</span><input class="input mono" id="ep-rmin" type="number" step="500" min="0" value="${pr.rateMin}"/></div></div>
          <div class="field"><label for="ep-rmax">Rate to</label><div class="input-prefix"><span>৳</span><input class="input mono" id="ep-rmax" type="number" step="500" min="0" value="${pr.rateMax}"/></div></div>
          <div class="field full"><span class="field-label">Strong subjects</span><div class="chip-select" id="ep-subjects">${D.SUBJECTS.map((x) => `<button type="button" data-v="${x}" class="${pr.subjects.includes(x) ? 'on' : ''}">${x}</button>`).join('')}</div></div>
          <div class="field full"><span class="field-label">Preferred areas</span><div class="chip-select" id="ep-areas">${D.AREAS.map((x) => `<button type="button" data-v="${x}" class="${pr.areas.includes(x) ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        </div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit">Save profile</button></div>
      </form>`);
      $$('#ep-subjects, #ep-areas').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.classList.toggle('on'); }));
      $('#edit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        pr.bio = $('#ep-bio').value.trim() || pr.bio;
        pr.headline = $('#ep-head').value.trim() || pr.headline;
        pr.rateMin = Number($('#ep-rmin').value) || pr.rateMin;
        pr.rateMax = Math.max(pr.rateMin, Number($('#ep-rmax').value) || pr.rateMax);
        pr.subjects = $$('#ep-subjects .on').map((b) => b.dataset.v);
        pr.areas = $$('#ep-areas .on').map((b) => b.dataset.v);
        save(); closeModal(); render(); toast('Profile updated.');
      });
    } else {
      const pr = state.profile.guardian;
      const opts = ['In-app chat first', 'Phone after confirming'];
      openModal(`<form class="modal-pad" id="edit-form">
        <h2>Edit profile</h2><p class="modal-lead">Tutors see this on your posts. Your phone number is never shown.</p>
        <div class="form-grid" style="margin-top:20px">
          <div class="field"><label for="ep-area">Area</label><select class="select" id="ep-area">${D.AREAS.map((a) => `<option ${a === pr.area ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
          <div class="field"><label for="ep-contact">Contact preference</label><select class="select" id="ep-contact">${opts.map((o) => `<option ${o === pr.contact ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
          <div class="field full"><label for="ep-about">About your family</label><textarea class="textarea" id="ep-about" maxlength="200" autofocus>${esc(pr.about)}</textarea></div>
        </div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit">Save profile</button></div>
      </form>`);
      $('#edit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        Object.assign(pr, { area: $('#ep-area').value, contact: $('#ep-contact').value, about: $('#ep-about').value.trim() || pr.about });
        save(); closeModal(); render(); toast('Profile updated.');
      });
    }
  }

  function openRate(id) {
    const e = state.engagements.find((x) => x.id === id); if (!e) return;
    e.other = D.tutors[e.tutorId].short;
    openModal(`<div class="modal-pad">
      <h2>Rate ${esc(e.other)}</h2><p class="modal-lead">${esc(e.title)}. Ratings are shown on the tutor's profile.</p>
      <div class="rate-stars" id="rate-stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" class="${(e.rating || 0) >= n ? 'on' : ''}" aria-label="${n} star${n > 1 ? 's' : ''}">${ic('star')}</button>`).join('')}</div>
      <div class="modal-actions"><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`, 'sm');
    $('#rate-stars').addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      e.rating = Number(b.dataset.n); save(); closeModal(); render(); toast(`Thanks — you rated ${e.other} ${e.rating}/5.`, 'star');
    });
  }

  // ======================================================
  // ROUTER
  // ======================================================
  function render() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [route, arg] = raw.split('?')[0].split('/');
    $('#notif-pop').hidden = true;
    document.body.classList.toggle('explore-mode', route === 'explore');
    document.body.classList.toggle('home-mode', !route);
    if (route === 'explore') { try { localStorage.setItem('explore-seen', '1'); } catch { /* ignore */ } }
    document.body.classList.toggle('explore-seen', (() => { try { return !!localStorage.getItem('explore-seen'); } catch { return false; } })());
    document.body.classList.toggle('is-guardian', state.role === 'guardian');
    document.body.classList.toggle('show-footer', ['about', 'guide'].includes(route || ''));
    switch (route) {
      case 'explore': renderExplore(); break;
      case 'about': renderAbout(); break;
      case 'ad': renderAdBuilder(); break;
      case 'guide': renderGuide(); break;
      case 'tuitions': if (state.role === 'guardian') { history.replaceState(null, '', '#/tutors'); renderTutors(); } else renderTuitions(); break;
      case 'tuition': renderTuitions(arg); break;
      case 'post': renderPostForm(); break;
      case 'dashboard': renderDashboard(); break;
      case 'messages': if (!keepThread && isPhone()) activeThread = null; keepThread = false; renderMessages(); break;
      case 'profile': renderProfile(); break;
      case 'tutors': renderTutors(); break;
      case 'tutor': renderTutorPage(arg); break;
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
    if (!e.target.closest('.acct-wrap') || e.target.closest('#acct-pop a, #acct-pop button')) { const ap = $('#acct-pop'); if (ap) ap.hidden = true; }

    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (e.target.closest('[data-stop]')) return;
    const { action, id } = el.dataset;
    // nested buttons in cards shouldn't open the card
    if (action !== 'open-post') e.stopPropagation();

    switch (action) {
      case 'toggle-idea': setIdea(!document.body.classList.contains('idea-on')); break;
      case 'toggle-dark': setDark(!document.body.classList.contains('dark')); renderHeader(); break;
      case 'toggle-lang': setLang(LANG === 'bn' ? 'en' : 'bn'); break;
      case 'toggle-account': { const ap = $('#acct-pop'); ap.hidden = !ap.hidden; $('#notif-pop').hidden = true; icons(); break; }
      case 'quick-filter':
        if (state.role === 'guardian') { resetTf(); QUICK_G[Number(el.dataset.i)].set(); goOrRender('#/tutors'); }
        else { resetFilters(); QUICK[Number(el.dataset.i)].set(filters); goOrRender('#/tuitions'); }
        break;
      case 'quick-tf': resetTf(); QUICK_G[Number(el.dataset.i)].set(); goOrRender('#/tutors'); break;
      case 'save-alert': {
        if (state.role === 'guest') { openSignin('Switch to a tutor role to save alerts'); break; }
        if (state.role !== 'tutor') { toast('Search alerts are for tutors. Switch role to try them.', 'info'); break; }
        if (!filters.q.trim() && !filters.levels.size && !filters.mediums.size && !filters.area && filters.gender === 'Any' && !filters.minSalary && !filters.openOnly && !filters.savedOnly) { openAlerts(); break; }
        const label = filterLabel(filters);
        if (state.alerts.some((a) => a.label === label)) { toast('You already have this alert.', 'bell'); break; }
        state.alerts.unshift({ id: uid('al'), label, f: snapFilters(), ts: Date.now() }); save();
        toast(`Alert saved: ${label}.`, 'bell-plus'); render(); break;
      }
      case 'manage-alerts': openAlerts(); break;
      case 'open-alert': { const al = state.alerts.find((a) => a.id === id); if (al) { resetFilters(); Object.assign(filters, fromSnap(al.f)); closeModal(); if (location.hash.startsWith('#/tuitions')) render(); else location.hash = '#/tuitions'; } break; }
      case 'del-alert': state.alerts = state.alerts.filter((a) => a.id !== id); save(); if (!$('#modal-root').hidden) { openAlerts(); } render(); toast('Alert removed.', 'bell-off'); break;
      case 'edit-profile': openEditProfile(); break;
      case 'rate': openRate(id); break;
      case 'open-eng': openEng(id); break;
      case 'rename-eng': {
        const en = state.engagements.find((x) => x.id === id); const box = el.closest('.eng-title'); if (!en || !box) break;
        const card = box.parentElement; card.querySelector('.eng-orig')?.remove();
        box.outerHTML = `<form class="eng-rename-form" id="eng-rename"><label class="sr-only" for="eng-name">Tuition name</label>
          <input class="input" id="eng-name" maxlength="60" autocomplete="off" value="${esc(engName(en))}"/>
          <span class="eng-rename-row"><span class="hint">Only you see this name. Leave it empty to use “${esc(en.title)}”.</span>
          <span class="eng-rename-btns"><button type="button" class="btn btn-quiet btn-sm" data-action="rename-cancel">Cancel</button><button class="btn btn-primary btn-sm">Save</button></span></span></form>`;
        const f = $('#eng-rename'); const inp = $('#eng-name'); inp.focus(); inp.select();
        f.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const v = inp.value.trim().replace(/\s+/g, ' '); const me = myBySide();
          en.nick = en.nick || {};
          if (!v || v === en.title) delete en.nick[me]; else en.nick[me] = v;
          save(); render(); toast(v && v !== en.title ? 'Renamed. Only you see this name.' : 'Back to the original name.', 'pencil');
        });
        break;
      }
      case 'rename-cancel': render(); break;
      case 'log-class': {
        const en = state.engagements.find((x) => x.id === id); if (!en) break;
        const me = myBySide(); const d = dayKey(new Date());
        const c = en.classes.find((x) => x.d === d && !x.disputed);
        if (c && c.by === me && !c.ok) { en.classes.splice(en.classes.indexOf(c), 1); toast('Removed today’s class.', 'undo-2'); }
        else if (!c) {
          en.classes.push({ d, by: me, ok: false, ts: Date.now() });
          notifyOther(en, `${sideName(en, me)} marked today (${en.title}) as ${me === 't' ? 'tutored' : 'held'}. Please confirm.`);
          toast(`Logged. ${sideName(en, me === 't' ? 'g' : 't')} can see it now.`, 'check');
          autoConfirm(en, d);
        }
        save(); render(); break;
      }
      case 'confirm-class': case 'dispute-class': {
        const en = state.engagements.find((x) => x.id === id); if (!en) break;
        const c = en.classes.find((x) => x.d === el.dataset.d && !x.ok && !x.disputed); if (!c) break;
        if (action === 'confirm-class') { c.ok = true; c.okTs = Date.now(); stampTile(en.id); notifyOther(en, `${sideName(en, myBySide())} confirmed the class on ${fmtDay(c.d)}.`, 'check-check'); toast(`Confirmed ${fmtDay(c.d)}.`, 'check-check'); }
        else { c.disputed = true; notifyOther(en, `${sideName(en, myBySide())} says the class on ${fmtDay(c.d)} didn’t happen.`, 'circle-alert'); toast('Marked as not held. Both sides can see it.', 'circle-x'); }
        save(); render(); break;
      }
      case 'toggle-log': openLogs.has(id) ? openLogs.delete(id) : openLogs.add(id); render(); break;
      case 'toggle-paid': {
        const en = state.engagements.find((x) => x.id === id); if (!en) break;
        const mk = monthKey(); const me = myBySide();
        if (en.paid[mk]) { delete en.paid[mk]; toast(`${monthName()} marked unpaid.`, 'wallet'); }
        else { en.paid[mk] = me; notifyOther(en, `${sideName(en, me)} marked ${monthName()} salary as paid (${en.title}).`, 'wallet'); toast(`${monthName()} marked ${me === 't' ? 'received' : 'paid'} — visible to both.`, 'wallet'); }
        save(); render(); break;
      }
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
          el.classList.toggle('saved', i < 0); el.innerHTML = ic(i < 0 ? 'bookmark-check' : 'bookmark') + (el.classList.contains('rail-btn') ? `<span>${i < 0 ? 'Saved' : 'Save'}</span>` : ''); icons();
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
        const r = el.dataset.role; const fromWelcome = !!el.closest('#welcome');
        const changed = currentRole() !== r;
        setRole(r);
        try { sessionStorage.setItem('role-picked', '1'); } catch { /* ignore */ }
        closeModal(); closeWelcome();
        const ap = $('#acct-pop'); if (ap) ap.hidden = true;
        const stay = !fromWelcome && !!el.closest('.modal') && signinStay;
        signinStay = false;
        if (!stay && location.hash && location.hash !== '#/' && location.hash !== '#') location.hash = '#/';
        else render();
        if (changed || fromWelcome) toast(`Viewing as ${roleOf(r).title}.`, roleOf(r).icon);
        break;
      }
      case 'signout': setRole('guest'); closeModal(); toast('Viewing as Just looking.', 'eye'); render(); break;
      case 'verify': openVerify(); break;
      case 'reset-demo':
        state = seed(); save(); resetFilters();
        closeModal(); render(); toast('Demo data restored.', 'rotate-ccw'); break;
      case 'how-tab': drawSteps(el.dataset.tab); break;
      case 'home-filters': {
        const q = $('#hero-q') ? $('#hero-q').value : '';
        if (state.role === 'guardian') { resetTf(); tf.q = q; location.hash = '#/tutors'; } else { resetFilters(); filters.q = q; location.hash = '#/tuitions'; }
        setTimeout(() => { const f = $('#filters'); if (f && !f.classList.contains('open')) { f.classList.add('open'); document.body.style.overflow = 'hidden'; } }, 80);
        break;
      }
      case 'toggle-filters': { const f = $('#filters'); f.classList.toggle('open'); document.body.style.overflow = f.classList.contains('open') ? 'hidden' : ''; break; }
      case 'clear-filters':
        resetFilters(); document.body.style.overflow = ''; renderTuitions(); break;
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
        else if (a.status === 'shortlisted') { a.status = 'confirmed'; p.status = 'booked'; addEngagement(p, ME_TUTOR, p.postedBy.kind === 'guardian' ? p.postedBy.id : 'g8', a.salary); notify('tutor', 'circle-check', `Confirmed for "${p.title}". Contact details unlocked.`); dashTab = 'confirmed'; toast('Confirmed! Contact details are now visible.', 'circle-check'); }
        save(); render(); break;
      }
      case 'g-shortlist': case 'g-confirm': case 'g-decline': {
        const a = state.applications.find((x) => x.id === id); if (!a) break;
        const p = post(a.postId); const t = D.tutors[a.tutorId];
        if (action === 'g-shortlist') { a.status = 'shortlisted'; toast(`${t.short} shortlisted. You can chat now.`, 'star'); }
        if (action === 'g-decline') { a.status = 'declined'; toast(`${t.short} was notified politely.`, 'circle-x'); }
        if (action === 'g-confirm') {
          if (!confirm(`Confirm ${t.short} for this tuition? Other applicants will be declined and the post marked Booked.`)) break;
          a.status = 'confirmed'; p.status = 'booked'; addEngagement(p, t.id, ME_GUARDIAN, a.salary);
          state.applications.forEach((o) => { if (o.postId === p.id && o.id !== a.id && ['applied', 'shortlisted'].includes(o.status)) o.status = 'declined'; });
          toast(`${t.short} confirmed. Contact details shared with both sides.`, 'circle-check');
        }
        save(); render(); break;
      }
      case 'chat-post': openChatFor(id, ME_TUTOR); break;
      case 'chat-app': { const a = state.applications.find((x) => x.id === id); if (a) openChatFor(a.postId, a.tutorId); break; }
      case 'open-thread': activeThread = id; renderMessages(); window.scrollTo(0, 0); break;
      case 'close-thread': activeThread = null; renderMessages(); break;
      case 'toggle-post': expanded.has(id) ? expanded.delete(id) : expanded.add(id); render(); break;
      case 'profile-tab': profileTab = el.dataset.tab; render(); break;
      case 'open-tutor': location.hash = '#/tutor/' + id; break;
      case 'copy-guide': copyGuide(el); break;
      case 'open-guide': try { sessionStorage.setItem('role-picked', '1'); } catch { /* ignore */ } closeWelcome(); location.hash = '#/guide'; break;
      case 'tutor-tab': tutorTab = el.dataset.tab; render(); break;
      case 'answer-q': answeringQ = id; render(); break;
      case 'interested': {
        if (state.role === 'tutor' && id === ME_TUTOR) break;
        const i = state.interested.indexOf(id);
        if (i >= 0) state.interested.splice(i, 1); else { state.interested.push(id); if (id === ME_TUTOR) notify('tutor', 'hand-heart', 'A guardian is interested in your ad.'); }
        save();
        if (el.classList.contains('ri')) { el.classList.toggle('on', i < 0); el.querySelector('span').textContent = interestCount(tutorListing(id)); }
        else render();
        if (i < 0) toast('Marked interested. Request when you’re ready.', 'hand-heart');
        break;
      }
      case 'feed': if (state.role !== 'guardian') { feed = el.dataset.feed; render(); } break;
      case 'reel-prev': reelStep(-1); break;
      case 'reel-next': reelStep(1); break;
      case 'reel-top': { const r = $('#reels'); if (r) r.scrollTo({ top: 0, behavior: 'smooth' }); break; }
      case 'share-tutor': {
        const url = location.href.split('#')[0] + '#/tutor/' + id;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Profile link copied.', 'link'), () => toast('Link: ' + url, 'link'));
        break;
      }
      case 'save-tutor': {
        const i = state.savedTutors.indexOf(id);
        i >= 0 ? state.savedTutors.splice(i, 1) : state.savedTutors.push(id); save();
        toast(i >= 0 ? 'Removed from saved tutors.' : 'Tutor saved.', i >= 0 ? 'bookmark' : 'bookmark-check');
        if ($('#tlist')) updateTutors();
        else if (el.classList.contains('rail-btn') || el.classList.contains('save-btn') || el.classList.contains('ri')) { el.classList.toggle('saved', i < 0); el.innerHTML = ic(i < 0 ? 'bookmark-check' : 'bookmark') + (el.classList.contains('rail-btn') ? `<span>${i < 0 ? 'Saved' : 'Save'}</span>` : ''); icons(); }
        else render();
        break;
      }
      case 'clear-tf': resetTf(); document.body.style.overflow = ''; renderTutors(); break;
      case 'drop-tf': {
        const { k, v } = el.dataset;
        if (k === 'subject') tf.subjects.delete(v); else if (k === 'level') tf.levels.delete(v);
        else if (k === 'area') tf.area = ''; else if (k === 'gender') tf.gender = 'Any'; else if (k === 'mode') tf.mode = 'Any';
        else if (k === 'maxRate') tf.maxRate = 0; else tf[k] = false;
        renderTutors(); break;
      }
      case 'request-tutor': openRequest(id); break;
      case 'accept-request': acceptRequest(id); break;
      case 'decline-request': { const rq = state.requests.find((r) => r.id === id); if (rq) { rq.status = 'declined'; save(); render(); toast('Declined politely.', 'circle-x'); } break; }
      case 'hire-request': hireRequest(id); break;
      case 'chat-request': { const rq = state.requests.find((r) => r.id === id); if (rq) { const th = threadForRequest(rq); save(); activeThread = th.id; keepThread = true; location.hash = '#/messages'; } break; }
      case 'quick': sendMsg(el.dataset.text); break;
    }
  });

  document.addEventListener('change', (e) => {
    const ls = e.target.closest('[data-action-change="listed"]');
    if (ls) { state.profile.tutor.listed = ls.checked; save(); render(); toast(ls.checked ? 'Your listing is visible in Find tutors.' : 'Your listing is hidden.', 'eye'); return; }
    const av = e.target.closest('[data-action-change="availability"]');
    if (av) { state.profile.tutor.available = av.checked; save(); render(); toast(av.checked ? 'You are open to new tuitions.' : 'Marked as not taking tuitions.', 'circle-user-round'); return; }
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
    if (e.key === 'Escape' && $('#welcome')) { setRole('guest'); try { sessionStorage.setItem('role-picked', '1'); } catch { /* ignore */ } closeWelcome(); render(); return; }
    if (document.body.classList.contains('explore-mode') && $('#modal-root').hidden && !(e.target.closest && e.target.closest('input, textarea, select'))) {
      if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) { e.preventDefault(); reelStep(1); return; }
      if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); reelStep(-1); return; }
    }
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

  // ---------- phone tab bar: compact on scroll down, tap feedback, re-tap scrolls to top ----------
  const tabbar = $('.tabbar');
  if (tabbar) {
    setTimeout(() => tabbar.classList.add('ready'), 300);
    let lastY = scrollY, tbRaf = 0;
    window.addEventListener('scroll', () => {
      cancelAnimationFrame(tbRaf);
      tbRaf = requestAnimationFrame(() => {
        const y = scrollY, dy = y - lastY;
        if (Math.abs(dy) < 10) return;
        tabbar.classList.toggle('compact', dy > 0 && y > 80);
        lastY = y;
      });
    }, { passive: true });
    window.addEventListener('hashchange', () => { tabbar.classList.remove('compact'); lastY = 0; });
    tabbar.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return;
      const ico = a.querySelector('.lucide');
      if (ico) { ico.classList.remove('tap'); void ico.getBoundingClientRect(); ico.classList.add('tap'); }
      if (a.classList.contains('active')) {
        e.preventDefault();
        const reels = $('#reels');
        if (reels) reels.scrollTo({ top: 0, behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // ======================================================
  // BANGLA — interface text is translated on screen. People's
  // own words (titles, names, notes, posters) stay as written.
  // ======================================================
  const BN = {
    'Home': 'হোম', 'Explore': 'এক্সপ্লোর', 'Search': 'খুঁজুন', 'Post a tuition': 'টিউশন পোস্ট করুন', 'Dashboard': 'ড্যাশবোর্ড', 'Messages': 'মেসেজ',
    'Profile': 'প্রোফাইল', 'Idea': 'আইডিয়া', 'Notifications': 'নোটিফিকেশন', 'Mark all read': 'সব পড়া হয়েছে', 'Me': 'আমি', 'Inbox': 'ইনবক্স',
    'Switch role': 'রোল বদলান', 'Reset demo data': 'ডেমো ডেটা রিসেট', 'Choose role': 'রোল বেছে নিন', 'Dark mode': 'ডার্ক মোড', 'Light mode': 'লাইট মোড',
    'Verified tutor': 'যাচাইকৃত টিউটর', 'Not verified yet': 'এখনো যাচাই হয়নি', 'Guardian': 'অভিভাবক', 'Tutor': 'টিউটর', 'Tutors': 'টিউটর', 'Tuitions': 'টিউশন',
    'Full guide': 'পূর্ণ গাইড', 'How it works & FAQ': 'যেভাবে কাজ করে ও প্রশ্নোত্তর', 'How it works': 'যেভাবে কাজ করে', 'Turn off': 'বন্ধ করুন',
    'Idea mode — hover or tap highlighted items to learn what they do': 'আইডিয়া মোড — চিহ্নিত অংশে ট্যাপ করে জানুন সেটি কী করে',
    'Explain features': 'ফিচার বুঝিয়ে দিন', 'Primary': 'প্রধান', 'App': 'অ্যাপ', 'BUETian Tuition home': 'বুয়েটিয়ান টিউশন হোম',
    'Tuition for BUETians.': 'বুয়েটিয়ানদের জন্য টিউশন।', 'Zero media fee.': 'মিডিয়া ফি শূন্য।',
    'See everything this app can do': 'অ্যাপটি কী কী পারে, সব দেখুন', 'New here? See everything this app can do': 'নতুন? অ্যাপটি কী কী পারে দেখুন',
    'Subject, class or area': 'বিষয়, ক্লাস বা এলাকা', 'Subject, area or tutor name': 'বিষয়, এলাকা বা টিউটরের নাম', 'Search tuitions': 'টিউশন খুঁজুন', 'Search tutors': 'টিউটর খুঁজুন',
    'Welcome to BUETian Tuition': 'বুয়েটিয়ান টিউশনে স্বাগতম', 'A demo of a zero-fee tuition board for BUET students. Who do you want to be?': 'বুয়েট শিক্ষার্থীদের জন্য ফি-ছাড়া টিউশন বোর্ডের ডেমো। আপনি কে হিসেবে দেখতে চান?',
    'A verified BUET student looking for tuitions': 'টিউশন খুঁজছেন এমন যাচাইকৃত বুয়েট শিক্ষার্থী', 'New BUETian': 'নতুন বুয়েটিয়ান', 'Not verified yet — try the verification flow': 'এখনো যাচাই হয়নি — যাচাই প্রক্রিয়াটি দেখুন',
    'A parent looking for a tutor': 'টিউটর খুঁজছেন এমন অভিভাবক', 'Just looking': 'শুধু দেখছি', 'Browse as a visitor, no account': 'অ্যাকাউন্ট ছাড়া ঘুরে দেখুন',
    'Switch roles anytime from the top right. All data is fictional.': 'উপরে ডান দিক থেকে যেকোনো সময় রোল বদলান। সব তথ্য কাল্পনিক।',
    'Open': 'খোলা', 'Temporarily booked': 'সাময়িকভাবে বুকড', 'Booked': 'বুকড', 'Area': 'এলাকা', 'Schedule': 'সময়সূচি', 'Student': 'শিক্ষার্থী',
    'Male or female': 'ছেলে বা মেয়ে', 'Male': 'ছেলে', 'Female': 'মেয়ে', 'Male / Female': 'ছেলে / মেয়ে', 'Apply': 'আবেদন করুন', 'Apply now': 'এখনই আবেদন করুন', 'Save': 'সেভ', 'Saved': 'সেভ করা',
    'Share': 'শেয়ার', 'Details': 'বিস্তারিত', 'Relayed': 'শেয়ার করা', "You're all caught up": 'সব দেখা শেষ', 'That\'s every open tuition for now.': 'এই মুহূর্তের সব খোলা টিউশন দেখা হয়েছে।',
    "That's every tutor for now.": 'এই মুহূর্তের সব টিউটর দেখা হয়েছে।', 'Search with filters': 'ফিল্টার দিয়ে খুঁজুন', 'Back to top': 'শুরুতে ফিরুন',
    'Note': 'নোট', 'Applied': 'আবেদন হয়েছে', 'Requested': 'অনুরোধ গেছে', 'Hired': 'নিয়োগ হয়েছে', 'Posted': 'পোস্ট হয়েছে', 'Live': 'চালু',
    'Application sent': 'আবেদন পাঠানো হয়েছে', 'Track it': 'ট্র্যাক করুন', 'See requests': 'অনুরোধ দেখুন', 'Open profile': 'প্রোফাইল খুলুন', 'You’re hired': 'আপনি নিয়োগ পেয়েছেন',
    'Your tuition is live': 'আপনার টিউশন চালু হয়েছে', 'See applicants': 'আবেদনকারী দেখুন', 'Thanks for relaying': 'শেয়ার করার জন্য ধন্যবাদ', 'Your ad is live': 'আপনার বিজ্ঞাপন চালু হয়েছে',
    "That's the demo in action.": 'এই হলো ডেমোটি।', 'What would make it better? I read every message.': 'কী করলে আরও ভালো হবে? প্রতিটি মেসেজ আমি পড়ি।',
    "That's every card in this demo.": 'ডেমোর সব কার্ড দেখা শেষ।', 'What would make it better?': 'কী করলে আরও ভালো হবে?',
    'Contact details are unlocked. Classes and payments are tracked on your profile, the same for both sides.': 'যোগাযোগের তথ্য খুলে গেছে। ক্লাস আর পেমেন্ট দুই পক্ষের প্রোফাইলে একইভাবে ট্র্যাক হয়।',
    'Verified BUETians can see it and apply now. Applicants appear in your dashboard.': 'যাচাইকৃত বুয়েটিয়ানরা এখন দেখে আবেদন করতে পারবেন। আবেদনকারীরা ড্যাশবোর্ডে দেখাবে।',
    'Fellow BUETians can see it now, with no media fee for anyone.': 'অন্য বুয়েটিয়ানরা এখন দেখতে পাচ্ছেন, কারও জন্য কোনো মিডিয়া ফি নেই।',
    'Guardians can find it in Explore and Search, and request you directly.': 'অভিভাবকেরা এটি এক্সপ্লোর ও সার্চে খুঁজে পাবেন, সরাসরি অনুরোধও করতে পারবেন।',
    'They usually reply within a few hours. Here it takes a few seconds.': 'সাধারণত কয়েক ঘণ্টায় উত্তর আসে। ডেমোতে কয়েক সেকেন্ডে।',
    'Switch to Tutor to answer it yourself.': 'নিজে উত্তর দিতে টিউটর রোলে যান।', 'When and where': 'কখন ও কোথায়', 'Money and tutor': 'বেতন ও টিউটর', 'Copy and paste this into Claude for a detailed breakdown.': 'বিস্তারিত জানতে এটি কপি করে Claude-এ পেস্ট করুন।', 'One tap copies the whole guide below, with a short prompt in front.': 'এক ট্যাপে নিচের পুরো গাইড কপি হয়, সামনে ছোট একটি প্রম্পটসহ।', 'Everything BUETian Tuition can do': 'বুয়েটিয়ান টিউশন যা যা পারে', 'Every feature, explained in one place — for tutors, guardians and the curious.': 'সব ফিচার এক জায়গায় — টিউটর, অভিভাবক আর আগ্রহী সবার জন্য।', 'Copy guide': 'গাইড কপি করুন',
    'Keep your whole first month.': 'প্রথম মাসের পুরো বেতন আপনার।', 'Typical medias take half of a tutor\'s first salary. Here, nothing — not now, not later.': 'সাধারণ মিডিয়া টিউটরের প্রথম বেতনের অর্ধেক নিয়ে নেয়। এখানে কিছুই না — এখনো না, পরেও না।', 'Typical media': 'সাধারণ মিডিয়া', 'Here': 'এখানে', 'Fee': 'ফি', '50–60% of month one': 'প্রথম মাসের ৫০–৬০%', 'Who applies': 'কারা আবেদন করে', 'Anyone': 'যে কেউ', 'Verified BUETians': 'যাচাইকৃত বুয়েটিয়ান', 'Your number': 'আপনার নম্বর', 'Shared early': 'শুরুতেই শেয়ার হয়', 'After both confirm': 'দুই পক্ষ নিশ্চিত করার পর', 'Offers you can’t take': 'যে টিউশন নিতে পারছেন না', 'Lost': 'হারিয়ে যায়', 'Relayed to a BUETian': 'অন্য বুয়েটিয়ানের কাছে যায়', 'First month, compared': 'প্রথম মাস, তুলনায়', 'BDT': 'টাকা', 'Tutoring two students a year, that\'s': 'বছরে দুজন শিক্ষার্থী পড়ালে, তা হলো', 'that stays with you.': 'যা আপনার কাছেই থাকে।', 'Guardians': 'অভিভাবক', 'Verify once': 'একবার যাচাই করুন', 'Confirm you are a BUET student with your BUET email or student ID.': 'বুয়েট ইমেইল বা স্টুডেন্ট আইডি দিয়ে নিশ্চিত করুন আপনি বুয়েটের শিক্ষার্থী।', 'Find a match': 'মানানসই টিউশন খুঁজুন', 'Filter by class, medium, area and salary. Save the ones you like.': 'ক্লাস, মাধ্যম, এলাকা ও বেতন দিয়ে ফিল্টার করুন। পছন্দেরগুলো সেভ করুন।', 'Apply free': 'ফ্রিতে আবেদন করুন', 'Send a short note. Your department, batch and rating go with it.': 'ছোট একটি নোট পাঠান। আপনার ডিপার্টমেন্ট, ব্যাচ ও রেটিং সঙ্গে যায়।', 'Get confirmed': 'নিশ্চিত হোন', 'Chat after shortlisting. Contacts unlock once the guardian confirms.': 'শর্টলিস্ট হলে চ্যাট খোলে। অভিভাবক নিশ্চিত করলে যোগাযোগের তথ্য দেখা যায়।', 'If it is free, how does it keep running?': 'ফ্রি হলে এটি চলে কীভাবে?', 'The idea is a lean, volunteer-run platform. Hosting costs are small and could be covered by optional donations or alumni sponsorship — never by a cut of tutors’ salaries.': 'এটি স্বেচ্ছাসেবকদের চালানো ছোট একটি প্ল্যাটফর্ম। হোস্টিং খরচ কম, ঐচ্ছিক অনুদান বা অ্যালামনাই স্পনসরশিপে চলতে পারে — কখনো টিউটরের বেতন কেটে নয়।', 'Who can apply to tuitions?': 'কারা টিউশনে আবেদন করতে পারে?', 'Only current BUET students who pass verification (BUET email or student ID review). Guardians can post without verification, but every post is moderated.': 'শুধু যাচাইকৃত বর্তমান বুয়েট শিক্ষার্থীরা (বুয়েট ইমেইল বা স্টুডেন্ট আইডি যাচাই)। অভিভাবকেরা যাচাই ছাড়াই পোস্ট করতে পারেন, তবে প্রতিটি পোস্ট পর্যালোচনা করা হয়।', 'What does "Temporarily booked" mean?': '"সাময়িকভাবে বুকড" মানে কী?', 'A tutor is in a trial period. Guardians can keep the post visible so backups can apply in case it does not work out.': 'একজন টিউটর ট্রায়ালে আছেন। কাজ না হলে বিকল্প কেউ যেন আবেদন করতে পারেন, তাই অভিভাবক পোস্টটি খোলা রাখতে পারেন।', 'What is a relayed post?': 'শেয়ার করা পোস্ট কী?', 'If you hear of a tuition you can’t take, share it here. It reaches fellow BUETians instead of a paid media — the same thing you see in batch group chats, but organised.': 'যে টিউশন নিতে পারছেন না, এখানে শেয়ার করুন। টাকা নেওয়া মিডিয়ার বদলে তা অন্য বুয়েটিয়ানদের কাছে যায় — ব্যাচ গ্রুপের মতোই, তবে গোছানো।', 'Is my phone number public?': 'আমার ফোন নম্বর কি সবাই দেখতে পায়?', 'No. Phone numbers and exact addresses are revealed only after the guardian confirms a tutor.': 'না। অভিভাবক টিউটর নিশ্চিত করার পরই শুধু ফোন নম্বর ও সঠিক ঠিকানা দেখা যায়।', 'Have a tuition you can\'t take?': 'এমন টিউশন আছে যা নিতে পারছেন না?', 'Relay it to a fellow BUETian in under a minute.': 'এক মিনিটেই অন্য বুয়েটিয়ানকে দিয়ে দিন।', 'An independent, student-run idea. Not affiliated with or endorsed by the university administration.': 'শিক্ষার্থীদের চালানো একটি স্বাধীন উদ্যোগ। বিশ্ববিদ্যালয় প্রশাসনের সঙ্গে যুক্ত বা অনুমোদিত নয়।', 'Like a tuition poster, without designing one. Guardians see it in Explore and Search.': 'ডিজাইন ছাড়াই টিউশন পোস্টারের মতো। অভিভাবকেরা এটি এক্সপ্লোর ও সার্চে দেখেন।', 'Every ad is printed in the same poster style, so guardians compare tutors, not designs.': 'সব বিজ্ঞাপন একই পোস্টার স্টাইলে, যাতে অভিভাবকেরা ডিজাইন নয়, টিউটর তুলনা করেন।', 'Short and memorable — it’s the biggest text on your poster': 'ছোট আর মনে রাখার মতো — পোস্টারের সবচেয়ে বড় লেখা', 'One row per level. Choose subjects and whether it’s online, offline or both.': 'প্রতি লেভেলে এক সারি। বিষয় বেছে নিন, আর অনলাইন, অফলাইন নাকি দুটোই।', 'Add a level': 'লেভেল যোগ করুন', 'Online batch minimum': 'অনলাইন ব্যাচে ন্যূনতম', 'Who you prefer': 'যাদের পড়াতে চান', 'Where & availability': 'কোথায় ও কখন ফাঁকা', 'Areas for offline classes, and how many students you can still take.': 'অফলাইন ক্লাসের এলাকা, আর আরও কতজন শিক্ষার্থী নিতে পারবেন।', 'Slots open': 'খালি স্লট', 'A range helps guardians decide quickly.': 'একটি সীমা দিলে অভিভাবকেরা দ্রুত সিদ্ধান্ত নিতে পারেন।', 'From': 'থেকে', 'To': 'পর্যন্ত', 'Results': 'ফলাফল', 'Optional. Admission merit positions and your SSC/HSC record.': 'ঐচ্ছিক। ভর্তি পরীক্ষার মেধাক্রম আর আপনার এসএসসি/এইচএসসি ফল।', 'Add a result': 'ফল যোগ করুন', 'School': 'স্কুল', 'College': 'কলেজ', 'Scholarship or award': 'বৃত্তি বা পুরস্কার', '(optional)': '(ঐচ্ছিক)', 'Experience & approach': 'অভিজ্ঞতা ও পদ্ধতি', 'One point per line.': 'প্রতি লাইনে একটি পয়েন্ট।', 'Experience': 'অভিজ্ঞতা', 'No minimum': 'ন্যূনতম নেই', 'Level': 'লেভেল', 'Remove level': 'লেভেল সরান', 'Fewer': 'কমান', 'Exam': 'পরীক্ষা', 'Position': 'মেধাক্রম', 'Remove result': 'ফল সরান', 'Logged, waiting for confirmation. Tap to undo': 'লগ হয়েছে, নিশ্চিতের অপেক্ষায়। বাতিল করতে ট্যাপ করুন', 'Mark today’s class held': 'আজকের ক্লাস হয়েছে বলে চিহ্নিত করুন', 'Confirm a class': 'একটি ক্লাস নিশ্চিত করুন', 'Online & offline': 'অনলাইন ও অফলাইন', 'Filters': 'ফিল্টার', 'Swipe through tuitions': 'টিউশন সোয়াইপ করে দেখুন', 'Swipe through tutors': 'টিউটর সোয়াইপ করে দেখুন', 'Skip': 'বাদ দিন', 'Open Explore': 'এক্সপ্লোর খুলুন', 'Demo': 'ডেমো', 'Have feedback or ideas, or want to build this together?': 'মতামত বা আইডিয়া আছে, নাকি একসাথে বানাতে চান?', 'Tutors for you': 'আপনার জন্য টিউটর',
    'Request': 'অনুরোধ', 'Previous': 'আগের', 'Next': 'পরের', 'Tuition feed': 'টিউশন ফিড', 'Tutor feed': 'টিউটর ফিড', 'Interested': 'আগ্রহী', 'Requested': 'অনুরোধ পাঠানো হয়েছে', 'Hired': 'নিয়োগ হয়েছে',
    'Filters': 'ফিল্টার', 'Sort by': 'সাজান', 'Sort': 'সাজান', 'Newest': 'নতুন আগে', 'Highest salary': 'বেশি বেতন আগে', 'Fewest applicants': 'কম আবেদন আগে', 'Class': 'ক্লাস', 'Medium': 'মাধ্যম',
    'All areas': 'সব এলাকা', 'Tutor preference': 'টিউটর পছন্দ', 'Any': 'যেকোনো', 'Minimum salary': 'ন্যূনতম বেতন', 'Open posts only': 'শুধু খোলা পোস্ট', 'Saved only': 'শুধু সেভ করা',
    'Clear': 'মুছুন', 'Alert me': 'অ্যালার্ট দিন', 'Alerts': 'অ্যালার্ট', 'Female tutor': 'মেয়ে টিউটর', 'Male tutor': 'ছেলে টিউটর', 'Best rated': 'সেরা রেটিং', 'Most experienced': 'সবচেয়ে অভিজ্ঞ',
    'Lowest rate': 'কম রেট আগে', 'Subject': 'বিষয়', 'Subjects': 'বিষয়সমূহ', 'Classes': 'ক্লাস', 'Online': 'অনলাইন', 'Offline': 'অফলাইন', 'Both': 'দুটোই', 'Online & offline': 'অনলাইন ও অফলাইন',
    'Budget': 'বাজেট', 'Available now': 'এখন ফাঁকা', 'Find the right tutor': 'সঠিক টিউটর খুঁজুন', 'Find a tuition': 'টিউশন খুঁজুন', 'Find a tutor': 'টিউটর খুঁজুন',
    'Type a subject, area or name — or tap a shortcut.': 'বিষয়, এলাকা বা নাম লিখুন — অথবা একটি শর্টকাটে ট্যাপ করুন।', 'Type a subject, class or area — or tap a shortcut.': 'বিষয়, ক্লাস বা এলাকা লিখুন — অথবা একটি শর্টকাটে ট্যাপ করুন।',
    'Online classes': 'অনলাইন ক্লাস', 'Or swipe through everything in Explore': 'অথবা এক্সপ্লোরে সব দেখুন', 'Negotiable': 'আলোচনাসাপেক্ষ', 'Shortlisted': 'শর্টলিস্টেড', 'Applied': 'আবেদন করা হয়েছে',
    'Confirmed': 'নিশ্চিত', 'Declined': 'প্রত্যাখ্যাত', 'Withdrawn': 'প্রত্যাহার করা', 'Close filters': 'ফিল্টার বন্ধ করুন', 'Search subject, class or area': 'বিষয়, ক্লাস বা এলাকা খুঁজুন', 'Subject, area or name': 'বিষয়, এলাকা বা নাম',
    'Remove from saved': 'সেভ থেকে সরান', 'Save post': 'পোস্ট সেভ করুন', 'Save tutor': 'টিউটর সেভ করুন', 'No tuitions match these filters': 'এই ফিল্টারে কোনো টিউশন নেই', 'No tutors match': 'কোনো টিউটর মেলেনি',
    'Primary (Class 1–5)': 'প্রাথমিক (ক্লাস ১–৫)', 'Class 6–8': 'ক্লাস ৬–৮', 'SSC (Class 9–10)': 'এসএসসি (ক্লাস ৯–১০)', 'HSC (Class 11–12)': 'এইচএসসি (ক্লাস ১১–১২)', 'Admission prep': 'ভর্তি প্রস্তুতি',
    'Bangla medium': 'বাংলা মাধ্যম', 'English version': 'ইংলিশ ভার্সন', 'English medium': 'ইংলিশ মিডিয়াম',
    'Physics': 'পদার্থবিজ্ঞান', 'Chemistry': 'রসায়ন', 'Higher Math': 'উচ্চতর গণিত', 'General Math': 'সাধারণ গণিত', 'Mathematics': 'গণিত', 'Biology': 'জীববিজ্ঞান', 'English': 'ইংরেজি', 'Bangla': 'বাংলা',
    'Accounting': 'হিসাববিজ্ঞান', 'Science (all)': 'বিজ্ঞান (সব)', 'Further Math': 'ফারদার ম্যাথ',
    'Active': 'চলমান', 'Fees saved': 'বাঁচানো ফি', 'Activity': 'কার্যক্রম', 'About': 'পরিচিতি', 'Due': 'বাকি', 'Paid': 'পরিশোধিত', 'classes': 'ক্লাস',
    'Log today’s class': 'আজকের ক্লাস লগ করুন', 'Mark class held': 'ক্লাস হয়েছে', 'Undo today': 'আজকেরটা বাতিল', 'Today confirmed': 'আজকের ক্লাস নিশ্চিত', 'Confirm today above': 'উপরে আজকেরটা নিশ্চিত করুন',
    'Log': 'লগ', 'Confirm': 'নিশ্চিত করুন', 'No': 'না', 'Open to tuitions': 'টিউশন নিচ্ছি', 'Not taking tuitions': 'টিউশন নিচ্ছি না', 'Guardians see you as available': 'অভিভাবকেরা আপনাকে ফাঁকা দেখছেন',
    'Shown as fully booked': 'পুরোপুরি বুকড দেখানো হচ্ছে', 'Show me to guardians': 'অভিভাবকদের আমাকে দেখান', 'views': 'বার দেখা হয়েছে', 'interested': 'জন আগ্রহী', 'questions': 'প্রশ্ন',
    'Edit my ad': 'বিজ্ঞাপন এডিট করুন', 'View': 'দেখুন', 'Reputation': 'সুনাম', 'Earnings': 'আয়', 'Past tuitions': 'আগের টিউশন', 'Shared with BUETians': 'বুয়েটিয়ানদের সাথে শেয়ার করা',
    'Waiting': 'অপেক্ষমাণ', 'Needs you': 'আপনার উত্তর দরকার', 'Disputed': 'আপত্তি আছে', 'Less': 'কম', 'More': 'বেশি', 'Paid to platform': 'প্ল্যাটফর্মকে দেওয়া',
    'Edit profile': 'প্রোফাইল এডিট করুন', 'Verified': 'যাচাইকৃত', 'Verified BUETian': 'যাচাইকৃত বুয়েটিয়ান', 'Rename this tuition': 'টিউশনের নাম বদলান', 'Cancel': 'বাতিল', 'Tuition name': 'টিউশনের নাম',
    'Classes held': 'হওয়া ক্লাস', 'Payments': 'পেমেন্ট', 'To tutors': 'টিউটরদের', 'Posts': 'পোস্ট', 'Rate tutor': 'টিউটরকে রেটিং দিন',
    'Find tuitions': 'টিউশন খুঁজুন', 'In progress': 'চলমান', 'Requests': 'অনুরোধ', 'Past': 'আগের', 'Accept': 'গ্রহণ করুন', 'Decline': 'প্রত্যাখ্যান', 'Saved posts': 'সেভ করা পোস্ট',
    'Select a conversation': 'একটি কথোপকথন বেছে নিন', 'No conversations yet.': 'এখনো কোনো কথোপকথন নেই।', 'Send': 'পাঠান', 'Type a message': 'মেসেজ লিখুন',
    'What would you like to post?': 'আপনি কী পোস্ট করতে চান?', 'Both are free and reach only the right people.': 'দুটোই ফ্রি, আর পৌঁছায় শুধু সঠিক মানুষের কাছে।',
    'Advertise yourself': 'নিজের বিজ্ঞাপন দিন', 'Make a tutor poster guardians can find.': 'এমন টিউটর পোস্টার বানান যা অভিভাবকেরা খুঁজে পাবেন।', 'Relay a tuition': 'টিউশন শেয়ার করুন',
    'Share an offer you can’t take with fellow BUETians.': 'যে টিউশন নিতে পারছেন না, তা অন্য বুয়েটিয়ানদের দিন।',
    'Why BUETian Tuition exists, and how it stays free.': 'বুয়েটিয়ান টিউশন কেন আছে, আর কীভাবে ফ্রি থাকে।', 'verified tutors': 'যাচাইকৃত টিউটর', 'open tuitions': 'খোলা টিউশন', 'media fee': 'মিডিয়া ফি',
    'Why this exists': 'কেন এটি', 'Questions': 'প্রশ্নোত্তর', 'Monthly salary': 'মাসিক বেতন', 'Typical media fee': 'সাধারণ মিডিয়া ফি', 'You keep': 'আপনি রাখবেন', 'Fee here': 'এখানে ফি', 'Adjust salary': 'বেতন বদলান',
    'Overview': 'সারসংক্ষেপ', 'Record': 'রেকর্ড', 'Reviews': 'রিভিউ', 'Q&A': 'প্রশ্নোত্তর', 'All tutors': 'সব টিউটর', 'Teaching plan': 'পড়ানোর পরিকল্পনা', 'Payment': 'পেমেন্ট',
    'Where & when': 'কোথায় ও কখন', 'How students benefit': 'শিক্ষার্থীরা যা পাবে', 'Free to request. No media fee, ever.': 'অনুরোধ ফ্রি। কখনো মিডিয়া ফি নেই।',
    'Sat': 'শনি', 'Sun': 'রবি', 'Mon': 'সোম', 'Tue': 'মঙ্গল', 'Wed': 'বুধ', 'Thu': 'বৃহঃ', 'Fri': 'শুক্র',
    'Your tutor ad': 'আপনার টিউটর বিজ্ঞাপন', 'Headline': 'শিরোনাম', 'What you teach': 'যা পড়ান', 'Live preview': 'লাইভ প্রিভিউ', 'Preview': 'প্রিভিউ', 'Update': 'আপডেট', 'Update ad': 'বিজ্ঞাপন আপডেট করুন',
    'Institution': 'প্রতিষ্ঠান', 'Location': 'ঠিকানা', 'Salary': 'বেতন', 'Start': 'শুরু', 'Media fee': 'মিডিয়া ফি', 'Copy link': 'লিংক কপি', 'Report': 'রিপোর্ট', 'ASAP': 'যত দ্রুত সম্ভব',
    'Close': 'বন্ধ করুন', 'Removed today’s class.': 'আজকের ক্লাস সরানো হয়েছে।', 'Marked as not held. Both sides can see it.': 'ক্লাস হয়নি বলে চিহ্নিত। দুই পক্ষই দেখতে পাচ্ছেন।', 'Renamed. Only you see this name.': 'নাম বদলানো হয়েছে। শুধু আপনি এই নাম দেখবেন।', 'Back to the original name.': 'আসল নামে ফেরানো হয়েছে।', 'Link copied.': 'লিংক কপি হয়েছে।', 'just now': 'এইমাত্র', 'yesterday': 'গতকাল', 'Negotiable by number of subjects.': 'বিষয়ের সংখ্যা অনুযায়ী আলোচনাসাপেক্ষ।', 'Replies within 2 hours': '২ ঘণ্টার মধ্যে উত্তর দেন',
    "You're all caught up.": 'সব দেখা হয়েছে।', 'Your alerts': 'আপনার অ্যালার্ট',
  };
  const BN_MONTH = { Jan: 'জানুয়ারি', Feb: 'ফেব্রুয়ারি', Mar: 'মার্চ', Apr: 'এপ্রিল', May: 'মে', Jun: 'জুন', Jul: 'জুলাই', Aug: 'আগস্ট', Sep: 'সেপ্টেম্বর', Oct: 'অক্টোবর', Nov: 'নভেম্বর', Dec: 'ডিসেম্বর' };
  const BN_RULES = [
    [/^(\d+)m ago$/, '$1 মিনিট আগে'], [/^(\d+)h ago$/, '$1 ঘণ্টা আগে'], [/^(\d+)d ago$/, '$1 দিন আগে'],
    [/^(\d+) days\/week$/, 'সপ্তাহে $1 দিন'], [/^(\d+) days$/, '$1 দিন'], [/^(\d+) tuitions$/, '$1টি টিউশন'],
    [/^Show (\d+) results?$/, '$1টি ফলাফল দেখুন'], [/^Show (\d+) tutors?$/, '$1 জন টিউটর দেখুন'], [/^(\d+) slots? open$/, '$1টি স্লট খালি'],
    [/^(\d+) to confirm$/, '$1টি নিশ্চিত করা বাকি'], [/^Relayed by (.+)$/, '$1 শেয়ার করেছেন'], [/^Request (.+)$/, '$1-কে অনুরোধ করুন'],
    [/^Received in (\w{3})$/, (m, mo) => `${BN_MONTH[mo] || mo}-এ পাওয়া`], [/^Paid in (\w{3})$/, (m, mo) => `${BN_MONTH[mo] || mo}-এ দেওয়া`],
    [/^Confirmed (.+)\.$/, '$1 নিশ্চিত করা হয়েছে।'], [/^Logged\. (.+) can see it now\.$/, 'লগ হয়েছে। $1 এখন দেখতে পাচ্ছেন।'],
    [/^Viewing as (.+)\.$/, (m, r) => `${BN[r] || r} হিসেবে দেখছেন।`], [/^(.+) confirmed (.+)\.$/, '$1 $2 নিশ্চিত করেছেন।'],
    [/^(\d+) reviews?$/, '$1টি রিভিউ'], [/^(\d+) students?$/, '$1 জন শিক্ষার্থী'], [/^e\.g\. (.+)$/, 'যেমন: $1'],
    [/^(.*)\/mo$/, '$1/মাস'], [/^(.*)\/month$/, '$1/মাস'], [/^Posted as (.+)$/, 'আসল নাম: $1'],
  ];
  function trText(t) {
    if (BN[t]) return BN[t];
    for (const [re, to] of BN_RULES) if (re.test(t)) return t.replace(re, to);
    if (t.includes(' · ')) { const parts = t.split(' · '); const out = parts.map((x) => (x.includes(' · ') ? x : trText(x)) || x); if (out.some((x, i) => x !== parts[i])) return out.join(' · '); }
    return null;
  }
  const SKIP_TR = '[data-no-tr], .poster, .g-note blockquote, script, style, textarea, .bubble, .review blockquote, .about-bio, .guide-body, .tp-bio, .reel-headline, .tc-headline';
  function translate(root) {
    if (LANG !== 'bn' || !root) return;
    const scope = root.nodeType === 1 ? root : root.parentElement; if (!scope || scope.closest(SKIP_TR)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP_TR) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; let n; if (root.nodeType === 3) nodes.push(root); while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach((node) => { const t = node.data.trim(); if (!t) return; const tr = trText(t); if (tr) node.data = node.data.replace(t, tr); });
    if (root.nodeType === 1) [root, ...root.querySelectorAll('[placeholder], [aria-label], [title]')].forEach((el) => {
      if (el.closest(SKIP_TR)) return;
      ['placeholder', 'aria-label', 'title'].forEach((a) => { const v = el.getAttribute(a); const tr = v && trText(v.trim()); if (tr) el.setAttribute(a, tr); });
    });
  }
  // In Bangla mode, run bnMissing() in the browser console to list interface text still in English.
  // People's own words (names, titles, notes, chat) are skipped; anything else it lists belongs in BN.
  window.bnMissing = () => {
    const skip = SKIP_TR + ', .post-title, .reel-title, .eng-tile h4, .tc-name, .p-id h1, .menu-head b, .alt-line, .hero-doodles, .thread-item, .chat-head, .avatar';
    const out = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.data.trim(); const pe = n.parentElement; if (t && /[A-Za-z]{3,}/.test(t) && pe && !pe.closest(skip) && pe.offsetParent) out.add(t); }
    return [...out];
  };
  if (LANG === 'bn') {
    document.documentElement.lang = 'bn';
    document.body.classList.add('lang-bn');
    translate(document.body);
    new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((node) => translate(node)))).observe(document.body, { childList: true, subtree: true });
  }
  { const lb = $('#lang-toggle'); if (lb) {
    lb.querySelector('.lt-short').textContent = LANG === 'bn' ? 'EN' : 'বাং';
    lb.querySelector('.lt-long').textContent = LANG === 'bn' ? 'English' : 'বাংলা';
    lb.setAttribute('aria-label', LANG === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'); lb.setAttribute('title', LANG === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন');
    lb.setAttribute('lang', LANG === 'bn' ? 'en' : 'bn');
  } }
  if (pref('theme') === 'dark') setDark(true);

  // ======================================================
  // FIRST-VISIT SPOTLIGHT — dims Home and lights the Explore tab
  // ======================================================
  let spotTimer = 0;
  function maybeSpotlight() {
    clearTimeout(spotTimer);
    if (pref('spot-seen')) return;
    spotTimer = setTimeout(showSpotlight, 700);
  }
  function showSpotlight() {
    const onHome = !location.hash.replace(/^#\/?/, '');
    const pick = () => (isPhone() ? $('.tabbar a[data-tab="explore"]') : $('.main-nav a[data-nav="explore"]'));
    let target = pick();
    const g = state.role === 'guardian';
    if (!onHome || !target || $('#spot') || $('#welcome') || !$('#modal-root').hidden) return;
    try { localStorage.setItem('spot-seen', '1'); } catch { /* ignore */ }
    const el = document.createElement('div');
    el.id = 'spot'; el.className = 'spot';
    document.body.classList.add('spot-open');
    const behind = [app, $('.site-header'), $('.tabbar')].filter(Boolean);
    behind.forEach((n) => n.setAttribute('aria-hidden', 'true'));
    el.innerHTML = `<button class="spot-ring" data-spot="go" aria-label="Open Explore"></button>
      <div class="spot-card" role="dialog" aria-modal="true" aria-labelledby="spot-title" tabindex="-1">
        <b id="spot-title">${g ? 'Swipe through tutors' : 'Swipe through tuitions'}</b>
        <div class="spot-btns"><button class="btn btn-quiet btn-sm" data-spot="skip">Skip</button><button class="btn btn-primary btn-sm" data-spot="go">Explore</button></div>
      </div>`;
    document.body.appendChild(el); icons();
    const ring = $('.spot-ring', el), card = $('.spot-card', el);
    const place = () => {
      target = pick() || target; // phone tab bar or laptop sidebar, whichever is showing now
      const r = target.getBoundingClientRect(); const pad = 10;
      Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
      const cw = card.offsetWidth, ch = card.offsetHeight;
      if (r.right < innerWidth * 0.35) { // sidebar on a laptop: note to the right
        const top = Math.max(12, Math.min(r.top + r.height / 2 - ch / 2, innerHeight - ch - 12));
        Object.assign(card.style, { left: `${r.right + pad + 36}px`, top: `${top}px` });
        return;
      }
      const below = r.bottom + pad + 28 + ch < innerHeight - 70;
      const left = Math.max(12, Math.min(r.left + r.width / 2 - cw / 2, innerWidth - cw - 12));
      Object.assign(card.style, { left: `${left}px`, top: `${below ? r.bottom + pad + 28 : r.top - pad - 20 - ch}px` });
    };
    place();
    const onKey = (e) => {
      if (e.key === 'Escape') { close(false); return; }
      if (e.key !== 'Tab') return;
      // keep keyboard focus inside the spotlight: the lit tab, Skip, Explore
      const f = [...el.querySelectorAll('button')]; const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    };
    function close(go) {
      el.classList.add('out'); document.body.classList.remove('spot-open');
      behind.forEach((n) => n.removeAttribute('aria-hidden'));
      removeEventListener('resize', place); removeEventListener('scroll', place); document.removeEventListener('keydown', onKey, true);
      setTimeout(() => el.remove(), 220);
      if (go) location.hash = go === 'guide' ? '#/guide' : '#/explore';
    }
    addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
    document.addEventListener('keydown', onKey, true);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-spot]'); close(b && b.dataset.spot !== 'skip' ? b.dataset.spot : false); });
    card.focus({ preventScroll: true });
  }

  // ---------- boot ----------
  let picked = false;
  try { picked = !!sessionStorage.getItem('role-picked'); } catch { /* ignore */ }
  lastRoute = location.hash.split('?')[0];
  render();
  if (!picked) showWelcome(); else maybeSpotlight();
})();
