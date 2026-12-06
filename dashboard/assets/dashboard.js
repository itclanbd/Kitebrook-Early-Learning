/* Kitebrook Early Learning: Automated Parent Retention System (clickable prototype).
   No backend: every action changes demo state in this browser (localStorage) and shows a toast.
   Nothing is ever really sent. */
(function () {
  'use strict';

  var D = window.DEMO, B = D.business;
  var KEY = 'kitebrook-retention';
  var S = load();
  var T0 = Date.now();
  var CLOCK = [9, 25]; // demo clock for "minutes past usual arrival"
  var UI = {
    center: localStorage.getItem(KEY + '-center') || 'all',
    listQ: '', listStatus: 'active', commFilter: 'all', commQ: '', composer: null,
    progQ: '', smsRule: 'absence', smsSample: 'F21', smsLogF: 'all',
    emailTpl: 'reenroll', emailView: 'desktop', emailSample: 'F21',
    calMonth: null, calSel: null, evSel: 'e1',
    absTab: 'open', segRules: null, segMode: 'all', segActive: 'sg2',
    revOpen: null, lapSel: {}, tour: -1
  };

  /* ================= State ================= */
  function load() {
    try {
      var j = JSON.parse(localStorage.getItem(KEY));
      if (j && j.v === D.version && j.today === D.today) return j.s;
    } catch (e) { /* fall through to fresh demo data */ }
    return D.seed();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: D.version, today: D.today, s: S })); } catch (e) { /* storage full or blocked: demo still works */ } }
  function reset() { localStorage.removeItem(KEY); S = D.seed(); UI.composer = null; UI.segRules = null; UI.lapSel = {}; save(); toast('Demo data reset'); route(); }

  /* ================= Helpers ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function pd(s) { var a = String(s).split(/[-T:]/).map(Number); return new Date(a[0], a[1] - 1, a[2], a[3] || 0, a[4] || 0); }
  function today0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function isoOf(d, time) { var s = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); return time ? s + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : s; }
  function nowIso() { return isoOf(new Date(), true); }
  function plusDays(n) { var d = today0(); d.setDate(d.getDate() + n); return d; }
  function dd(s) { return Math.round((pd(String(s).slice(0, 10)) - today0()) / 864e5); }
  function fmtD(s) { var d = pd(s); return MON[d.getMonth()] + ' ' + d.getDate(); }
  function fmtT(s) { if (String(s).length < 11) return ''; var d = pd(s), h = d.getHours(); return (h % 12 || 12) + ':' + pad(d.getMinutes()) + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function rel(s) {
    var n = dd(s);
    if (n === 0) return String(s).length > 10 ? fmtT(s) : 'Today';
    if (n === -1) return 'Yesterday';
    if (n < 0 && n > -7) return (-n) + ' days ago';
    if (n === 1) return 'Tomorrow';
    if (n > 1 && n < 7) return DOW[pd(s).getDay()];
    return fmtD(s);
  }
  function whenStr(s) { var n = dd(s); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? DOW[pd(s).getDay()] + ', ' + fmtD(s) : fmtD(s); }
  function relLow(s) { var r = rel(s); return /^[A-Z][a-z]{2} \d/.test(r) ? r : r.toLowerCase(); }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function moneyK(n) { return n >= 10000 ? '$' + (Math.round(n / 100) / 10).toLocaleString('en-US') + 'K' : money(n); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : (b || a + 's')); }
  function room(id) { return B.rooms.filter(function (r) { return r.id === id; })[0]; }
  function roomName(id) { return room(id) ? room(id).name : id; }
  function center(id) { return B.centers.filter(function (c) { return c.id === id; })[0]; }
  function fam(id) { return S.families.filter(function (f) { return f.id === id; })[0]; }
  function kid(cid) { var out = null; S.families.forEach(function (f) { f.children.forEach(function (c) { if (c.id === cid) out = { c: c, f: f, room: D.roomOf(c.dob) }; }); }); return out; }
  function names(f) { return f.partner ? f.parent + ' & ' + f.partner + ' ' + f.last : f.parent + ' ' + f.last; }
  function inCenter(f) { return UI.center === 'all' || (f && f.center === UI.center); }
  function actives() { return S.families.filter(function (f) { return f.status === 'active' && inCenter(f); }); }
  function kidsAll() { var o = []; actives().forEach(function (f) { f.children.forEach(function (c) { o.push({ c: c, f: f, room: D.roomOf(c.dob) }); }); }); return o; }
  function teacher(k) { return room(k.room).teacher[k.f.center]; }
  function ageStr(dob) {
    var m = Math.floor((today0() - pd(dob)) / (864e5 * 30.44));
    if (m < 12) return m + ' mo';
    var y = Math.floor(m / 12), r = m % 12;
    return y + (y === 1 ? ' yr' : ' yrs') + (r ? ' ' + r + ' mo' : '');
  }
  function monthsSince(s) { return Math.floor((today0() - pd(s)) / (864e5 * 30.44)); }
  function nextBday(dob) {
    var b = pd(dob), t = today0();
    var n = new Date(t.getFullYear(), b.getMonth(), b.getDate());
    if (n < t) n.setFullYear(t.getFullYear() + 1);
    return { date: n, days: Math.round((n - t) / 864e5), turning: n.getFullYear() - b.getFullYear() };
  }
  function tuition(f) {
    if (f.status === 'lapsed') return f.lastTuition;
    var t = 0;
    f.children.forEach(function (c, i) { t += room(D.roomOf(c.dob)).tuition * (i > 0 ? 0.9 : 1); });
    return Math.round(t);
  }
  function fallRoom(c) {
    var sep = new Date(B.schoolYear, 8, 1);
    var m = (sep - pd(c.dob)) / (864e5 * 30.44);
    if (m >= 60) return D.roomOf(c.dob) === 'school' ? 'After-school' : 'Kindergarten';
    return roomName(m < 12 ? 'infant' : m < 24 ? 'toddler' : m < 36 ? 'twos' : m < 48 ? 'preschool' : 'prek');
  }
  function lastContact(fid) { for (var i = 0; i < S.comms.length; i++) if (S.comms[i].fid === fid) return S.comms[i]; return null; }
  var AVC = [['#DCEBE4', '#1D5C4B'], ['#FBEBCB', '#7A4D00'], ['#DCE8F3', '#24567F'], ['#F5E0DA', '#8A3B2C'], ['#E8E3F6', '#4B3A9A'], ['#E6EDD8', '#4F6B1F']];
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function av(text, key, cls) { var c = AVC[hash(key) % AVC.length]; return '<span class="av' + (cls ? ' ' + cls : '') + '" style="--av:' + c[0] + ';--avc:' + c[1] + '" aria-hidden="true">' + esc(text) + '</span>'; }
  function favF(f, cls) { return av(f.parent[0] + (f.partner ? f.partner[0] : f.last[0]), f.id, cls); }
  function favK(k, cls) { return av(k.c.name[0] + k.f.last[0], k.c.id, cls); }
  function deadline() { return plusDays(B.reenrollDeadlineOffset); }
  function deadlineStr() { var d = deadline(); return MONTHS[d.getMonth()] + ' ' + d.getDate(); }
  function streakOf(cid) { return S.streaks.filter(function (s) { return s.cid === cid; })[0]; }

  function fill(text, f, extra) {
    f = f || fam('F21');
    var k = f.children[0], rm = D.roomOf(k.dob), ctr = center(f.center);
    var map = {
      parent_first: f.parent, child_first: k.name, teacher: room(rm).teacher[f.center], room: roomName(rm),
      center: ctr.name, center_phone: ctr.phone, month: MONTHS[(today0().getMonth() + 1) % 12], deadline: deadlineStr(),
      event: 'the Winter sing-along', event_date: fmtD(isoOf(plusDays(15))), year: B.schoolYear, next_room: fallRoom(k),
      director: 'Dana Whitfield, Director'
    };
    if (extra) Object.keys(extra).forEach(function (x) { map[x] = extra[x]; });
    return String(text).replace(/\{(\w+)\}/g, function (m, key) { return map[key] != null ? map[key] : m; });
  }

  /* SMS segment maths (GSM-7 vs Unicode) */
  var GSM = /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-.\/0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\\[~\]|€]*$/;
  function smsInfo(t) {
    var gsm = GSM.test(t), len = Array.from(t).length;
    var segs = gsm ? (len <= 160 ? 1 : Math.ceil(len / 153)) : (len <= 70 ? 1 : Math.ceil(len / 67));
    return { len: len, segs: segs, gsm: gsm, max: gsm ? (segs === 1 ? 160 : segs * 153) : (segs === 1 ? 70 : segs * 67) };
  }

  /* ================= Actions that change state ================= */
  function addComm(fid, ch, dir, subject, body, by, status) {
    S.comms.unshift({ id: 'm' + Date.now() + Math.floor(Math.random() * 999), fid: fid, at: nowIso(), ch: ch, dir: dir, subject: subject, body: body, by: by || 'Dana Whitfield', status: status || '' });
  }
  function addLog(text, r) { S.log.unshift({ at: nowIso(), text: text, route: r || '' }); S.log = S.log.slice(0, 40); }

  var toastT;
  function toast(msg, undo) {
    var box = $('#toasts');
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon('check') + '<span>' + msg + '</span>' + (undo ? '<button type="button">Undo</button>' : '');
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    if (undo) el.querySelector('button').onclick = function () { undo(); el.remove(); };
    setTimeout(function () { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 320); }, undo ? 5200 : 3200);
  }

  function openModal(title, html, onMount) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    var m = $('#modal'); m.hidden = false;
    var first = m.querySelector('textarea, input, select, button.btn--p');
    if (first) setTimeout(function () { first.focus(); }, 30);
    if (onMount) onMount($('#modalBody'));
  }
  function closeModal() { $('#modal').hidden = true; }

  /* ================= Charts (inline SVG/HTML, no libraries) ================= */
  function sparkline(vals) {
    var w = 120, h = 30, min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), r = (max - min) || 1;
    var pts = vals.map(function (v, i) { return [i * (w / (vals.length - 1)), h - 3 - ((v - min) / r) * (h - 8)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var last = pts[pts.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#A9B1AC" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4" fill="var(--s1)" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
  }
  // Tall segmented bar: parts [{label, value, color, dark}]
  function segbar(parts, unit) {
    var tot = parts.reduce(function (a, p) { return a + p.value; }, 0) || 1;
    var bar = parts.filter(function (p) { return p.value > 0; }).map(function (p) {
      var pct = p.value / tot * 100;
      return '<div style="flex:' + p.value + ';background:' + p.color + '" class="' + (p.dark ? 'dk' : '') + '" data-tip="' + esc(p.label + ': ' + p.value + ' ' + (unit || '') + ' (' + Math.round(pct) + '%)') + '" tabindex="0">' + (pct >= 11 ? p.value : '') + '</div>';
    }).join('');
    var leg = parts.map(function (p) { return '<span><i style="background:' + p.color + '"></i>' + esc(p.label) + '</span>'; }).join('');
    var tbl = '<table class="sr"><caption>' + esc(unit || '') + '</caption>' + parts.map(function (p) { return '<tr><th>' + esc(p.label) + '</th><td>' + p.value + '</td></tr>'; }).join('') + '</table>';
    return '<div class="segbar" role="img" aria-label="' + esc(parts.map(function (p) { return p.label + ' ' + p.value; }).join(', ')) + '">' + bar + '</div><div class="legend">' + leg + '</div>' + tbl;
  }
  // Horizontal bars, one series: rows [{name, value, label, tip, color, on}]
  function hbars(rows, max) {
    max = max || Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    return '<div class="hbars">' + rows.map(function (r) {
      return '<div class="hbar' + (r.on ? ' is-on' : '') + '" data-tip="' + esc(r.tip || (r.name + ': ' + r.value)) + '" tabindex="0"><span class="hbar__name">' + esc(r.name) + '</span><span class="hbar__track"><span class="hbar__bar" style="width:' + Math.max(1, r.value / max * 82) + '%;' + (r.color ? 'background:' + r.color : '') + '"></span><span class="hbar__val">' + (r.label || r.value) + '</span></span></div>';
    }).join('') + '</div>';
  }

  /* ================= Navigation ================= */
  var FEATURES = [
    { n: 1, r: 'communication-history', label: 'Parent Communication History', icon: 'chat' },
    { n: 2, r: 'child-progress', label: 'Child Progress Tracking', icon: 'sprout' },
    { n: 3, r: 'sms-reminders', label: 'Automated SMS Reminders', icon: 'sms' },
    { n: 4, r: 'email-reminders', label: 'Email Reminders', icon: 'mail' },
    { n: 5, r: 'birthdays-events', label: 'Birthday & Event Notifications', icon: 'cake' },
    { n: 6, r: 're-enrollment', label: 'Re-enrollment Reminder', icon: 'renew' },
    { n: 7, r: 'absence-follow-up', label: 'Absence Follow-up', icon: 'absent' },
    { n: 8, r: 'segmentation', label: 'Parent Segmentation', icon: 'filter' },
    { n: 9, r: 'review-requests', label: 'Review Request', icon: 'star' },
    { n: 10, r: 'reactivation', label: 'Parent Reactivation', icon: 'return' }
  ];
  function openAbsences() { return S.absences.filter(function (a) { var k = kid(a.cid); return a.state === 'open' && k && inCenter(k.f); }); }
  function buildNav(cur) {
    var base = cur.split('/').slice(0, 2).join('/');
    var badge = { 'absence-follow-up': openAbsences().length };
    var h = '<a class="nav__item" href="#/" title="Overview"' + (cur === '' ? ' aria-current="page"' : '') + '>' + icon('home') + '<span class="nav__n"></span><span class="nav__label">Overview</span></a>';
    h += '<div class="nav__group">Automated Parent Retention System</div>';
    FEATURES.forEach(function (f) {
      var r = 'retention/' + f.r;
      h += '<a class="nav__item" href="#/' + r + '" title="' + f.n + '. ' + esc(f.label) + '"' + (base === r ? ' aria-current="page"' : '') + '>' + icon(f.icon) + '<span class="nav__n">' + pad(f.n) + '</span><span class="nav__label">' + esc(f.label) + '</span>' + (badge[f.r] ? '<span class="nav__badge">' + badge[f.r] + '</span>' : '') + '</a>';
    });
    h += '<div class="nav__group">Admin</div><a class="nav__item" href="#/settings" title="Settings"' + (cur === 'settings' ? ' aria-current="page"' : '') + '>' + icon('gear') + '<span class="nav__n"></span><span class="nav__label">Settings</span></a>';
    $('#nav').innerHTML = h;
  }

  function ph(n, title, dim, lede, value, actions) {
    return '<header class="ph"><div class="ph__txt">' + (n ? '<span class="eyebrow">Feature ' + pad(n) + ' · Parent retention</span>' : '') +
      '<h1>' + title + (dim ? ' <span class="dim">' + dim + '</span>' : '') + '</h1><p class="lede">' + lede + '</p>' +
      (value ? '<p class="value">' + value + ' <span class="demo-tag">demo figures</span></p>' : '') + '</div>' +
      (actions ? '<div class="ph__actions">' + actions + '</div>' : '') + '</header>';
  }
  function centerNote() { return UI.center === 'all' ? '' : ' at ' + center(UI.center).name; }

  /* ================= 0. Overview ================= */
  function risk(f) {
    var s = 0, why = [];
    if (f.flags.indexOf('complaint') >= 0) { s += 35; why.push(['Open complaint', 'bad']); }
    var st = f.children.map(function (c) { return streakOf(c.id); }).filter(Boolean)[0];
    if (st) { var n = st.days.reduce(function (a, b) { return a + b; }, 0); if (n >= 3) { s += 20; why.push(['Absent ' + n + ' of 14 days', 'warn']); } }
    if (f.flags.indexOf('latePay') >= 0) { s += 15; why.push(['Late payments', 'warn']); }
    if (f.nps != null && f.nps <= 6) { s += 15; why.push(['NPS ' + f.nps, 'warn']); }
    if (f.reStage === 'not-asked') { s += 10; why.push(['Not re-enrolled', '']); }
    if (f.reStage === 'reminded' && f.reReminders >= 2) { s += 10; why.push(['2 reminders, no reply', '']); }
    if (!f.emailOk) { s += 5; why.push(['Email bouncing', 'info']); }
    var lc = lastContact(f.id); if (!lc || dd(lc.at) < -21) { s += 5; why.push(['Quiet for 3+ weeks', '']); }
    return { score: Math.min(s, 99), why: why };
  }
  function queueItems() {
    var q = [];
    var oa = openAbsences();
    if (oa.length) q.push({ key: 'abs-' + oa.map(function (a) { return a.id; }).join(''), ic: 'absent', tone: 'bad', t: plural(oa.length, 'child', 'children') + ' not signed in yet', s: oa.slice(0, 3).map(function (a) { var k = kid(a.cid); return esc(k.c.name + ' ' + k.f.last); }).join(', ') + (oa.length > 3 ? ' and ' + (oa.length - 3) + ' more' : '') + '. The automation has texted the first families', r: 'retention/absence-follow-up', btn: 'Follow up' });
    var calls = actives().filter(function (f) { return f.reStage === 'reminded' && f.reReminders >= 2; });
    if (calls.length) q.push({ key: 're-' + calls.map(function (f) { return f.id; }).join(''), ic: 'renew', tone: 'warn', t: 'Call ' + plural(calls.length, 'family', 'families') + ' about fall ' + B.schoolYear, s: '2 re-enrollment reminders, no answer: ' + calls.map(function (f) { return 'the ' + esc(f.last) + 's'; }).join(', '), r: 'retention/re-enrollment', btn: 'Open board' });
    kidsAll().forEach(function (k) {
      var b = nextBday(k.c.dob);
      if (b.days <= 3) q.push({ key: 'bd-' + k.c.id, ic: 'cake', tone: 'mari', t: k.c.name + ' ' + k.f.last + ' turns ' + b.turning + (b.days === 0 ? ' today' : ' ' + rel(isoOf(b.date))), s: S.birthdayAuto[k.c.id] === false ? 'Birthday text is off for this child' : (b.days === 0 ? 'Birthday text sent at 7:30 AM from ' + teacher(k) : 'Birthday text scheduled, 7:30 AM'), r: 'retention/birthdays-events', btn: 'View' });
    });
    actives().forEach(function (f) {
      if (f.flags.indexOf('complaint') >= 0) q.push({ key: 'cmp-' + f.id, ic: 'phone', tone: 'bad', t: 'Call ' + f.parent + ' ' + f.last + ' back about the late fee', s: 'Promised a callback by Friday. Kayden has missed 3 of the last 6 days.', r: 'retention/communication-history/' + f.id, btn: 'Open history' });
      if (!f.emailOk) q.push({ key: 'em-' + f.id, ic: 'mail', tone: 'info', t: 'Fix ' + f.parent + ' ' + f.last + '\'s email address', s: esc(f.email) + ' is bouncing', r: 'retention/communication-history/' + f.id, btn: 'Fix' });
    });
    S.families.forEach(function (f) { if (f.status === 'lapsed' && f.winback === 'replied' && inCenter(f)) q.push({ key: 'wb-' + f.id, ic: 'return', tone: 'pine', t: f.partner ? f.partner + ' ' + f.last + ' replied to the win-back' : f.parent + ' ' + f.last + ' replied to the win-back', s: 'Wants to come back. Book a visit while it\'s warm', r: 'retention/reactivation', btn: 'Book visit' }); });
    var noReply = S.reviews.filter(function (r) { return !r.reply && (UI.center === 'all' || r.center === UI.center); }).length;
    if (noReply) q.push({ key: 'rv', ic: 'star', tone: 'mari', t: plural(noReply, 'review') + ' waiting for a reply', s: 'AI drafts are ready to edit', r: 'retention/review-requests', btn: 'Reply' });
    S.done = S.done || {};
    return q.filter(function (i) { return !S.done[i.key]; });
  }
  function vOverview() {
    var fams = actives();
    var staying = fams.filter(function (f) { return f.reStage !== 'declined'; });
    var conf = fams.filter(function (f) { return f.reStage === 'confirmed'; }).length;
    var week = S.comms.filter(function (c) { return c.dir === 'out' && (c.ch === 'sms' || c.ch === 'email') && dd(c.at) >= -6 && inCenter(fam(c.fid)); }).length;
    var auto = S.comms.filter(function (c) { return c.by === 'Automation' && c.dir === 'out' && dd(c.at) >= -1 && inCenter(fam(c.fid)); }).length + S.smsLog.filter(function (l) { return dd(l.at) >= -1 && inCenter(fam(l.fid)); }).length;
    var revs = S.reviews.filter(function (r) { return UI.center === 'all' || r.center === UI.center; });
    var avg = revs.reduce(function (a, r) { return a + r.stars; }, 0) / (revs.length || 1);
    var back = S.families.filter(function (f) { return f.status === 'lapsed' && f.winback === 'back' && inCenter(f); });
    var wonN = S.counters.reactivated + back.length;
    var wonRev = S.counters.reactivatedRevenue + back.reduce(function (a, f) { return a + f.lastTuition * 12; }, 0);
    var hr = new Date().getHours();
    var greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var t = today0();
    var q = queueItems();

    var h = ph(0, greet + ', Dana.', DOW[t.getDay()] + ', ' + MONTHS[t.getMonth()] + ' ' + t.getDate(),
      'Here\'s who needs you today' + centerNote() + '. Since yesterday the automations sent <b>' + plural(auto, 'text and email', 'texts and emails') + '</b> on their own, so this list is only what needs a person.', '',
      '<button class="btn btn--p" data-act="tour">' + icon('play') + 'Take the tour</button>');

    h += '<div class="kpis" id="kpis">' +
      '<a class="kpi" href="#/retention/segmentation"><span class="kpi__label">Families retained, 12 mo</span><span class="kpi__value">' + S.retention12[11] + '%</span><span class="kpi__delta"><b>+5.3 pts</b> vs. a year ago</span>' + sparkline(S.retention12) + '</a>' +
      '<a class="kpi" href="#/retention/re-enrollment"><span class="kpi__label">Re-enrolled for fall ' + B.schoolYear + '</span><span class="kpi__value">' + conf + '<small>of ' + staying.length + '</small></span><span class="kpi__delta">' + Math.round(conf / (staying.length || 1) * 100) + '% · deadline ' + deadlineStr() + '</span><div class="meter"><i style="width:' + (conf / (staying.length || 1) * 100) + '%"></i></div></a>' +
      '<a class="kpi" href="#/retention/sms-reminders"><span class="kpi__label">Reminders sent this week</span><span class="kpi__value">' + week + '</span><span class="kpi__delta">SMS and email, all automatic</span>' + sparkline(S.touch12) + '</a>' +
      '<a class="kpi" href="#/retention/absence-follow-up"><span class="kpi__label">Absences to follow up</span><span class="kpi__value">' + openAbsences().length + '</span><span class="kpi__delta">' + S.streaks.length + ' children with absence streaks</span></a>' +
      '<a class="kpi" href="#/retention/review-requests"><span class="kpi__label">Review rating</span><span class="kpi__value">' + avg.toFixed(1) + '<small>★ · ' + revs.length + ' new</small></span><span class="kpi__delta">' + S.families.filter(function (f) { return f.reviewStage === 'asked' && inCenter(f); }).length + ' requests waiting</span></a>' +
      '<a class="kpi" href="#/retention/reactivation"><span class="kpi__label">Families won back</span><span class="kpi__value">' + wonN + '</span><span class="kpi__delta">≈ <b>' + moneyK(wonRev) + '</b>/yr in tuition</span></a>' +
      '</div>';

    // Today queue
    var qh = q.length ? '<ul class="list">' + q.map(function (i) {
      return '<li><span class="qicon qicon--' + i.tone + '">' + icon(i.ic) + '</span><div class="grow"><div class="t">' + esc(i.t) + '</div><div class="s">' + i.s + '</div></div><a class="btn btn--sm" href="#/' + i.r + '">' + i.btn + '</a><button class="btn btn--sm btn--ghost" data-act="qDone" data-k="' + i.key + '" aria-label="Mark done">' + icon('check') + '</button></li>';
    }).join('') + '</ul>' : '<div class="empty">' + icon('check') + '<b>All clear</b>Nothing needs a person right now.</div>';

    // Re-enrollment card
    var st = { 'not-asked': 0, reminded: 0, confirmed: 0, declined: 0 };
    fams.forEach(function (f) { st[f.reStage]++; });
    var risky = fams.map(function (f) { return { f: f, r: risk(f) }; }).sort(function (a, b) { return b.r.score - a.r.score; }).slice(0, 5);

    h += '<div class="grid g-main"><div class="stack">' +
      '<section class="card" id="queue"><div class="card__head"><div><h2>Today\'s queue</h2><p>' + plural(q.length, 'thing') + ' only a person can do</p></div></div>' + qh + '</section>' +
      '<section class="card"><div class="card__head"><div><h2>Fall ' + B.schoolYear + ' re-enrollment</h2><p>' + Math.round(st.confirmed / ((fams.length - st.declined) || 1) * 100) + '% of staying families confirmed · deadline ' + deadlineStr() + '</p></div><a class="btn btn--sm" href="#/retention/re-enrollment">Open board ' + icon('arrow') + '</a></div><div class="card__body">' +
      segbar([{ label: 'Confirmed', value: st.confirmed, color: 'var(--s1)' }, { label: 'Reminded', value: st.reminded, color: 'var(--s3)' }, { label: 'Not asked yet', value: st['not-asked'], color: 'var(--s2)', dark: true }, { label: 'Declined', value: st.declined, color: 'var(--s4)' }], 'families') +
      '</div></section></div>' +
      '<div class="stack"><section class="card" id="atrisk"><div class="card__head"><div><h2>Families at risk</h2><p>Scored from complaints, absences, payments and silence</p></div></div><ul class="list">' +
      risky.map(function (x) {
        var cls = x.r.score >= 50 ? 'hi' : x.r.score >= 25 ? 'md' : 'lo';
        return '<li><span class="score score--' + cls + '" data-tip="Risk score ' + x.r.score + ' / 99">' + x.r.score + '</span><div class="grow"><a class="t" style="color:inherit;text-decoration:none" href="#/retention/communication-history/' + x.f.id + '">' + esc(names(x.f)) + '</a><div class="row mt-s">' + x.r.why.slice(0, 3).map(function (w) { return '<span class="tag' + (w[1] ? ' tag--' + w[1] : '') + '">' + esc(w[0]) + '</span>'; }).join('') + '</div></div></li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><div class="card__head"><h2>What happened</h2></div><ul class="list feed">' +
      S.log.slice(0, 7).map(function (l) { return '<li><span class="when">' + rel(l.at) + '</span><a class="grow" href="#/' + l.route + '">' + l.text + '</a></li>'; }).join('') + '</ul></section></div></div>';
    return h;
  }

  /* ================= 1. Parent Communication History ================= */
  var CH = { sms: ['sms', 'Text'], email: ['mail', 'Email'], call: ['phone', 'Call'], note: ['note', 'Note'], visit: ['walk', 'In person'], billing: ['card', 'Billing'] };
  var TEMPLATES = {
    blank: { name: 'Blank', text: '' },
    checkin: { name: 'Quick check-in', text: 'Hi {parent_first}, just checking in from Kitebrook. How are things going for {child_first} in {room}? Anything we can do better?' },
    reenroll: { name: 'Re-enrollment nudge', text: 'Hi {parent_first}, {child_first}\'s fall spot is saved until {deadline}. The form takes 2 minutes: kitebrook.example.com/re' },
    thanks: { name: 'Thank you', text: 'Hi {parent_first}, thank you for {child_first}\'s family photo for the room wall. The kids love it!' },
    callback: { name: 'Callback request', text: 'Hi {parent_first}, it\'s Dana from Kitebrook. Do you have 10 minutes today or tomorrow for a quick call? I\'d like to sort this out properly.' }
  };
  function commFamilies() {
    var q = UI.listQ.trim().toLowerCase();
    return S.families.filter(function (f) {
      if (!inCenter(f)) return false;
      if (UI.listStatus !== 'all' && f.status !== UI.listStatus) return false;
      if (!q) return true;
      return (names(f) + ' ' + f.children.map(function (c) { return c.name; }).join(' ') + ' ' + f.phone + ' ' + f.email).toLowerCase().indexOf(q) >= 0;
    }).map(function (f) { return { f: f, lc: lastContact(f.id) }; }).sort(function (a, b) { return (b.lc ? b.lc.at : '') > (a.lc ? a.lc.at : '') ? 1 : -1; });
  }
  function commListHtml(sel) {
    var rows = commFamilies();
    if (!rows.length) return '<div class="empty">' + icon('search') + '<b>No families match</b>Try a child\'s name or a phone number.</div>';
    return rows.map(function (x) {
      var f = x.f;
      var dots = (!f.smsOptIn ? '<span class="flagdot" style="background:var(--s2)" title="Texts off"></span>' : '') + (!f.emailOk ? '<span class="flagdot" style="background:var(--s4)" title="Email bouncing"></span>' : '');
      return '<a class="prow" href="#/retention/communication-history/' + f.id + '"' + (f.id === sel ? ' aria-current="true"' : '') + '>' + favF(f) + '<span class="grow"><b>' + esc(names(f)) + dots + '</b><small>' + f.children.map(function (c) { return esc(c.name) + (f.status === 'active' ? ' · ' + roomName(D.roomOf(c.dob)) : ''); }).join(', ') + (f.status === 'lapsed' ? ' · left ' + fmtD(f.left) : '') + '</small></span>' + (x.lc ? '<span class="when">' + rel(x.lc.at) + '</span>' : '') + '</a>';
    }).join('');
  }
  function timelineHtml(f) {
    var q = UI.commQ.trim().toLowerCase();
    var items = S.comms.filter(function (c) {
      if (c.fid !== f.id) return false;
      if (UI.commFilter !== 'all' && c.ch !== UI.commFilter) return false;
      return !q || (c.subject + ' ' + c.body + ' ' + c.by).toLowerCase().indexOf(q) >= 0;
    });
    if (!items.length) return '<div class="empty">' + icon('chat') + '<b>Nothing here yet</b>' + (q ? 'No messages mention "' + esc(q) + '".' : 'Messages, calls and notes will appear here.') + '</div>';
    var mark = function (s) { s = esc(s); if (!q) return s; return s.replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); };
    var out = '', curM = '';
    items.forEach(function (c) {
      var d = pd(c.at), m = MONTHS[d.getMonth()] + ' ' + d.getFullYear();
      if (m !== curM) { out += '<li class="tl__month">' + m + '</li>'; curM = m; }
      var stTone = { Opened: 'good', Delivered: '', Replied: 'info', Bounced: 'bad', 'Opted out': 'warn', Paid: 'good', Talked: 'good', 'Left voicemail': 'warn', 'No answer': 'warn', Sent: '' }[c.status];
      out += '<li class="tl__e"><span class="tl__ic tl__ic--' + c.ch + (c.dir === 'in' ? ' tl__ic--in' : '') + '" title="' + (c.dir === 'in' ? 'From the family' : 'From Kitebrook') + '">' + icon(CH[c.ch][0]) + '</span><div><div class="tl__top"><b>' + mark(c.subject) + '</b><time datetime="' + c.at + '">' + fmtD(c.at) + (fmtT(c.at) ? ', ' + fmtT(c.at) : '') + '</time></div>' +
        (c.body ? '<p class="tl__body">' + mark(c.body) + '</p>' : '') + '<div class="tl__meta"><span>' + CH[c.ch][1] + ' · ' + (c.dir === 'in' ? 'from family' : 'by ' + esc(c.by)) + '</span>' + (c.status ? '<span class="pill' + (stTone ? ' pill--' + stTone : '') + '">' + c.status + '</span>' : '') + '</div></div></li>';
    });
    return '<ol class="tl">' + out + '</ol>';
  }
  function composerHtml(f) {
    if (!UI.composer) return '';
    if (UI.composer === 'msg') {
      var ch = UI.compCh || (f.smsOptIn ? 'sms' : 'email');
      return '<div class="composer" id="composer"><div class="row row--between"><h3>New message to ' + esc(f.parent) + '</h3><div class="seg" role="group" aria-label="Channel"><button data-act="compCh" data-v="sms" aria-pressed="' + (ch === 'sms') + '"' + (f.smsOptIn ? '' : ' disabled title="' + esc(f.parent) + ' opted out of texts"') + '>Text</button><button data-act="compCh" data-v="email" aria-pressed="' + (ch === 'email') + '"' + (f.emailOk ? '' : ' disabled title="Email is bouncing"') + '>Email</button></div></div>' +
        '<label class="f">Start from<select class="inp" data-ch="compTpl">' + Object.keys(TEMPLATES).map(function (k) { return '<option value="' + k + '">' + TEMPLATES[k].name + '</option>'; }).join('') + '</select></label>' +
        '<textarea class="inp" id="compText" data-in="compText" aria-label="Message" placeholder="Write a message…"></textarea>' +
        '<div class="row row--between"><span class="counter" id="compCount"></span><div class="row"><button class="btn btn--ghost" data-act="compClose">Cancel</button><button class="btn btn--p" data-act="compSend">' + icon('arrow') + 'Send ' + (ch === 'sms' ? 'text' : 'email') + '</button></div></div></div>';
    }
    if (UI.composer === 'call') {
      return '<div class="composer" id="composer"><h3>Log a call with ' + esc(f.parent) + '</h3><div class="grid g2"><label class="f">Direction<select class="inp" id="callDir"><option value="out">We called them</option><option value="in">They called us</option></select></label><label class="f">Outcome<select class="inp" id="callOut"><option>Talked</option><option>Left voicemail</option><option>No answer</option></select></label></div><label class="f">What was said<textarea class="inp" id="callNote" placeholder="e.g. Happy with the new room. Asked about summer camp dates."></textarea></label><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="compClose">Cancel</button><button class="btn btn--p" data-act="callSave">Save call</button></div></div>';
    }
    return '<div class="composer" id="composer"><h3>Add a private note</h3><textarea class="inp" id="noteText" placeholder="Only staff can see notes."></textarea><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="compClose">Cancel</button><button class="btn btn--p" data-act="noteSave">Save note</button></div></div>';
  }
  function vComm(param) {
    var list = commFamilies();
    var f = fam(param) || (list[0] && list[0].f) || actives()[0];
    if (!f) return ph(1, 'Parent Communication History', '', 'No families at this center yet.');
    UI.curFam = f.id;
    var all = S.comms.filter(function (c) { return c.fid === f.id; });
    var cnt = { all: all.length }; Object.keys(CH).forEach(function (k) { cnt[k] = all.filter(function (c) { return c.ch === k; }).length; });
    var touch = S.comms.filter(function (c) { return dd(c.at) >= -90 && inCenter(fam(c.fid)); }).length;
    var lastIn = all.filter(function (c) { return c.dir === 'in'; })[0];
    var h = ph(1, 'Parent Communication History', 'every touchpoint, one timeline', 'Texts, emails, calls, drop-off chats and billing for each family, in one place, searchable, so whoever picks up the phone knows the whole story.',
      '<b>' + touch.toLocaleString() + ' touchpoints</b> logged in the last 90 days' + centerNote() + ' · finding a family\'s history takes seconds, not three inboxes');
    h += '<div class="split"><section class="card"><div class="plist__tools"><input class="inp" type="search" placeholder="Filter families…" data-in="listQ" value="' + esc(UI.listQ) + '" aria-label="Filter families"><div class="seg" role="group" aria-label="Status">' +
      [['active', 'Enrolled'], ['lapsed', 'Left'], ['all', 'All']].map(function (s) { return '<button data-act="listStatus" data-v="' + s[0] + '" aria-pressed="' + (UI.listStatus === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div></div><div class="plist" id="plist">' + commListHtml(f.id) + '</div></section>';

    h += '<section class="card" id="profile"><div class="prof__head">' + favF(f, 'av--lg') + '<div class="grow" style="flex:1;min-width:220px"><h2>' + esc(names(f)) + '</h2><p class="muted small">' + center(f.center).full + ' · ' + (f.status === 'active' ? 'enrolled since ' + MON[pd(f.since).getMonth()] + ' ' + pd(f.since).getFullYear() : 'left ' + fmtD(f.left) + ': ' + esc(f.leftReason)) + '</p><div class="row mt-s">' +
      f.children.map(function (c) { var k = { c: c, f: f }; return '<a class="kid" href="#/retention/child-progress/' + c.id + '" style="text-decoration:none;color:inherit">' + favK(k) + esc(c.name) + ' · ' + ageStr(c.dob) + (f.status === 'active' ? ' · ' + roomName(D.roomOf(c.dob)) : '') + '</a>'; }).join('') +
      f.flags.map(function (x) { var m = { kBound: ['Kindergarten-bound', 'info'], latePay: ['Late payer', 'warn'], complaint: ['Open complaint', 'bad'], siblingSoon: ['Sibling coming', 'info'], bounced: ['Email bouncing', 'bad'], smsOptOut: ['Texts off', 'warn'] }[x]; return m ? '<span class="tag tag--' + m[1] + '">' + m[0] + '</span>' : ''; }).join('') +
      '</div></div><div class="row"><button class="btn btn--p" data-act="compOpen" data-v="msg">' + icon('chat') + 'Send message</button><button class="btn" data-act="compOpen" data-v="call">' + icon('phone') + 'Log a call</button><button class="btn" data-act="compOpen" data-v="note">' + icon('note') + 'Note</button></div></div>' +
      '<dl class="prof__meta"><div><dt>Phone</dt><dd>' + esc(f.phone) + '<br><span class="small ' + (f.smsOptIn ? 'muted' : '') + '" style="' + (f.smsOptIn ? '' : 'color:var(--warn)') + '">' + (f.smsOptIn ? 'Texts on' : 'Texts off (replied STOP)') + '</span></dd></div>' +
      '<div><dt>Email</dt><dd class="em">' + esc(f.email) + '<br><span class="small" style="color:' + (f.emailOk ? 'var(--ink-3)' : 'var(--bad)') + '">' + (f.emailOk ? 'Delivering' : 'Bouncing') + '</span></dd></div>' +
      '<div><dt>Prefers</dt><dd>' + esc(f.prefers) + ' · ' + esc(f.language) + '</dd></div>' +
      '<div><dt>Tuition</dt><dd class="num">' + money(tuition(f)) + '/mo' + (f.status === 'active' ? '<br><span class="small muted">Last reply ' + (lastIn ? rel(lastIn.at) : 'n/a') + '</span>' : '') + '</dd></div></dl>';
    if (!f.smsOptIn) h += '<div class="banner banner--warn" style="margin:14px 18px 0">' + icon('alert') + '<span>' + esc(f.parent) + ' opted out of texts. Automations switch to email for this family, and nobody can text them by mistake.</span></div>';
    if (!f.emailOk) h += '<div class="banner banner--bad" style="margin:14px 18px 0">' + icon('alert') + '<span>Emails to ' + esc(f.email) + ' are bouncing, so this family is missing re-enrollment and progress notes. <button class="link" data-act="fixEmail" data-id="' + f.id + '">Update the address</button></span></div>';
    if (f.complaint) h += '<div class="banner banner--bad" style="margin:14px 18px 0">' + icon('alert') + '<span><b>Open complaint:</b> ' + esc(f.complaint) + '</span></div>';
    if (f.sibling) h += '<div class="banner banner--info" style="margin:14px 18px 0">' + icon('spark') + '<span>' + esc(f.sibling) + '</span></div>';
    h += composerHtml(f);
    h += '<div class="card__head" style="border-top:1px solid var(--line);margin-top:14px"><div class="chips" role="group" aria-label="Channel filter">' +
      [['all', 'All'], ['sms', 'Texts'], ['email', 'Emails'], ['call', 'Calls'], ['note', 'Notes'], ['visit', 'In person'], ['billing', 'Billing']].map(function (c) { return cnt[c[0]] || c[0] === 'all' ? '<button class="chip" data-act="commFilter" data-v="' + c[0] + '" aria-pressed="' + (UI.commFilter === c[0]) + '">' + c[1] + ' <span class="tab-n">' + cnt[c[0]] + '</span></button>' : ''; }).join('') +
      '</div><input class="inp inp--sm" style="max-width:220px" type="search" placeholder="Search this timeline…" data-in="commQ" value="' + esc(UI.commQ) + '" aria-label="Search this family\'s timeline"></div><div id="timeline">' + timelineHtml(f) + '</div></section></div>';
    return h;
  }
  function updateCompCount() {
    var t = $('#compText'); if (!t) return;
    var ch = UI.compCh || (fam(UI.curFam).smsOptIn ? 'sms' : 'email');
    var el = $('#compCount');
    if (ch === 'sms') { var i = smsInfo(t.value); el.innerHTML = '<b>' + i.len + '</b> / ' + i.max + ' · ' + plural(i.segs, 'segment') + (i.gsm ? '' : ' · Unicode'); el.classList.toggle('over', i.segs > 2); }
    else el.innerHTML = '<b>' + t.value.trim().split(/\s+/).filter(Boolean).length + '</b> words';
  }

  /* ================= 2. Child Progress Tracking ================= */
  var STN = { secure: 'Secure', developing: 'Developing', emerging: 'Emerging' };
  function vProgress(param) {
    var ks = kidsAll();
    var k = (param && kid(param)) || ks[0];
    if (!k || !S.progress[k.c.id]) k = ks[0];
    if (!k) return ph(2, 'Child Progress Tracking', '', 'No children at this center.');
    var P = S.progress[k.c.id];
    var M = D.milestones[k.room];
    var flat = [].concat.apply([], P.status);
    var c = { secure: 0, developing: 0, emerging: 0 }; flat.forEach(function (s) { c[s]++; });
    var shared = ks.filter(function (x) { var p = S.progress[x.c.id]; return p && p.lastShared && dd(p.lastShared) >= -30; }).length;
    var q = UI.progQ.trim().toLowerCase();
    var h = ph(2, 'Child Progress Tracking', 'milestones parents can see', 'Teachers mark skills as they see them; once a month every family gets a warm, specific note. Parents who can see progress are the ones who stay.',
      '<b>' + shared + ' of ' + ks.length + ' families</b> got a progress note in the last 30 days · last year, families with monthly notes re-enrolled at <b>94%</b> vs. 78% without');
    var byRoom = {};
    ks.forEach(function (x) { if (q && (x.c.name + ' ' + x.f.last).toLowerCase().indexOf(q) < 0) return; (byRoom[x.room] = byRoom[x.room] || []).push(x); });
    h += '<div class="split"><section class="card"><div class="plist__tools"><input class="inp" type="search" placeholder="Find a child…" data-in="progQ" value="' + esc(UI.progQ) + '" aria-label="Find a child"></div><div class="plist" id="kidlist">' +
      B.rooms.map(function (r) {
        if (!byRoom[r.id]) return '';
        return '<div class="room-h">' + r.name + ' · ' + r.ages + '</div>' + byRoom[r.id].map(function (x) {
          var p = S.progress[x.c.id]; var fl = [].concat.apply([], p.status); var sec = fl.filter(function (s) { return s === 'secure'; }).length;
          return '<a class="prow" href="#/retention/child-progress/' + x.c.id + '"' + (x.c.id === k.c.id ? ' aria-current="true"' : '') + '>' + favK(x, 'av--sm') + '<span class="grow"><b>' + esc(x.c.name + ' ' + x.f.last) + '</b><small>' + ageStr(x.c.dob) + ' · ' + center(x.f.center).name + '</small></span><span class="when" title="Secure skills">' + sec + '/15</span></a>';
        }).join('');
      }).join('') + '</div></section>';

    h += '<div class="stack"><section class="card"><div class="prof__head">' + favK(k, 'av--lg') + '<div style="flex:1;min-width:220px"><h2>' + esc(k.c.name + ' ' + k.f.last) + '</h2><p class="muted small">' + ageStr(k.c.dob) + ' · ' + roomName(k.room) + ' with ' + teacher(k) + ' · ' + center(k.f.center).name + ' · <a href="#/retention/communication-history/' + k.f.id + '">' + esc(names(k.f)) + '</a></p>' +
      '<p class="small mt-s">Next parent conference: <b>' + fmtD(P.conference) + '</b> · last note to parents: <b>' + (P.lastShared ? rel(P.lastShared) : 'never') + '</b></p></div>' +
      '<div class="row"><button class="btn btn--p" data-act="shareProg" data-id="' + k.c.id + '">' + icon('mail') + 'Share with parents</button></div></div>' +
      '<div class="card__body"><div class="row row--between small" style="margin-bottom:8px"><span><b>' + c.secure + ' of 15</b> skills secure</span><span class="muted">Tap a status to update it</span></div>' +
      segbar([{ label: 'Secure', value: c.secure, color: 'var(--s1)' }, { label: 'Developing', value: c.developing, color: 'var(--s3)' }, { label: 'Emerging', value: c.emerging, color: 'var(--s2)', dark: true }], 'skills') + '</div></section>';

    h += '<div class="grid g3" id="domains">' + D.domains.map(function (dn, di) {
      var s = P.status[di]; var sec = s.filter(function (x) { return x === 'secure'; }).length;
      return '<div class="dom"><div class="dom__head"><h3>' + dn + '</h3><span class="small muted num">' + sec + '/3</span></div><div class="dom__bar">' + s.map(function (x) { return '<i class="' + x + '"></i>'; }).join('') + '</div>' +
        M[di].map(function (m, mi) { return '<div class="ms"><span>' + esc(m) + '</span><button class="st ' + s[mi] + '" data-act="cycleMs" data-c="' + k.c.id + '" data-d="' + di + '" data-i="' + mi + '" aria-label="' + esc(m) + ': ' + STN[s[mi]] + '. Change status">' + STN[s[mi]] + '</button></div>'; }).join('') + '</div>';
    }).join('') + '</div>';

    h += '<section class="card"><div class="card__head"><div><h2>Observations</h2><p>Short, specific moments teachers noticed</p></div></div><div class="card__body"><div class="row" style="align-items:flex-end"><label class="f" style="width:220px">Area<select class="inp" id="obsDom">' + D.domains.map(function (d) { return '<option>' + d + '</option>'; }).join('') + '</select></label><label class="f" style="flex:1;min-width:220px">What did you see?<input class="inp" id="obsText" placeholder="e.g. ' + esc(k.c.name) + ' counted 8 blocks and said “eight!”"></label><button class="btn btn--p" data-act="addObs" data-id="' + k.c.id + '">Add</button></div></div><ul class="list">' +
      P.obs.map(function (o) { return '<li><span class="qicon">' + icon('sprout') + '</span><div class="grow"><div class="t" style="font-weight:500">' + esc(o.text) + '</div><div class="s">' + esc(o.domain) + ' · ' + esc(o.by) + ' · ' + rel(o.at) + '</div></div></li>'; }).join('') + '</ul></section></div></div>';
    return h;
  }
  function progressNote(k) {
    var P = S.progress[k.c.id], M = D.milestones[k.room];
    var sec = [], emg = [];
    P.status.forEach(function (row, di) { row.forEach(function (s, mi) { if (s === 'secure') sec.push(M[di][mi].toLowerCase()); if (s === 'emerging') emg.push(M[di][mi].toLowerCase()); }); });
    var n = sec.length;
    return 'Hi ' + k.f.parent + ',\n\nHere\'s ' + k.c.name + '\'s month in ' + roomName(k.room) + '. ' + k.c.name + ' is now secure in ' + n + ' of 15 skills we track' + (sec.length ? ', including ' + sec.slice(0, 2).join(' and ') : '') + '.\n\n' +
      (P.obs[0] ? 'A moment we loved: ' + P.obs[0].text + '\n\n' : '') + (emg.length ? 'What we\'re working on next: ' + emg[0] + '. You can help at home by making it a game.\n\n' : '') + 'See you at conferences on ' + fmtD(P.conference) + '.\n' + teacher(k);
  }

  /* ================= 3. Automated SMS Reminders ================= */
  var SAMPLE_REPLY = { tuition: 'PAY', absence: 'Dentist ran late, here by 10!', closure: 'See you there 🙌', reenroll: 'Done! Thanks for the reminder', birthday: 'Aww thank you!! She\'s been counting down', latepick: '5 min away, so sorry!' };
  function vSms() {
    var rules = S.smsRules;
    var rule = rules.filter(function (r) { return r.id === UI.smsRule; })[0] || rules[0];
    var logs = S.smsLog.filter(function (l) { return inCenter(fam(l.fid)); });
    var sent = rules.reduce(function (a, r) { return a + r.sent30; }, 0);
    var deliv = logs.filter(function (l) { return l.status === 'Delivered' || l.status === 'Replied'; }).length;
    var repl = logs.filter(function (l) { return l.status === 'Replied'; }).length;
    var h = ph(3, 'Automated SMS Reminders', 'that run themselves', 'Rules that read like sentences. Set them once; they text the right parent at the right moment, respect quiet hours and opt-outs, and log every send.',
      '<b>' + sent + ' texts</b> sent in 30 days · <b>' + Math.round(deliv / (logs.length || 1) * 100) + '%</b> delivered · ' + Math.round(repl / (logs.length || 1) * 100) + '% got a reply · about <b>9 staff hours</b> saved a month',
      '<button class="btn" data-act="newRule">' + icon('plus') + 'New rule</button>');
    h += '<section class="card" id="rules"><div class="card__head"><div><h2>Automations</h2><p>' + rules.filter(function (r) { return r.on; }).length + ' of ' + rules.length + ' running · quiet hours 8 PM–7 AM</p></div></div>' +
      rules.map(function (r) {
        return '<div class="rule' + (r.on ? '' : ' is-off') + (r.id === rule.id ? ' is-sel' : '') + '"><label class="switch"><input type="checkbox" data-ch="ruleOn" data-id="' + r.id + '"' + (r.on ? ' checked' : '') + ' aria-label="Rule on or off"><span></span></label>' +
          '<div><p class="rule__s"><span class="kw">When</span>' + r.when + ' <span class="kw">then</span>' + r.then + '</p><div class="rule__m"><span>' + icon('clock') + ' Next: ' + (r.on ? (r.next.indexOf('T') > 0 ? rel(r.next) + (dd(r.next) === 0 ? '' : ', ' + fmtT(r.next)) : r.next) : 'Paused') + '</span><span>' + r.sent30 + ' sent in 30 days</span></div></div>' +
          '<button class="btn btn--sm' + (r.id === rule.id ? ' btn--p' : '') + '" data-act="smsPick" data-id="' + r.id + '">' + (r.id === rule.id ? 'Editing' : 'Edit text') + '</button></div>';
      }).join('') + '</section>';

    var sample = fam(UI.smsSample) || actives()[0] || S.families[0];
    h += '<div class="grid g-main mt"><section class="card"><div class="card__head"><div><h2>Message for: ' + esc(rule.when.replace(/<[^>]+>/g, '')) + '</h2><p>Merge tags fill in for each family</p></div></div><div class="card__body stack" style="gap:10px">' +
      '<textarea class="inp" id="smsTpl" data-in="smsTpl" rows="5" aria-label="Text message template">' + esc(rule.template) + '</textarea>' +
      '<div class="merge" aria-label="Insert merge tag">' + ['parent_first', 'child_first', 'teacher', 'room', 'center', 'center_phone', 'deadline', 'month'].map(function (t) { return '<button data-act="merge" data-tag="{' + t + '}">{' + t + '}</button>'; }).join('') + '</div>' +
      '<div class="row row--between"><span class="counter" id="smsCount"></span><span id="smsWarn"></span></div>' +
      '<div class="banner banner--info">' + icon('clock') + '<span>Texts that would land in quiet hours (8 PM–7 AM) wait until 7 AM. Parents who reply STOP are switched to email automatically.</span></div>' +
      '<div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px;font-weight:500">Preview as<select class="inp inp--sm" style="width:auto" data-ch="smsSample">' + actives().map(function (f) { return '<option value="' + f.id + '"' + (f.id === sample.id ? ' selected' : '') + '>' + esc(names(f)) + '</option>'; }).join('') + '</select></label><span class="sp"></span><button class="btn" data-act="smsTest">Send test to me</button><button class="btn btn--p" data-act="smsSave" data-id="' + rule.id + '">Save message</button></div></div></section>' +
      '<section class="card"><div class="card__head"><h2>On ' + esc(sample.parent) + '\'s phone</h2></div><div class="card__body"><div class="phone"><div class="phone__from"><b>Kitebrook ' + center(sample.center).name + '</b>' + center(sample.center).phone + '</div><div class="phone__t">Today ' + (rule.id === 'birthday' ? '7:30 AM' : rule.id === 'closure' ? '6:00 PM' : '9:00 AM') + '</div><div class="bubble" id="smsBubble"></div><div class="bubble bubble--me">' + esc(SAMPLE_REPLY[rule.id] || 'Thanks!') + '</div></div></div></section></div>';

    var filt = UI.smsLogF;
    var rows = logs.filter(function (l) { return filt === 'all' || l.status === filt; });
    var cnt = function (s) { return logs.filter(function (l) { return l.status === s; }).length; };
    h += '<section class="card mt"><div class="card__head"><div><h2>Send log</h2><p>Last 30 days</p></div><div class="chips">' + [['all', 'All', logs.length], ['Delivered', 'Delivered', cnt('Delivered')], ['Replied', 'Replied', cnt('Replied')], ['Failed', 'Failed', cnt('Failed')], ['Opted out', 'Opted out', cnt('Opted out')]].map(function (c) { return '<button class="chip" data-act="smsLogF" data-v="' + c[0] + '" aria-pressed="' + (filt === c[0]) + '">' + c[1] + ' <span class="tab-n">' + c[2] + '</span></button>'; }).join('') + '</div></div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>When</th><th>Family</th><th>Automation</th><th>Status</th><th></th></tr></thead><tbody>' + rows.slice(0, 14).map(function (l) {
        var f = fam(l.fid); var tone = { Delivered: 'good', Replied: 'info', Failed: 'bad', 'Opted out': 'warn' }[l.status];
        return '<tr><td class="num" style="white-space:nowrap">' + rel(l.at) + (dd(l.at) !== 0 ? ', ' + fmtT(l.at) : '') + '</td><td><div class="who">' + favF(f, 'av--sm') + '<div><b>' + esc(names(f)) + '</b><small>' + esc(f.phone) + '</small></div></div></td><td>' + esc(l.name) + '</td><td><span class="pill pill--' + tone + '">' + l.status + '</span></td><td class="n">' + (l.status === 'Failed' ? '<button class="btn btn--sm" data-act="smsRetry" data-id="' + l.id + '">Retry</button>' : l.status === 'Opted out' ? '<span class="small muted">Sent by email</span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">' + icon('sms') + '<b>Nothing with that status</b>Good news, probably.</div>') + '</section>';
    return h;
  }
  function updateSms() {
    var t = $('#smsTpl'); if (!t) return;
    var f = fam(UI.smsSample) || actives()[0];
    var txt = fill(t.value, f);
    $('#smsBubble').textContent = txt;
    var i = smsInfo(txt);
    var el = $('#smsCount');
    el.innerHTML = '<b>' + i.len + '</b> / ' + i.max + ' characters · <b>' + plural(i.segs, 'segment') + '</b> · ' + (i.gsm ? 'GSM-7' : 'Unicode (emoji or special characters)');
    el.classList.toggle('over', i.segs > 2);
    $('#smsWarn').innerHTML = i.segs > 1 ? '<span class="pill pill--warn">Costs ' + i.segs + '× per family' + (i.gsm ? '' : ': remove the emoji to save') + '</span>' : '<span class="pill pill--good">Fits in one text</span>';
  }

  /* ================= 4. Email Reminders ================= */
  function vEmail() {
    var T = S.emailTemplates, t = T.filter(function (x) { return x.id === UI.emailTpl; })[0] || T[0];
    var sent = T.reduce(function (a, x) { return a + x.sent; }, 0);
    var open = Math.round(T.reduce(function (a, x) { return a + x.open * x.sent; }, 0) / sent);
    var h = ph(4, 'Email Reminders', 'parents actually open', 'Edit on the left, see exactly what parents get on the right, on a laptop or a phone. Each email has a trigger, so it goes out on its own.',
      '<b>' + sent.toLocaleString() + ' reminder emails</b> this school year · <b>' + open + '%</b> average open rate · re-enrollment email opened by <b>' + T.filter(function (x) { return x.id === 'reenroll'; })[0].open + '%</b> of families');
    h += '<div class="tpl" role="group" aria-label="Email templates">' + T.map(function (x) {
      return '<button data-act="emailPick" data-id="' + x.id + '" aria-pressed="' + (x.id === t.id) + '"><b>' + esc(x.name) + '</b><small>' + esc(x.trigger) + '</small><div class="minibars"><span>Opened ' + x.open + '%<i><em style="width:' + x.open + '%"></em></i></span><span>Clicked ' + x.click + '%<i><em style="width:' + x.click + '%"></em></i></span></div></button>';
    }).join('') + '</div>';
    h += '<div class="grid g2 mt"><section class="card"><div class="card__head"><div><h2>' + esc(t.name) + '</h2><p>Sends: ' + esc(t.trigger) + '</p></div><label class="row small" style="font-weight:600"><span class="switch"><input type="checkbox" data-ch="emailOn" data-id="' + t.id + '"' + (t.on ? ' checked' : '') + '><span></span></span>' + (t.on ? 'On' : 'Off') + '</label></div><div class="card__body stack" style="gap:12px">' +
      '<label class="f">Subject<input class="inp" data-in="emailF" data-k="subject" value="' + esc(t.subject) + '"></label>' +
      '<label class="f">Preview text<input class="inp" data-in="emailF" data-k="pre" value="' + esc(t.pre) + '"></label>' +
      '<label class="f">Message<textarea class="inp" rows="10" data-in="emailF" data-k="body">' + esc(t.body) + '</textarea></label>' +
      '<label class="f">Button label<input class="inp" data-in="emailF" data-k="cta" value="' + esc(t.cta) + '"></label>' +
      '<div class="merge">' + ['parent_first', 'child_first', 'teacher', 'room', 'next_room', 'deadline', 'year', 'director'].map(function (x) { return '<button data-act="emailMerge" data-tag="{' + x + '}">{' + x + '}</button>'; }).join('') + '</div>' +
      '</div><div class="card__foot"><span class="small muted">' + t.sent + ' sent · ' + t.open + '% opened · ' + t.click + '% clicked</span><span class="sp"></span><button class="btn" data-act="emailTest">Send test</button><button class="btn btn--p" data-act="emailSave">Save</button></div></section>' +
      '<section class="card"><div class="card__head"><h2>Preview</h2><div class="row"><select class="inp inp--sm" style="width:auto" data-ch="emailSample" aria-label="Preview as family">' + actives().map(function (f) { return '<option value="' + f.id + '"' + (f.id === UI.emailSample ? ' selected' : '') + '>' + esc(names(f)) + '</option>'; }).join('') + '</select><div class="seg" role="group" aria-label="Device"><button data-act="emailView" data-v="desktop" aria-pressed="' + (UI.emailView === 'desktop') + '">Desktop</button><button data-act="emailView" data-v="mobile" aria-pressed="' + (UI.emailView === 'mobile') + '">Phone</button></div></div></div><div class="card__body"><div class="mailprev' + (UI.emailView === 'mobile' ? ' is-mobile' : '') + '" id="mailprev"></div></div></section></div>';
    h += '<section class="card mt"><div class="card__head"><div><h2>Which emails get read</h2><p>Open rate by template, this school year</p></div></div><div class="card__body">' +
      hbars(T.map(function (x) { return { name: x.name, value: x.open, label: x.open + '% <small>of ' + x.sent + '</small>', tip: x.name + ': ' + x.open + '% opened, ' + x.click + '% clicked, ' + x.sent + ' sent', on: x.id === t.id }; }), 100) + '</div></section>';
    return h;
  }
  function updateMail() {
    var box = $('#mailprev'); if (!box) return;
    var t = S.emailTemplates.filter(function (x) { return x.id === UI.emailTpl; })[0] || S.emailTemplates[0];
    var f = fam(UI.emailSample) || actives()[0];
    box.innerHTML = '<div class="mail"><div class="mail__bar"><b>Kitebrook Early Learning</b> &lt;' + B.email + '&gt;<br>To: ' + esc(f.email) + '<br><b>' + esc(fill(t.subject, f)) + '</b> <span style="color:#999">' + esc(fill(t.pre, f)) + '</span></div>' +
      '<div class="mail__hd"><svg width="22" height="22"><use href="#kite"/></svg>Kitebrook ' + center(f.center).name + '</div><div class="mail__body">' + esc(fill(t.body, f)) + '</div><span class="mail__cta">' + esc(t.cta) + '</span>' +
      '<div class="mail__ft">Kitebrook Early Learning · ' + center(f.center).addr + ' · ' + center(f.center).phone + '<br>You get this because ' + esc(f.children[0].name) + ' is enrolled with us. Unsubscribe from reminders.</div></div>';
  }

  /* ================= 5. Birthday & Event Notifications ================= */
  function calItems(isoDay) {
    var out = [];
    var d = pd(isoDay);
    kidsAll().forEach(function (k) { var b = pd(k.c.dob); if (b.getMonth() === d.getMonth() && b.getDate() === d.getDate()) out.push({ type: 'bday', title: k.c.name + ' ' + k.f.last + ' turns ' + (d.getFullYear() - b.getFullYear()), k: k }); });
    S.events.forEach(function (e) {
      if (e.center !== 'all' && UI.center !== 'all' && e.center !== UI.center) return;
      var s = pd(e.date), n = Math.round((d - s) / 864e5);
      if (n === 0 || (e.days && n > 0 && n < e.days)) out.push({ type: e.type, title: e.title + (e.center !== 'all' ? ' (' + center(e.center).name + ')' : ''), e: e });
    });
    return out;
  }
  function vEvents() {
    var t = today0();
    if (!UI.calMonth) UI.calMonth = t.getFullYear() + '-' + pad(t.getMonth() + 1);
    if (!UI.calSel) UI.calSel = isoOf(t);
    var ym = UI.calMonth.split('-').map(Number), first = new Date(ym[0], ym[1] - 1, 1);
    var start = new Date(first); start.setDate(1 - first.getDay());
    var monthB = kidsAll().filter(function (k) { return pd(k.c.dob).getMonth() === t.getMonth(); }).length;
    var h = ph(5, 'Birthday & Event Notifications', 'nobody gets forgotten', 'Every child gets a birthday note from their own teacher at 7:30 AM. Events get invites, RSVPs and a reminder text the evening before.',
      '<b>' + monthB + ' birthdays</b> in ' + MONTHS[t.getMonth()] + ', each one remembered automatically · events with reminder texts averaged <b>71% turnout</b> vs. 48% before');
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var di = isoOf(d), items = calItems(di);
      cells += '<button class="cal__d' + (d.getMonth() !== ym[1] - 1 ? ' is-out' : '') + (di === isoOf(t) ? ' is-today' : '') + (di === UI.calSel ? ' is-sel' : '') + '" data-act="calSel" data-d="' + di + '" aria-label="' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + plural(items.length, 'item') + '"><span class="cal__n">' + d.getDate() + '</span>' +
        items.slice(0, 2).map(function (it) { return '<span class="cal__it cal__it--' + it.type + '">' + esc(it.type === 'bday' ? it.k.c.name : it.title) + '</span>'; }).join('') + (items.length > 2 ? '<span class="cal__more">+' + (items.length - 2) + ' more</span>' : '') + '</button>';
      if (i === 34) { var nd = new Date(start); nd.setDate(start.getDate() + 35); if (nd.getMonth() !== ym[1] - 1) break; }
    }
    var sel = calItems(UI.calSel);
    h += '<div class="grid g-main"><section class="card" id="cal"><div class="card__head"><div class="row"><button class="icon-btn" data-act="calNav" data-v="-1" aria-label="Previous month" style="transform:scaleX(-1)">' + icon('arrow') + '</button><h2 style="min-width:150px;text-align:center">' + MONTHS[ym[1] - 1] + ' ' + ym[0] + '</h2><button class="icon-btn" data-act="calNav" data-v="1" aria-label="Next month">' + icon('arrow') + '</button></div><div class="legend" style="margin:0"><span><i style="background:var(--mari-t);border:1px solid #E7C27A"></i>Birthday</span><span><i style="background:var(--pine-t);border:1px solid #B9D6CA"></i>Event</span><span><i style="background:#ECE9E2;border:1px solid var(--line-2)"></i>Closure</span></div></div>' +
      '<div class="cal">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (x) { return '<div class="cal__dow">' + x + '</div>'; }).join('') + cells + '</div>' +
      '<div class="card__body"><h3>' + DOW[pd(UI.calSel).getDay()] + ', ' + MONTHS[pd(UI.calSel).getMonth()] + ' ' + pd(UI.calSel).getDate() + (dd(UI.calSel) === 0 ? ' · today' : '') + '</h3>' +
      (sel.length ? '<ul class="list" style="margin:6px -18px -16px">' + sel.map(function (it) {
        if (it.type === 'bday') { var on = S.birthdayAuto[it.k.c.id] !== false; return '<li><span class="qicon qicon--mari">' + icon('cake') + '</span><div class="grow"><div class="t">' + esc(it.title) + '</div><div class="s">' + roomName(it.k.room) + ' · text from ' + teacher(it.k) + ' at 7:30 AM</div></div><button class="btn btn--sm" data-act="bdayPrev" data-id="' + it.k.c.id + '">Preview</button><label class="switch" title="Birthday text"><input type="checkbox" data-ch="bdayOn" data-id="' + it.k.c.id + '"' + (on ? ' checked' : '') + ' aria-label="Send birthday text"><span></span></label></li>'; }
        return '<li><span class="qicon">' + icon(it.type === 'closure' ? 'absent' : 'cal') + '</span><div class="grow"><div class="t">' + esc(it.title) + '</div><div class="s">' + esc(it.e.time) + (it.e.rsvp ? ' · RSVPs open' : '') + '</div></div>' + (it.e.rsvp ? '<button class="btn btn--sm" data-act="evSel" data-id="' + it.e.id + '">RSVPs</button>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted small mt-s">Nothing on this day. Pick another, or add an event.</p>') + '</div></section>';

    // upcoming
    var up = [];
    kidsAll().forEach(function (k) { var b = nextBday(k.c.dob); if (b.days <= 21) up.push({ d: b.days, html: '<li><span class="qicon qicon--mari">' + icon('cake') + '</span><div class="grow"><div class="t">' + esc(k.c.name + ' ' + k.f.last) + ' turns ' + b.turning + '</div><div class="s">' + whenStr(isoOf(b.date)) + ' · ' + (S.birthdayAuto[k.c.id] === false ? 'text off' : (b.days === 0 ? 'sent 7:30 AM' : 'text scheduled')) + '</div></div><label class="switch"><input type="checkbox" data-ch="bdayOn" data-id="' + k.c.id + '"' + (S.birthdayAuto[k.c.id] === false ? '' : ' checked') + ' aria-label="Birthday text for ' + esc(k.c.name) + '"><span></span></label></li>' }); });
    S.events.forEach(function (e) {
      var n = dd(e.date);
      if (n < 0 || n > 21 || (e.center !== 'all' && UI.center !== 'all' && e.center !== UI.center)) return;
      var r = S.rsvps[e.id] || {}, vals = Object.keys(r).map(function (k) { return r[k]; });
      up.push({ d: n, html: '<li><span class="qicon">' + icon(e.type === 'closure' ? 'absent' : 'cal') + '</span><div class="grow"><div class="t">' + esc(e.title) + '</div><div class="s">' + whenStr(e.date) + ' · ' + esc(e.time) + (e.rsvp ? ' · ' + vals.filter(function (v) { return v === 'yes'; }).length + ' going' : ' · reminder text the evening before') + '</div></div>' + (e.rsvp ? '<button class="btn btn--sm" data-act="evSel" data-id="' + e.id + '">RSVPs</button>' : '') + '</li>' });
    });
    up.sort(function (a, b) { return a.d - b.d; });
    h += '<div class="stack"><section class="card"><div class="card__head"><div><h2>Next 3 weeks</h2><p>Everything here goes out on its own</p></div></div><ul class="list">' + up.map(function (u) { return u.html; }).join('') + '</ul></section>';

    var ev = S.events.filter(function (e) { return e.id === UI.evSel; })[0] || S.events[0];
    var r = S.rsvps[ev.id] || {};
    var fids = Object.keys(r).filter(function (fid) { return inCenter(fam(fid)); });
    var c = { yes: 0, no: 0, pending: 0 }; fids.forEach(function (fid) { c[r[fid]]++; });
    h += '<section class="card" id="rsvp"><div class="card__head"><div><h2>RSVPs: ' + esc(ev.title) + '</h2><p>' + fmtD(ev.date) + ' · ' + esc(ev.time) + '</p></div></div><div class="card__body">' +
      segbar([{ label: 'Going', value: c.yes, color: 'var(--s1)' }, { label: 'Not going', value: c.no, color: 'var(--s4)' }, { label: 'No answer', value: c.pending, color: 'var(--s2)', dark: true }], 'families') +
      (c.pending ? '<p class="small muted mt">No answer yet: ' + fids.filter(function (fid) { return r[fid] === 'pending'; }).slice(0, 6).map(function (fid) { return esc(fam(fid).parent + ' ' + fam(fid).last); }).join(', ') + (c.pending > 6 ? ' and ' + (c.pending - 6) + ' more' : '') + '</p><button class="btn btn--p mt-s" data-act="nudge" data-id="' + ev.id + '">Nudge ' + plural(c.pending, 'family', 'families') + '</button>' : '<p class="small muted mt">Everyone has answered.</p>') + '</div></section></div></div>';

    h += '<section class="card mt"><div class="card__head"><div><h2>Create an event</h2><p>Families get an invite now and a reminder text the evening before</p></div></div><div class="card__body"><div class="grid g3"><label class="f">What<input class="inp" id="evTitle" placeholder="e.g. Fall festival & chili cook-off"></label><label class="f">Date<input class="inp" type="date" id="evDate" value="' + isoOf(plusDays(10)) + '"></label><label class="f">Time<input class="inp" id="evTime" value="4:30 PM"></label><label class="f">Who<select class="inp" id="evCenter"><option value="all">Both centers</option><option value="cary">Cary families</option><option value="apex">Apex families</option></select></label><label class="f" style="flex-direction:row;align-items:center;gap:8px;margin-top:22px"><input type="checkbox" id="evRsvp" checked> Ask families to RSVP</label><label class="f" style="flex-direction:row;align-items:center;gap:8px;margin-top:22px"><input type="checkbox" id="evRem" checked> Reminder text the evening before</label></div></div><div class="card__foot"><span class="sp"></span><button class="btn btn--p" data-act="addEvent">' + icon('plus') + 'Create & send invites</button></div></section>';
    return h;
  }

  /* ================= 6. Re-enrollment Reminder ================= */
  var STAGES = [['not-asked', 'Not asked', 'var(--s2)'], ['reminded', 'Reminded', 'var(--s3)'], ['confirmed', 'Confirmed', 'var(--s1)'], ['declined', 'Declined', 'var(--s4)']];
  function vReenroll() {
    var fams = actives();
    var st = {}; STAGES.forEach(function (s) { st[s[0]] = fams.filter(function (f) { return f.reStage === s[0]; }); });
    var open = st['not-asked'].concat(st.reminded);
    var risk$ = open.reduce(function (a, f) { return a + tuition(f) * 12; }, 0);
    var seats = open.reduce(function (a, f) { return a + f.children.filter(function (c) { return fallRoom(c) !== 'Kindergarten'; }).length; }, 0);
    var staying = fams.length - st.declined.length;
    var days = B.reenrollDeadlineOffset;
    var h = ph(6, 'Re-enrollment Reminder', 'for fall ' + B.schoolYear, 'Current families get first pick of fall spots. The reminders go out on a schedule (email, text, second text, then a call task), and the board shows who still needs a nudge.',
      '<b>' + st.confirmed.length + ' of ' + staying + '</b> staying families confirmed · <b>' + moneyK(risk$) + '/yr</b> of tuition still unconfirmed · same week last year: 41%',
      '<button class="btn btn--p" data-act="remindAll"' + (open.length ? '' : ' disabled') + '>' + icon('renew') + 'Remind all ' + open.length + ' unconfirmed</button>');
    h += '<div class="grid g-re"><section class="card card__body"><span class="eyebrow">Deadline</span><div class="count-big mt-s">' + days + ' days</div><p class="small muted">' + deadlineStr() + ', then the waitlist opens</p></section>' +
      '<section class="card card__body"><span class="eyebrow">Where families are</span><div class="mt-s">' + segbar(STAGES.map(function (s, i) { return { label: s[1], value: st[s[0]].length, color: s[2], dark: i === 0 }; }), 'families') + '</div></section>' +
      '<section class="card card__body"><span class="eyebrow">If nobody else confirms</span><p class="mt-s" style="font-size:15px"><b>' + plural(seats, 'seat') + '</b> open up' + centerNote() + ', about <b>' + moneyK(risk$) + '</b> a year. Kindergarten-bound children are already left out of this.</p><p class="small muted mt-s">Cadence: email on day 0 → text on day 7 → second text on day 14 → call task on day 21.</p></section></div>';
    h += '<div class="kb mt" id="kanban">' + STAGES.map(function (s) {
      var list = st[s[0]];
      return '<div class="kb__col" data-stage="' + s[0] + '"><div class="kb__h"><h3><i style="background:' + s[2] + '"></i>' + s[1] + '</h3><span class="small muted num">' + list.length + '</span></div>' +
        (list.length ? list.map(function (f) { return kbCard(f); }).join('') : '<p class="small muted" style="padding:6px">Drop a family here</p>') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function kbCard(f) {
    var tags = [];
    if (f.flags.indexOf('kBound') >= 0) tags.push('<span class="tag tag--info">K-bound</span>');
    if (f.flags.indexOf('complaint') >= 0) tags.push('<span class="tag tag--bad">Open complaint</span>');
    if (f.flags.indexOf('latePay') >= 0) tags.push('<span class="tag tag--warn">Late payer</span>');
    if (!f.smsOptIn) tags.push('<span class="tag">Email only</span>');
    if (!f.emailOk) tags.push('<span class="tag tag--bad">Email bouncing</span>');
    var acts = '';
    if (f.reStage === 'not-asked') acts = '<button class="btn btn--sm btn--p" data-act="reRemind" data-id="' + f.id + '">Send reminder</button><button class="btn btn--sm btn--ghost" data-act="reDecline" data-id="' + f.id + '">Declined</button>';
    else if (f.reStage === 'reminded') acts = '<button class="btn btn--sm" data-act="reRemind" data-id="' + f.id + '">Remind again</button><button class="btn btn--sm btn--p" data-act="reConfirm" data-id="' + f.id + '">Confirmed</button>';
    else if (f.reStage === 'declined') acts = '<button class="btn btn--sm btn--ghost" data-act="reBack" data-id="' + f.id + '">Move back</button>';
    return '<div class="kb__card' + (UI.flash === f.id ? ' is-new' : '') + '" draggable="true" data-id="' + f.id + '"><div class="row" style="flex-wrap:nowrap">' + favF(f, 'av--sm') + '<b style="flex:1;min-width:0">' + esc(names(f)) + '</b></div>' +
      '<div class="s">' + f.children.map(function (c) { return esc(c.name) + ': ' + roomName(D.roomOf(c.dob)) + ' → ' + fallRoom(c); }).join('<br>') + '</div>' +
      '<div class="s">' + money(tuition(f)) + '/mo · ' + center(f.center).name + (f.reReminders && f.reStage !== 'confirmed' ? ' · ' + plural(f.reReminders, 'reminder') + (f.reLast ? ', last ' + relLow(f.reLast) : '') : '') + (f.reStage === 'confirmed' && f.reLast ? ' · signed ' + relLow(f.reLast) : '') + '</div>' +
      (f.reNote ? '<div class="s" style="color:var(--ink-2)">' + esc(f.reNote) + '</div>' : '') + (tags.length ? '<div class="tags">' + tags.join('') + '</div>' : '') + (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>';
  }
  function setStage(f, stage, quiet) {
    var prev = { s: f.reStage, n: f.reReminders, l: f.reLast, note: f.reNote };
    if (stage === 'reminded') {
      f.reReminders = (f.reReminders || 0) + 1; f.reLast = isoOf(today0());
      var ch = f.reReminders === 1 || !f.smsOptIn ? 'email' : 'sms';
      if (ch === 'email' && !f.emailOk) ch = f.smsOptIn ? 'sms' : 'email';
      addComm(f.id, ch, 'out', ch === 'email' ? 'Fall ' + B.schoolYear + ' re-enrollment is open' : 'Re-enrollment nudge', fill(TEMPLATES.reenroll.text, f), 'Dana Whitfield', ch === 'email' && !f.emailOk ? 'Bounced' : 'Delivered');
    }
    if (stage === 'confirmed') { f.reLast = isoOf(today0()); addComm(f.id, 'note', 'out', 'Marked re-enrolled for fall ' + B.schoolYear, 'Confirmed by Dana Whitfield.', 'Dana Whitfield'); }
    f.reStage = stage;
    UI.flash = f.id;
    if (!quiet) addLog((stage === 'reminded' ? 'Re-enrollment reminder sent to <b>' : stage === 'confirmed' ? '<b>' : '<b>') + esc(names(f)) + '</b>' + (stage === 'confirmed' ? ' confirmed for fall ' + B.schoolYear : stage === 'declined' ? ' declined fall re-enrollment' : ''), 'retention/re-enrollment');
    return prev;
  }

  /* ================= 7. Absence Follow-up ================= */
  function minsPast(usual) { var p = usual.split(':').map(Number); return CLOCK[0] * 60 + CLOCK[1] - (p[0] * 60 + p[1]); }
  function fmtMins(m) { return m >= 60 ? Math.floor(m / 60) + ' hr ' + (m % 60) + ' min' : m + ' min'; }
  function vAbsence() {
    var rule = S.smsRules.filter(function (r) { return r.id === 'absence'; })[0];
    var all = S.absences.filter(function (a) { var k = kid(a.cid); return k && inCenter(k.f); });
    var open = all.filter(function (a) { return a.state === 'open'; });
    var rows = all.filter(function (a) { return UI.absTab === 'all' || a.state === UI.absTab; });
    var h = ph(7, 'Absence Follow-up', 'a kind text, not a missed signal', 'When a child isn\'t signed in, the family hears from us within 30 minutes. If nobody answers, the director gets a call task. Absence streaks show who is quietly drifting away.',
      '<b>' + open.length + ' open</b> right now · <b>214</b> same-day check-ins this school year · <b>4 drifting families</b> kept after a check-in call (≈ ' + moneyK(4 * 1380 * 12) + '/yr)');
    h += '<section class="card"><div class="rule' + (rule.on ? '' : ' is-off') + '"><label class="switch"><input type="checkbox" data-ch="ruleOn" data-id="absence"' + (rule.on ? ' checked' : '') + ' aria-label="Absence automation"><span></span></label><div><p class="rule__s"><span class="kw">When</span>' + rule.when + ' <span class="kw">then</span>' + rule.then + '</p><div class="rule__m"><span>' + icon('clock') + ' Demo clock: ' + CLOCK[0] + ':' + pad(CLOCK[1]) + ' AM</span><span>' + rule.sent30 + ' check-ins in 30 days</span></div></div><a class="btn btn--sm" href="#/retention/sms-reminders" data-act="smsPickGo" data-id="absence">Edit text</a></div></section>';
    h += '<section class="card mt" id="absList"><div class="card__head"><div><h2>Today</h2><p>' + plural(open.length, 'child', 'children') + ' not signed in and not reported absent</p></div><div class="seg" role="group" aria-label="Filter">' + [['open', 'Open', open.length], ['resolved', 'Resolved', all.length - open.length], ['all', 'All', all.length]].map(function (t) { return '<button data-act="absTab" data-v="' + t[0] + '" aria-pressed="' + (UI.absTab === t[0]) + '">' + t[1] + ' ' + t[2] + '</button>'; }).join('') + '</div></div>' +
      (rows.length ? rows.map(function (a) {
        var k = kid(a.cid), f = k.f, past = minsPast(a.usual);
        var status = a.state === 'resolved' ? '<span class="pill pill--good">' + esc(a.reason) + '</span>' : (k.room === 'school' ? '<span class="pill pill--info">Due at 3:15 PM</span>' : '<span class="pill pill--bad">' + fmtMins(Math.max(past, 0)) + ' past usual</span>');
        var timer = a.state === 'open' && a.escalateIn != null ? '<span class="timer" data-timer="' + a.id + '">' + icon('clock') + '<span></span></span>' : '';
        return '<div class="abs' + (a.state === 'resolved' ? ' is-resolved' : '') + '"><div class="who row" style="flex-wrap:nowrap">' + favK(k) + '<div><b>' + esc(k.c.name + ' ' + f.last) + '</b><div class="small muted">' + roomName(k.room) + ' · ' + center(f.center).name + ' · usually ' + a.usual + ' AM</div></div></div>' +
          '<div>' + status + '<div class="small muted mt-s">' + esc(f.parent) + ' · ' + esc(f.phone) + (f.smsOptIn ? '' : ' · <span style="color:var(--warn)">texts off</span>') + '</div></div>' +
          '<div class="steps">' + (a.steps.length ? a.steps.map(function (s) { return '<div>' + esc(s.t) + ' · ' + esc(s.text) + '</div>'; }).join('') : 'No contact yet') + (timer ? '<div class="mt-s">' + timer + '</div>' : '') + '</div>' +
          '<div class="row" style="justify-content:flex-end">' + (a.state === 'open' ? (f.smsOptIn ? '<button class="btn btn--sm btn--p" data-act="absText" data-id="' + a.id + '">Text ' + esc(f.parent) + '</button>' : '<button class="btn btn--sm btn--p" data-act="absText" data-id="' + a.id + '" data-email="1">Email ' + esc(f.parent) + '</button>') +
            '<button class="btn btn--sm" data-act="absCall" data-id="' + a.id + '">' + icon('phone') + 'Call</button><select class="inp inp--sm" style="width:auto" data-ch="absReason" data-id="' + a.id + '" aria-label="Mark a reason"><option value="">Reason…</option><option>Sick</option><option>Appointment</option><option>Vacation</option><option>Family day</option><option>Running late</option></select>' : '<button class="btn btn--sm btn--ghost" data-act="absReopen" data-id="' + a.id + '">Reopen</button>') + '</div></div>';
      }).join('') : '<div class="empty">' + icon('check') + '<b>Everyone is accounted for</b>Nice. The automation keeps watching until 10:30 AM.</div>') + '</section>';
    var streaks = S.streaks.filter(function (s) { var k = kid(s.cid); return k && inCenter(k.f); });
    h += '<section class="card mt" id="streaks"><div class="card__head"><div><h2>Absence streaks</h2><p>3 or more absences in the last 14 school days: often the first sign a family is about to leave</p></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Child</th><th>Last 14 school days</th><th class="n">Absent</th><th>What we know</th><th></th></tr></thead><tbody>' +
      streaks.map(function (s) {
        var k = kid(s.cid), n = s.days.reduce(function (a, b) { return a + b; }, 0);
        return '<tr><td><div class="who">' + favK(k, 'av--sm') + '<div><b>' + esc(k.c.name + ' ' + k.f.last) + '</b><small>' + roomName(k.room) + ' · ' + center(k.f.center).name + '</small></div></div></td><td><div class="days14" role="img" aria-label="' + n + ' absences in 14 school days">' + s.days.map(function (x) { return '<i class="' + (x ? 'on' : '') + '"></i>'; }).join('') + '</div></td><td class="n">' + n + '</td><td class="small">' + esc(s.note) + '</td><td class="n">' + (s.checked ? '<span class="pill pill--good">Checked in ' + relLow(s.checked) + '</span>' : '<button class="btn btn--sm" data-act="streakCheck" data-id="' + s.cid + '">Check in</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
    return h;
  }
  var timerI;
  function tickTimers() {
    $$('[data-timer]').forEach(function (el) {
      var a = S.absences.filter(function (x) { return x.id === el.getAttribute('data-timer'); })[0];
      if (!a) return;
      var left = Math.round((a.escAt || (T0 + a.escalateIn * 60000)) - Date.now()) / 1000;
      var span = el.querySelector('span');
      if (left <= 0) { span.textContent = 'Call task created for Dana'; return; }
      span.textContent = 'Call task for Dana in ' + Math.floor(left / 60) + ':' + pad(Math.floor(left % 60));
    });
  }

  /* ================= 8. Parent Segmentation ================= */
  var LANGS = [];
  S.families.forEach(function (f) { if (LANGS.indexOf(f.language) < 0) LANGS.push(f.language); });
  var FIELDS = {
    center: { label: 'Center', ops: ['is', 'isnot'], vals: [['cary', 'Cary'], ['apex', 'Apex']] },
    room: { label: 'Child\'s room', ops: ['is', 'isnot'], vals: B.rooms.map(function (r) { return [r.id, r.name]; }) },
    status: { label: 'Family status', ops: ['is'], vals: [['active', 'Enrolled'], ['lapsed', 'Left']] },
    reStage: { label: 'Re-enrollment', ops: ['is', 'isnot'], vals: STAGES.map(function (s) { return [s[0], s[1]]; }) },
    language: { label: 'Home language', ops: ['is', 'isnot'], vals: LANGS.map(function (l) { return [l, l]; }) },
    nps: { label: 'NPS score', ops: ['gte', 'lte'], num: true },
    months: { label: 'Months enrolled', ops: ['gte', 'lte'], num: true },
    tuition: { label: 'Tuition per month ($)', ops: ['gte', 'lte'], num: true },
    sms: { label: 'Texts', ops: ['is'], vals: [['yes', 'Opted in'], ['no', 'Opted out']] },
    tag: { label: 'Tag', ops: ['has', 'hasnot'], vals: [['kBound', 'Kindergarten-bound'], ['latePay', 'Late payer'], ['complaint', 'Open complaint'], ['siblingSoon', 'Sibling coming'], ['bounced', 'Email bouncing']] },
    lastContact: { label: 'Days since last contact', ops: ['gte', 'lte'], num: true },
    leftDays: { label: 'Days since leaving', ops: ['gte', 'lte'], num: true }
  };
  var OPS = { is: 'is', isnot: 'is not', gte: 'at least', lte: 'at most', has: 'has', hasnot: 'doesn\'t have' };
  function fieldVal(f, key) {
    switch (key) {
      case 'center': return [f.center];
      case 'room': return f.status === 'active' ? f.children.map(function (c) { return D.roomOf(c.dob); }) : [];
      case 'status': return [f.status];
      case 'reStage': return [f.reStage];
      case 'language': return [f.language];
      case 'nps': return f.nps;
      case 'months': return f.status === 'active' ? monthsSince(f.since) : null;
      case 'tuition': return tuition(f);
      case 'sms': return [f.smsOptIn ? 'yes' : 'no'];
      case 'tag': return f.flags;
      case 'lastContact': var lc = lastContact(f.id); return lc ? -dd(lc.at) : 999;
      case 'leftDays': return f.left ? -dd(f.left) : null;
    }
  }
  function test(f, r) {
    var v = fieldVal(f, r.f);
    if (r.op === 'gte' || r.op === 'lte') { if (v == null || r.v === '' || isNaN(+r.v)) return r.v === ''; return r.op === 'gte' ? v >= +r.v : v <= +r.v; }
    var has = v && v.indexOf(r.v) >= 0;
    return (r.op === 'is' || r.op === 'has') ? has : !has;
  }
  function segMatch(rules, mode) {
    return S.families.filter(function (f) {
      if (!inCenter(f)) return false;
      if (!rules.length) return true;
      return mode === 'any' ? rules.some(function (r) { return test(f, r); }) : rules.every(function (r) { return test(f, r); });
    });
  }
  function condRow(r, i) {
    var F = FIELDS[r.f];
    return '<div class="cond"><span class="cond__w">' + (i === 0 ? 'Where' : UI.segMode === 'all' ? 'and' : 'or') + '</span>' +
      '<select class="inp" data-ch="segF" data-i="' + i + '" aria-label="Field">' + Object.keys(FIELDS).map(function (k) { return '<option value="' + k + '"' + (k === r.f ? ' selected' : '') + '>' + FIELDS[k].label + '</option>'; }).join('') + '</select>' +
      '<select class="inp" data-ch="segOp" data-i="' + i + '" aria-label="Operator">' + F.ops.map(function (o) { return '<option value="' + o + '"' + (o === r.op ? ' selected' : '') + '>' + OPS[o] + '</option>'; }).join('') + '</select>' +
      (F.num ? '<input class="inp" type="number" data-in="segV" data-i="' + i + '" value="' + esc(r.v) + '" aria-label="Value">' : '<select class="inp" data-ch="segV" data-i="' + i + '" aria-label="Value">' + F.vals.map(function (v) { return '<option value="' + v[0] + '"' + (v[0] === r.v ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join('') + '</select>') +
      '<button class="icon-btn" data-act="segDel" data-i="' + i + '" aria-label="Remove condition">' + icon('x') + '</button></div>';
  }
  function segOutHtml() {
    var m = segMatch(UI.segRules, UI.segMode);
    var reach = m.filter(function (f) { return f.smsOptIn || f.emailOk; }).length;
    var rows = m.slice(0, 40).map(function (f) {
      var lc = lastContact(f.id);
      return '<tr><td><div class="who">' + favF(f, 'av--sm') + '<div><b><a href="#/retention/communication-history/' + f.id + '" style="color:inherit">' + esc(names(f)) + '</a></b><small>' + f.children.map(function (c) { return esc(c.name) + (f.status === 'active' ? ' · ' + roomName(D.roomOf(c.dob)) : ''); }).join(', ') + '</small></div></div></td><td>' + center(f.center).name + '</td><td class="n">' + money(tuition(f)) + '</td><td>' + (f.status === 'active' ? '<span class="pill' + ({ confirmed: ' pill--good', reminded: ' pill--info', 'not-asked': ' pill--warn', declined: ' pill--bad' }[f.reStage]) + '">' + STAGES.filter(function (s) { return s[0] === f.reStage; })[0][1] + '</span>' : '<span class="pill">Left ' + fmtD(f.left) + '</span>') + '</td><td class="num small">' + (lc ? rel(lc.at) : '–') + '</td></tr>';
    }).join('');
    return '<div class="card__head"><div class="match" id="segMatch"><b>' + m.length + '</b><span>' + (m.length === 1 ? 'family matches' : 'families match') + ' · ' + reach + ' reachable · ' + moneyK(m.reduce(function (a, f) { return a + tuition(f) * 12; }, 0)) + '/yr in tuition</span></div><div class="row"><button class="btn" data-act="segSave">Save segment</button><button class="btn btn--p" data-act="segMsg"' + (m.length ? '' : ' disabled') + '>' + icon('chat') + 'Message these families</button></div></div>' +
      (m.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Family</th><th>Center</th><th class="n">Tuition/mo</th><th>Re-enrollment</th><th>Last contact</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty">' + icon('filter') + '<b>No families match</b>Loosen a condition or switch to "any".</div>');
  }
  function vSegment() {
    if (!UI.segRules) { var sg = S.segments.filter(function (s) { return s.id === UI.segActive; })[0] || S.segments[0]; UI.segRules = JSON.parse(JSON.stringify(sg.rules)); }
    var enrolled = actives().length;
    var sizes = S.segments.map(function (s) { return { s: s, n: segMatch(s.rules, 'all').length }; });
    var h = ph(8, 'Parent Segmentation', 'the right message to the right families', 'Build any group in a few clicks (kindergarten-bound, Spanish-speaking, late payers, new families) and message just them. The count updates as you change it.',
      '<b>' + S.segments.length + ' saved segments</b> · targeted messages got <b>2.4×</b> the replies of all-family blasts this year');
    h += '<div class="chips" role="group" aria-label="Saved segments">' + S.segments.map(function (s) { return '<button class="chip" data-act="segLoad" data-id="' + s.id + '" aria-pressed="' + (UI.segActive === s.id) + '">' + esc(s.name) + '</button>'; }).join('') + '</div>';
    h += '<div class="grid g-main mt"><div class="stack"><section class="card" id="segBuilder"><div class="card__head"><div><h2>Families who match</h2><p>' + (UI.center === 'all' ? 'Both centers' : 'Only ' + center(UI.center).name + ' (from the center switcher)') + '</p></div><div class="seg" role="group" aria-label="Match"><button data-act="segMode" data-v="all" aria-pressed="' + (UI.segMode === 'all') + '">All conditions</button><button data-act="segMode" data-v="any" aria-pressed="' + (UI.segMode === 'any') + '">Any condition</button></div></div><div class="card__body">' +
      UI.segRules.map(condRow).join('') + '<button class="btn btn--sm btn--ghost" data-act="segAdd">' + icon('plus') + 'Add condition</button></div></section>' +
      '<section class="card" id="segOut">' + segOutHtml() + '</section></div>' +
      '<section class="card"><div class="card__head"><div><h2>Segment sizes</h2><p>Families in each saved segment' + centerNote() + '</p></div></div><div class="card__body">' +
      hbars(sizes.map(function (x) { return { name: x.s.name, value: x.n, label: String(x.n), tip: x.s.name + ': ' + plural(x.n, 'family', 'families') + ' (' + Math.round(x.n / (enrolled || 1) * 100) + '% of enrolled)', on: x.s.id === UI.segActive }; })) +
      '<table class="sr"><caption>Segment sizes</caption>' + sizes.map(function (x) { return '<tr><th>' + esc(x.s.name) + '</th><td>' + x.n + '</td></tr>'; }).join('') + '</table></div></section></div>';
    return h;
  }
  function refreshSeg() { var o = $('#segOut'); if (!o) return; o.innerHTML = segOutHtml(); var m = $('#segMatch'); m.classList.add('flash'); setTimeout(function () { m.classList.remove('flash'); }, 300); }

  /* ================= 9. Review Request ================= */
  function ruleOn(id) { return S.reviewRules.filter(function (r) { return r.id === id; })[0].on; }
  function revEligible(f) {
    if (f.status !== 'active' || !inCenter(f)) return false;
    if (ruleOn('days') && monthsSince(f.since) < 2) return false;
    if (ruleOn('complaint') && f.flags.indexOf('complaint') >= 0) return false;
    if (ruleOn('consent') && !f.smsOptIn && !f.emailOk) return false;
    return true;
  }
  function vReviews() {
    var fams = S.families.filter(revEligible);
    var asked = S.families.filter(function (f) { return inCenter(f) && f.reviewStage !== 'none'; });
    var clicked = asked.filter(function (f) { return f.reviewStage === 'clicked' || f.reviewStage === 'reviewed'; });
    var reviewed = asked.filter(function (f) { return f.reviewStage === 'reviewed'; });
    var queue = fams.filter(function (f) { return f.reviewStage === 'none' && (!ruleOn('recent') || !f.reviewAsked || dd(f.reviewAsked) < -180); });
    var eligibleN = S.families.filter(function (f) { return inCenter(f) && (revEligible(f) || f.reviewStage !== 'none'); }).length;
    var revs = S.reviews.filter(function (r) { return UI.center === 'all' || r.center === UI.center; });
    var avg = revs.reduce(function (a, r) { return a + r.stars; }, 0) / (revs.length || 1);
    var RAMP = ['#86BCA5', '#4E9C7F', '#1F7C5E', '#0E5A44'];
    var h = ph(9, 'Review Request', 'at the right moment', 'Families are asked for an honest review once they\'ve settled in, by text or email, with one tap to the review page. Replies start from an AI draft you edit.',
      '<b>' + reviewed.length + ' reviews</b> from ' + asked.length + ' requests · <b>' + avg.toFixed(1) + '★</b> average · Google rating up from 4.3 to 4.7 since requests started');
    h += '<div class="grid g-main"><section class="card" id="funnel"><div class="card__head"><div><h2>Request funnel</h2><p>This school year' + centerNote() + '</p></div></div><div class="card__body">' +
      hbars([['Eligible', eligibleN], ['Asked', asked.length], ['Opened the link', clicked.length], ['Left a review', reviewed.length]].map(function (r, i) { return { name: r[0], value: r[1], label: r[1] + (i ? ' <small>' + Math.round(r[1] / (eligibleN || 1) * 100) + '%</small>' : ''), color: RAMP[i], tip: r[0] + ': ' + r[1] + ' families' }; }), eligibleN) +
      '<table class="sr"><caption>Review funnel</caption><tr><th>Eligible</th><td>' + eligibleN + '</td></tr><tr><th>Asked</th><td>' + asked.length + '</td></tr><tr><th>Opened</th><td>' + clicked.length + '</td></tr><tr><th>Reviewed</th><td>' + reviewed.length + '</td></tr></table></div></section>' +
      '<section class="card"><div class="card__head"><div><h2>Who gets asked</h2><p>Changes the queue below right away</p></div></div><div class="card__body">' +
      S.reviewRules.map(function (r) { return '<div class="rule-li"><label class="switch"><input type="checkbox" data-ch="revRule" data-id="' + r.id + '"' + (r.on ? ' checked' : '') + ' aria-label="Rule"><span></span></label><span>' + r.label + '</span></div>'; }).join('') +
      '<div class="banner banner--info mt">' + icon('alert') + '<span>Every eligible family is asked, never just the happy ones: Google and Facebook don\'t allow "review gating". A family with an open complaint waits until it\'s resolved.</span></div></div></section></div>';

    h += '<div class="grid g2 mt"><section class="card"><div class="card__head"><div><h2>Ready to ask</h2><p>' + plural(queue.length, 'family', 'families') + ' · nobody gets asked twice in 6 months</p></div>' + (queue.length ? '<button class="btn btn--p" data-act="revAskAll">Ask all ' + queue.length + '</button>' : '') + '</div>' +
      (queue.length ? '<ul class="list">' + queue.slice(0, 12).map(function (f) {
        return '<li>' + favF(f, 'av--sm') + '<div class="grow"><div class="t">' + esc(names(f)) + '</div><div class="s">' + monthsSince(f.since) + ' months with us · ' + center(f.center).name + ' · prefers ' + f.prefers + '</div></div>' + (f.smsOptIn ? '<button class="btn btn--sm" data-act="revAsk" data-id="' + f.id + '" data-ch="sms">Text</button>' : '') + (f.emailOk ? '<button class="btn btn--sm" data-act="revAsk" data-id="' + f.id + '" data-ch="email">Email</button>' : '') + '</li>';
      }).join('') + (queue.length > 12 ? '<li class="small muted">and ' + (queue.length - 12) + ' more</li>' : '') + '</ul>' : '<div class="empty">' + icon('check') + '<b>Everyone eligible has been asked</b>New families join the queue after 60 days.</div>') +
      '<div class="card__foot small muted">Text: "Hi {parent_first}, would you tell other parents what Kitebrook is really like? It takes 30 seconds: ' + B.reviewLink + '"</div></section>';

    h += '<section class="card"><div class="card__head"><div><h2>Recent reviews</h2><p>' + avg.toFixed(1) + '★ average from ' + revs.length + '</p></div></div>' + revs.map(function (r) {
      var stars = '<span class="stars" aria-label="' + r.stars + ' out of 5 stars">' + '★★★★★'.slice(0, r.stars) + '<span class="off">' + '★★★★★'.slice(r.stars) + '</span></span>';
      var body = '<div class="rev"><div class="row row--between"><div class="row">' + stars + '<b style="font-weight:600">' + esc(r.who) + '</b><span class="small muted">' + r.site + ' · ' + center(r.center).name + ' · ' + rel(r.at) + '</span></div>' + (!r.reply && UI.revOpen !== r.id ? '<button class="btn btn--sm" data-act="revReply" data-id="' + r.id + '">Reply</button>' : '') + '</div><p>' + esc(r.text) + '</p>';
      if (r.reply) body += '<div class="reply"><b>Your reply</b> · ' + esc(r.reply) + '</div>';
      else if (UI.revOpen === r.id) body += '<div class="mt-s stack" style="gap:8px"><div class="row"><span class="tag tag--ai">AI draft</span><span class="small muted">Written from the review and the family\'s history. Edit before posting.</span></div><textarea class="inp" id="revText" rows="4">' + esc(r.draft || 'Thank you, ' + r.who.split(' ')[0] + '!') + '</textarea><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="revCancel">Cancel</button><button class="btn btn--p" data-act="revPost" data-id="' + r.id + '">Post reply</button></div></div>';
      return body + '</div>';
    }).join('') + '</section></div>';
    return h;
  }

  /* ================= 10. Parent Reactivation ================= */
  var WB = { none: ['Not contacted', ''], step1: ['Step 1 sent', 'info'], step2: ['Step 2 sent', 'info'], replied: ['Replied', 'pine'], toured: ['Visit booked', 'warn'], back: ['Re-enrolled', 'good'] };
  function vReact() {
    var lap = S.families.filter(function (f) { return f.status === 'lapsed' && inCenter(f); }).sort(function (a, b) { return b.fit - a.fit; });
    var inCamp = lap.filter(function (f) { return f.winback !== 'none'; });
    var repl = lap.filter(function (f) { return ['replied', 'toured', 'back'].indexOf(f.winback) >= 0; });
    var tour = lap.filter(function (f) { return ['toured', 'back'].indexOf(f.winback) >= 0; });
    var back = lap.filter(function (f) { return f.winback === 'back'; });
    var wonN = S.counters.reactivated + back.length;
    var wonRev = S.counters.reactivatedRevenue + back.reduce(function (a, f) { return a + f.lastTuition * 12; }, 0);
    var nSel = Object.keys(UI.lapSel).filter(function (k) { return UI.lapSel[k]; }).length;
    var h = ph(10, 'Parent Reactivation', 'win back families who left', 'Families who left, sorted by how likely they are to come back now (a new 6:30 AM opening, a younger sibling, a cheaper plan), with a three-step win-back that does the asking.',
      '<b>' + wonN + ' families</b> won back this year · ≈ <b>' + moneyK(wonRev) + '/yr</b> in tuition recovered · ' + plural(lap.length, 'family', 'families') + ' on the list',
      '<button class="btn btn--p" data-act="wbStart"' + (nSel ? '' : ' disabled') + '>' + icon('return') + 'Start win-back' + (nSel ? ' for ' + nSel : '') + '</button>');
    h += '<div class="kpis kpis--5">' + [['In a campaign', inCamp.length], ['Replied', repl.length], ['Visits booked', tour.length], ['Came back', back.length], ['Recovered / yr', moneyK(back.reduce(function (a, f) { return a + f.lastTuition * 12; }, 0))]].map(function (k) { return '<div class="kpi"><span class="kpi__label">' + k[0] + '</span><span class="kpi__value">' + k[1] + '</span></div>'; }).join('') + '</div>';
    h += '<section class="card" id="lapsed"><div class="card__head"><div><h2>Families who left</h2><p>Sorted by fit: how good the timing is now</p></div><label class="small row"><input type="checkbox" data-ch="lapAll"' + (nSel && nSel === lap.filter(function (f) { return f.winback === 'none'; }).length ? ' checked' : '') + '> Select everyone not contacted</label></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Family</th><th>Left</th><th>Why now</th><th>Status</th><th></th></tr></thead><tbody>' +
      lap.map(function (f) {
        var c = f.children[0], s = WB[f.winback];
        var next = { none: '', step1: ['wbAdv', 'Mark replied'], step2: ['wbAdv', 'Mark replied'], replied: ['wbAdv', 'Book visit'], toured: ['wbAdv', 'Re-enrolled'], back: '' }[f.winback];
        return '<tr><td>' + (f.winback === 'none' ? '<input type="checkbox" data-ch="lapSel" data-id="' + f.id + '"' + (UI.lapSel[f.id] ? ' checked' : '') + ' aria-label="Select ' + esc(names(f)) + '">' : '') + '</td>' +
          '<td><div class="who">' + favF(f, 'av--sm') + '<div><b>' + esc(names(f)) + '</b><small>' + esc(c.name) + ', now ' + ageStr(c.dob) + ' · ' + center(f.center).name + ' · was ' + money(f.lastTuition) + '/mo</small></div></div></td>' +
          '<td class="small"><b style="font-weight:600">' + rel(f.left) + '</b><br><span class="muted">' + esc(f.leftReason) + '</span></td>' +
          '<td class="small" style="max-width:360px"><span class="fit" data-tip="Fit score ' + f.fit + ' / 100"><i><em style="width:' + f.fit + '%"></em></i>' + f.fit + '</span> ' + esc(f.whyNow) + '<div class="ai-line"><span class="tag tag--ai">AI draft</span> ' + esc(f.aiDraft) + '</div></td>' +
          '<td><span class="pill' + (s[1] ? ' pill--' + s[1] : '') + '">' + s[0] + '</span></td>' +
          '<td class="n">' + (next ? '<button class="btn btn--sm" data-act="' + next[0] + '" data-id="' + f.id + '">' + next[1] + '</button>' : f.winback === 'none' ? '<button class="btn btn--sm btn--p" data-act="wbOne" data-id="' + f.id + '">Start</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
    h += '<section class="card mt"><div class="card__head"><div><h2>Win-back campaign</h2><p>Each family gets these steps, and it stops the moment they reply</p></div><button class="btn" data-act="wbSave">Save steps</button></div><div class="card__body"><div class="steps3">' +
      S.campaign.map(function (s, i) {
        return '<div class="stepc"><span class="stepc__n">Step ' + (i + 1) + '</span><div class="row mt-s"><label class="f" style="flex-direction:row;align-items:center;gap:6px;font-weight:500">Day <input class="inp inp--sm" type="number" min="0" style="width:62px" data-in="wbDay" data-i="' + i + '" value="' + s.day + '"></label><select class="inp inp--sm" style="width:auto" data-ch="wbCh" data-i="' + i + '" aria-label="Channel">' + ['Email', 'SMS', 'Call task'].map(function (c) { return '<option' + (c === s.ch ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div><textarea class="inp mt-s" rows="3" data-in="wbText" data-i="' + i + '" aria-label="Step ' + (i + 1) + ' message">' + esc(s.text) + '</textarea></div>';
      }).join('') + '</div></div></section>';
    return h;
  }

  /* ================= Settings ================= */
  function vSettings() {
    return ph(0, 'Settings', '', 'Sending rules that apply to every automation. In the real build these come from your account; here they only change the demo.') +
      '<div class="grid g2"><section class="card"><div class="card__head"><h2>Sending</h2></div><div class="card__body stack" style="gap:12px"><label class="f">Sender name<input class="inp" value="Kitebrook Early Learning"></label><label class="f">Text messages come from<input class="inp" value="' + B.phone + '"></label><label class="f">Quiet hours<select class="inp"><option>8 PM – 7 AM (recommended)</option><option>9 PM – 7 AM</option><option>7 PM – 8 AM</option></select></label><p class="small muted">STOP, UNSUBSCRIBE and CANCEL switch a family to email-only. START undoes it. Every text includes the center\'s name.</p></div><div class="card__foot"><span class="sp"></span><button class="btn btn--p" data-act="saveSettings">Save</button></div></section>' +
      '<section class="card"><div class="card__head"><h2>Centers</h2></div><ul class="list">' + B.centers.map(function (c) { return '<li><span class="qicon">' + icon('home') + '</span><div class="grow"><div class="t">' + c.full + '</div><div class="s">' + c.addr + ' · ' + c.phone + ' · capacity ' + c.capacity + '</div></div></li>'; }).join('') + '</ul></section>' +
      '<section class="card"><div class="card__head"><h2>Demo data</h2></div><div class="card__body stack" style="gap:10px"><p>Everything in this prototype is invented: families, children, messages, reviews and numbers. Your clicks are saved in this browser only, until tomorrow.</p><div class="row"><button class="btn btn--warn" data-act="reset">Reset demo data</button><button class="btn" data-act="export">Download demo data (JSON)</button></div></div></section></div>';
  }

  /* ================= Router ================= */
  var ROUTES = {
    '': vOverview, 'retention/communication-history': vComm, 'retention/child-progress': vProgress, 'retention/sms-reminders': vSms,
    'retention/email-reminders': vEmail, 'retention/birthdays-events': vEvents, 'retention/re-enrollment': vReenroll,
    'retention/absence-follow-up': vAbsence, 'retention/segmentation': vSegment, 'retention/review-requests': vReviews,
    'retention/reactivation': vReact, settings: vSettings
  };
  var lastBase = null, lastFull = null;
  function parse() { var p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); var base = p[0] === 'retention' ? p.slice(0, 2).join('/') : (p[0] || ''); return { base: base, param: p[0] === 'retention' ? p[2] : p[1], full: p.join('/') }; }
  function route(keepScroll) {
    var r = parse();
    var fn = ROUTES[r.base];
    if (!fn) { location.hash = '#/'; return; }
    var y = window.scrollY;
    var same = r.base === lastBase;
    if (!same) { UI.composer = null; UI.revOpen = null; }
    if (r.full !== lastFull) UI.composer = null;
    lastFull = r.full;
    $('#view').innerHTML = fn(r.param);
    buildNav(r.full);
    var f = FEATURES.filter(function (x) { return 'retention/' + x.r === r.base; })[0];
    document.title = (f ? f.label : r.base === 'settings' ? 'Settings' : 'Overview') + ' · Kitebrook (prototype)';
    if (keepScroll || same) window.scrollTo(0, y); else { window.scrollTo(0, 0); if (UI.tour < 0) $('#view').focus({ preventScroll: true }); }
    lastBase = r.base;
    updateBell();
    after(r.base);
    closeSide();
  }
  function refresh() { route(true); }
  function after(base) {
    if (base === 'retention/sms-reminders') updateSms();
    if (base === 'retention/email-reminders') updateMail();
    if (base === 'retention/communication-history' && UI.composer === 'msg') { var t = $('#compText'); if (t && !t.value) { t.value = fill(TEMPLATES.checkin.text, fam(UI.curFam)); $('[data-ch="compTpl"]').value = 'checkin'; } updateCompCount(); }
    clearInterval(timerI);
    if (base === 'retention/absence-follow-up') { tickTimers(); timerI = setInterval(tickTimers, 1000); }
    if (UI.tour >= 0) highlightTour();
    UI.flash = null;
  }

  /* ================= Click actions ================= */
  var ACT = {
    tour: function () { closePops(); startTour(); },
    reset: function () { closePops(); reset(); },
    closeModal: closeModal,
    qDone: function (el) { S.done = S.done || {}; var k = el.dataset.k; S.done[k] = true; save(); refresh(); toast('Marked done', function () { delete S.done[k]; save(); refresh(); }); },

    listStatus: function (el) { UI.listStatus = el.dataset.v; refresh(); },
    commFilter: function (el) { UI.commFilter = el.dataset.v; refresh(); },
    compOpen: function (el) { UI.composer = el.dataset.v; UI.compCh = null; refresh(); var c = $('#composer'); if (c) { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); var t = c.querySelector('textarea'); if (t) t.focus(); } },
    compClose: function () { UI.composer = null; refresh(); },
    compCh: function (el) { var keep = $('#compText') ? $('#compText').value : ''; UI.compCh = el.dataset.v; refresh(); if (keep) $('#compText').value = keep; updateCompCount(); },
    compSend: function () {
      var f = fam(UI.curFam), t = $('#compText').value.trim();
      if (!t) { $('#compText').focus(); toast('Write a message first'); return; }
      var ch = UI.compCh || (f.smsOptIn ? 'sms' : 'email');
      addComm(f.id, ch, 'out', ch === 'sms' ? 'Text from Dana' : 'Email from Dana', t, 'Dana Whitfield', 'Delivered');
      addLog((ch === 'sms' ? 'Text' : 'Email') + ' sent to <b>' + esc(names(f)) + '</b>', 'retention/communication-history/' + f.id);
      UI.composer = null; save(); refresh(); toast((ch === 'sms' ? 'Text' : 'Email') + ' sent to ' + esc(f.parent) + ' (demo: nothing really sent)');
    },
    callSave: function () {
      var f = fam(UI.curFam), note = $('#callNote').value.trim() || 'No notes.', dir = $('#callDir').value;
      addComm(f.id, 'call', dir, dir === 'in' ? 'Call from ' + f.parent : 'Call to ' + f.parent, note, 'Dana Whitfield', $('#callOut').value);
      addLog('Call with <b>' + esc(names(f)) + '</b> logged', 'retention/communication-history/' + f.id);
      UI.composer = null; save(); refresh(); toast('Call logged');
    },
    noteSave: function () {
      var f = fam(UI.curFam), t = $('#noteText').value.trim(); if (!t) { $('#noteText').focus(); return; }
      addComm(f.id, 'note', 'out', 'Note', t, 'Dana Whitfield'); UI.composer = null; save(); refresh(); toast('Note saved');
    },
    fixEmail: function (el) {
      var f = fam(el.dataset.id);
      openModal('Update ' + f.parent + '\'s email', '<label class="f">New email address<input class="inp" id="newEmail" type="email" value="' + esc(f.email.replace('@', '.home@')) + '"></label><p class="small muted">The 3 emails that bounced (re-enrollment, progress note, newsletter) will be re-sent.</p><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="saveEmail" data-id="' + f.id + '">Save & re-send</button></div>');
    },
    saveEmail: function (el) {
      var f = fam(el.dataset.id), v = $('#newEmail').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('That doesn\'t look like an email address'); return; }
      f.email = v; f.emailOk = true; f.flags = f.flags.filter(function (x) { return x !== 'bounced'; });
      addComm(f.id, 'email', 'out', 'Fall ' + B.schoolYear + ' re-enrollment is open (re-sent)', 'Re-sent after the address was fixed.', 'Dana Whitfield', 'Delivered');
      addLog('Email fixed for <b>' + esc(names(f)) + '</b>, 3 messages re-sent', 'retention/communication-history/' + f.id);
      save(); closeModal(); refresh(); toast('Email updated and 3 messages re-sent');
    },

    cycleMs: function (el) {
      var P = S.progress[el.dataset.c], d = +el.dataset.d, i = +el.dataset.i;
      var order = ['emerging', 'developing', 'secure'];
      var nx = order[(order.indexOf(P.status[d][i]) + 1) % 3];
      P.status[d][i] = nx; save(); refresh();
      var k = kid(el.dataset.c);
      toast(k.c.name + ': ' + D.milestones[k.room][d][i] + ' → ' + STN[nx]);
    },
    addObs: function (el) {
      var t = $('#obsText').value.trim(); if (!t) { $('#obsText').focus(); toast('Write what you saw first'); return; }
      var k = kid(el.dataset.id);
      S.progress[k.c.id].obs.unshift({ at: nowIso(), domain: $('#obsDom').value, text: t, by: 'Dana Whitfield' });
      save(); refresh(); toast('Observation added to ' + k.c.name + '\'s record');
    },
    shareProg: function (el) {
      var k = kid(el.dataset.id), note = progressNote(k);
      openModal('Share ' + k.c.name + '\'s progress', '<p class="small muted">Written from this month\'s milestones and observations. Edit anything before it goes.</p><textarea class="inp" id="progNote" rows="12">' + esc(note) + '</textarea><div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px;font-weight:500">Send by <select class="inp inp--sm" id="progCh" style="width:auto"><option value="email"' + (k.f.emailOk ? '' : ' disabled') + '>Email (with 2 photos)</option><option value="sms"' + (k.f.smsOptIn ? '' : ' disabled') + '>Text (link to the note)</option></select></label><span class="sp"></span><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="sendProg" data-id="' + k.c.id + '">Send to ' + esc(k.f.parent) + '</button></div>');
      if (!k.f.emailOk) $('#progCh').value = 'sms';
    },
    sendProg: function (el) {
      var k = kid(el.dataset.id), ch = $('#progCh').value;
      addComm(k.f.id, ch, 'out', 'How ' + k.c.name + ' is getting on', $('#progNote').value.split('\n').filter(Boolean).slice(1, 2).join(' '), teacher(k), 'Delivered');
      S.progress[k.c.id].lastShared = isoOf(today0());
      addLog('Progress note sent to <b>' + esc(names(k.f)) + '</b> (' + esc(k.c.name) + ')', 'retention/child-progress/' + k.c.id);
      save(); closeModal(); refresh(); toast('Progress note sent to ' + esc(k.f.parent));
    },

    smsPick: function (el) { UI.smsRule = el.dataset.id; refresh(); var t = $('#smsTpl'); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.focus(); } },
    smsPickGo: function (el, e) { UI.smsRule = el.dataset.id; },
    merge: function (el) { insertAt($('#smsTpl'), el.dataset.tag); updateSms(); },
    smsSave: function (el) { var r = S.smsRules.filter(function (x) { return x.id === el.dataset.id; })[0]; r.template = $('#smsTpl').value; save(); toast('Message saved. The next run uses it'); addLog('SMS text updated for <b>' + esc(r.when.replace(/<[^>]+>/g, '')) + '</b>', 'retention/sms-reminders'); },
    smsTest: function () { toast('Test text sent to Dana, (919) 555-0100 (demo)'); },
    smsLogF: function (el) { UI.smsLogF = el.dataset.v; refresh(); },
    smsRetry: function (el) { var l = S.smsLog.filter(function (x) { return x.id === el.dataset.id; })[0]; l.status = 'Delivered'; l.at = nowIso(); save(); refresh(); toast('Re-sent to ' + esc(names(fam(l.fid))) + ': delivered'); },
    newRule: function () {
      openModal('New automation', '<p class="small muted">Rules are sentences. Pick the trigger and the action; the text comes next.</p><label class="f">When<select class="inp" id="nrWhen"><option>a child has been enrolled 30 days</option><option>a family hasn\'t opened 3 emails in a row</option><option>a child moves up to a new room</option><option>a tour was booked but the family didn\'t enroll after 14 days</option></select></label><label class="f">Then<select class="inp" id="nrThen"><option>text the parent at 9:00 AM</option><option>email the parent at 9:00 AM</option><option>create a call task for the director</option></select></label><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="nrSave">Create rule</button></div>');
    },
    nrSave: function () {
      var id = 'r' + Date.now();
      S.smsRules.push({ id: id, on: true, when: esc($('#nrWhen').value), then: esc($('#nrThen').value), next: isoOf(plusDays(1), true).slice(0, 11) + '09:00', sent30: 0, template: 'Hi {parent_first}, a quick note from Kitebrook {center} about {child_first}…' });
      UI.smsRule = id; save(); closeModal(); refresh(); toast('Rule created and switched on');
    },

    emailPick: function (el) { UI.emailTpl = el.dataset.id; refresh(); },
    emailView: function (el) { UI.emailView = el.dataset.v; $$('[data-act="emailView"]').forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); $('#mailprev').classList.toggle('is-mobile', UI.emailView === 'mobile'); },
    emailMerge: function (el) { var t = UI.lastField && document.body.contains(UI.lastField) ? UI.lastField : $('[data-k="body"]'); insertAt(t, el.dataset.tag); t.dispatchEvent(new Event('input', { bubbles: true })); },
    emailSave: function () { save(); toast('Email template saved'); addLog('Email template <b>' + esc((S.emailTemplates.filter(function (x) { return x.id === UI.emailTpl; })[0] || {}).name) + '</b> updated', 'retention/email-reminders'); },
    emailTest: function () { toast('Test email sent to dana@kitebrook.example.com (demo)'); },

    calNav: function (el) { var p = UI.calMonth.split('-').map(Number); var d = new Date(p[0], p[1] - 1 + (+el.dataset.v), 1); UI.calMonth = d.getFullYear() + '-' + pad(d.getMonth() + 1); refresh(); },
    calSel: function (el) { UI.calSel = el.dataset.d; refresh(); },
    evSel: function (el) { UI.evSel = el.dataset.id; refresh(); var r = $('#rsvp'); if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    bdayPrev: function (el) {
      var k = kid(el.dataset.id), r = S.smsRules.filter(function (x) { return x.id === 'birthday'; })[0];
      openModal('Birthday text for ' + k.c.name, '<div class="phone"><div class="phone__from"><b>Kitebrook ' + center(k.f.center).name + '</b>' + center(k.f.center).phone + '</div><div class="phone__t">' + fmtD(isoOf(nextBday(k.c.dob).date)) + ', 7:30 AM</div><div class="bubble">' + esc(fill(r.template, k.f, { child_first: k.c.name, teacher: teacher(k), room: roomName(k.room) })) + '</div></div><p class="small muted" style="text-align:center">Signed by ' + teacher(k) + '. Change the wording under Automated SMS Reminders.</p>');
    },
    nudge: function (el) {
      var r = S.rsvps[el.dataset.id], n = 0, ev = S.events.filter(function (e) { return e.id === el.dataset.id; })[0];
      Object.keys(r).forEach(function (fid) { if (r[fid] === 'pending' && inCenter(fam(fid))) { n++; if (Math.random() < 0.35) r[fid] = Math.random() < 0.8 ? 'yes' : 'no'; } });
      addLog('RSVP nudge sent to ' + n + ' families for <b>' + esc(ev.title) + '</b>', 'retention/birthdays-events');
      save(); refresh(); toast('Nudge sent to ' + n + ' families. A few have already answered');
    },
    addEvent: function () {
      var title = $('#evTitle').value.trim(); if (!title) { $('#evTitle').focus(); toast('Give the event a name'); return; }
      var date = $('#evDate').value || isoOf(plusDays(10)), c = $('#evCenter').value, rs = $('#evRsvp').checked;
      var id = 'e' + Date.now();
      S.events.push({ id: id, title: title, date: date, time: $('#evTime').value || '', center: c, type: 'event', rsvp: rs });
      var n = 0;
      if (rs) { S.rsvps[id] = {}; S.families.forEach(function (f) { if (f.status === 'active' && (c === 'all' || f.center === c)) { S.rsvps[id][f.id] = 'pending'; n++; } }); }
      else n = S.families.filter(function (f) { return f.status === 'active' && (c === 'all' || f.center === c); }).length;
      UI.calMonth = date.slice(0, 7); UI.calSel = date; if (rs) UI.evSel = id;
      addLog('Event <b>' + esc(title) + '</b> created, invites sent to ' + n + ' families', 'retention/birthdays-events');
      save(); refresh(); toast('Invites sent to ' + n + ' families');
    },

    remindAll: function () {
      var list = actives().filter(function (f) { return f.reStage === 'not-asked' || f.reStage === 'reminded'; });
      var prev = list.map(function (f) { return [f, setStage(f, 'reminded', true)]; });
      var n = list.length;
      addLog('Re-enrollment reminders sent to <b>' + n + ' families</b>', 'retention/re-enrollment');
      save(); refresh();
      toast('Reminders sent to ' + n + ' families', function () { prev.forEach(function (p) { p[0].reStage = p[1].s; p[0].reReminders = p[1].n; p[0].reLast = p[1].l; }); S.comms.splice(0, n); save(); refresh(); });
      setTimeout(function () { var f = list.filter(function (x) { return x.reStage === 'reminded'; })[0]; if (f && parse().base === 'retention/re-enrollment') { setStage(f, 'confirmed'); save(); refresh(); toast(esc(names(f)) + ' just signed the form'); } }, 3500);
    },
    reRemind: function (el) { var f = fam(el.dataset.id); setStage(f, 'reminded'); save(); refresh(); toast('Reminder sent to ' + esc(f.parent) + ' (' + plural(f.reReminders, 'reminder') + ' so far)'); },
    reConfirm: function (el) { var f = fam(el.dataset.id); var p = setStage(f, 'confirmed'); save(); refresh(); toast(esc(names(f)) + ' confirmed for fall', function () { f.reStage = p.s; f.reLast = p.l; S.comms.shift(); save(); refresh(); }); },
    reBack: function (el) { var f = fam(el.dataset.id); f.reStage = 'not-asked'; save(); refresh(); },
    reDecline: function (el) {
      var f = fam(el.dataset.id);
      openModal(names(f) + ' won\'t re-enroll', '<label class="f">Why?<select class="inp" id="decWhy"><option>Starting kindergarten</option><option>Moving away</option><option>Cost</option><option>Schedule doesn\'t work</option><option>Unhappy with something</option><option>Other</option></select></label><label class="f" style="flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="decWb" checked> Add them to Parent Reactivation when they leave</label><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="decSave" data-id="' + f.id + '">Mark declined</button></div>');
    },
    decSave: function (el) { var f = fam(el.dataset.id); f.reNote = 'Declined: ' + $('#decWhy').value + ($('#decWb').checked ? '. On the win-back list.' : ''); setStage(f, 'declined'); save(); closeModal(); refresh(); toast(esc(names(f)) + ' marked declined'); },

    absTab: function (el) { UI.absTab = el.dataset.v; refresh(); },
    absText: function (el) {
      var a = S.absences.filter(function (x) { return x.id === el.dataset.id; })[0], k = kid(a.cid), em = el.dataset.email;
      var msg = fill(S.smsRules.filter(function (r) { return r.id === 'absence'; })[0].template, k.f, { child_first: k.c.name, teacher: teacher(k) });
      var t = new Date();
      a.steps.push({ t: (t.getHours() % 12 || 12) + ':' + pad(t.getMinutes()), text: (em ? 'Email' : 'Text') + ' sent by Dana' });
      a.escalateIn = 45; a.escAt = Date.now() + 45 * 60000;
      addComm(k.f.id, em ? 'email' : 'sms', 'out', 'Absence check-in', msg, 'Dana Whitfield', 'Delivered');
      addLog('Absence check-in sent to <b>' + esc(names(k.f)) + '</b> (' + esc(k.c.name) + ')', 'retention/absence-follow-up');
      save(); refresh(); toast((em ? 'Email' : 'Text') + ' sent to ' + esc(k.f.parent) + '. You\'ll get a call task in 45 min if there\'s no reply');
      setTimeout(function () {
        if (a.state !== 'open' || parse().base !== 'retention/absence-follow-up') return;
        a.state = 'resolved'; a.reason = 'Running late'; a.steps.push({ t: 'now', text: k.f.parent + ' replied: "Running late, here by 10!"' });
        addComm(k.f.id, em ? 'email' : 'sms', 'in', 'Reply from ' + k.f.parent, 'Running late, here by 10!', k.f.parent + ' ' + k.f.last, 'Replied');
        save(); refresh(); toast(esc(k.f.parent) + ' replied: running late. Resolved');
      }, 4000);
    },
    absCall: function (el) {
      var a = S.absences.filter(function (x) { return x.id === el.dataset.id; })[0], k = kid(a.cid);
      openModal('Call ' + k.f.parent + ' · ' + k.f.phone, '<label class="f">Outcome<select class="inp" id="acOut"><option>Talked</option><option>Left voicemail</option><option>No answer</option></select></label><label class="f">Reason (if you found out)<select class="inp" id="acWhy"><option value="">Still unknown</option><option>Sick</option><option>Appointment</option><option>Vacation</option><option>Family day</option><option>Running late</option></select></label><label class="f">Note<textarea class="inp" id="acNote" rows="3" placeholder="e.g. Liam has a cough; back tomorrow."></textarea></label><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="acSave" data-id="' + a.id + '">Save call</button></div>');
    },
    acSave: function (el) {
      var a = S.absences.filter(function (x) { return x.id === el.dataset.id; })[0], k = kid(a.cid), why = $('#acWhy').value;
      addComm(k.f.id, 'call', 'out', 'Absence call to ' + k.f.parent, $('#acNote').value || (why ? 'Reason: ' + why : 'No reason yet.'), 'Dana Whitfield', $('#acOut').value);
      a.steps.push({ t: 'now', text: 'Call: ' + $('#acOut').value.toLowerCase() });
      if (why) { a.state = 'resolved'; a.reason = why; }
      save(); closeModal(); refresh(); toast(why ? k.c.name + ' marked: ' + why : 'Call logged');
    },
    absReopen: function (el) { var a = S.absences.filter(function (x) { return x.id === el.dataset.id; })[0]; a.state = 'open'; a.reason = ''; save(); refresh(); },
    streakCheck: function (el) {
      var k = kid(el.dataset.id);
      openModal('Check in with ' + k.f.parent, '<p class="small muted">A caring note, not a warning. Sent from Dana, so replies come to you.</p><textarea class="inp" id="stText" rows="5">Hi ' + esc(k.f.parent) + ', it\'s Dana from Kitebrook. We\'ve missed ' + esc(k.c.name) + ' a few days lately and just wanted to check everything is OK at home. If the schedule isn\'t working anymore, we\'re happy to look at other days. No pressure at all.</textarea><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="stSend" data-id="' + k.c.id + '">Send ' + (k.f.smsOptIn ? 'text' : 'email') + '</button></div>');
    },
    stSend: function (el) {
      var k = kid(el.dataset.id), s = streakOf(k.c.id);
      addComm(k.f.id, k.f.smsOptIn ? 'sms' : 'email', 'out', 'Check-in from Dana', $('#stText').value, 'Dana Whitfield', 'Delivered');
      s.checked = isoOf(today0());
      addLog('Absence-streak check-in sent to <b>' + esc(names(k.f)) + '</b>', 'retention/absence-follow-up');
      save(); closeModal(); refresh(); toast('Check-in sent to ' + esc(k.f.parent));
    },

    segLoad: function (el) { var s = S.segments.filter(function (x) { return x.id === el.dataset.id; })[0]; UI.segActive = s.id; UI.segRules = JSON.parse(JSON.stringify(s.rules)); UI.segMode = 'all'; refresh(); },
    segMode: function (el) { UI.segMode = el.dataset.v; refresh(); },
    segAdd: function () { UI.segRules.push({ f: 'center', op: 'is', v: 'cary' }); UI.segActive = null; refresh(); },
    segDel: function (el) { UI.segRules.splice(+el.dataset.i, 1); UI.segActive = null; refresh(); },
    segSave: function () {
      openModal('Save this segment', '<label class="f">Name<input class="inp" id="segName" placeholder="e.g. Toddler families at Apex"></label><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="segSaveGo">Save</button></div>');
    },
    segSaveGo: function () {
      var n = $('#segName').value.trim(); if (!n) { $('#segName').focus(); return; }
      var id = 'sg' + Date.now(); S.segments.push({ id: id, name: n, rules: JSON.parse(JSON.stringify(UI.segRules)) }); UI.segActive = id;
      save(); closeModal(); refresh(); toast('Segment "' + esc(n) + '" saved');
    },
    segMsg: function () {
      var m = segMatch(UI.segRules, UI.segMode);
      var sms = m.filter(function (f) { return f.smsOptIn; }).length, em = m.filter(function (f) { return f.emailOk; }).length;
      openModal('Message ' + plural(m.length, 'family', 'families'), '<div class="seg" role="group"><button data-act="smCh" data-v="sms" aria-pressed="true">Text · ' + sms + ' reachable</button><button data-act="smCh" data-v="email" aria-pressed="false">Email · ' + em + ' reachable</button></div><textarea class="inp" id="smText" rows="5">Hi {parent_first}, a quick note from Kitebrook just for you: </textarea><div class="merge">' + ['parent_first', 'child_first', 'room', 'center'].map(function (t) { return '<button data-act="smMerge" data-tag="{' + t + '}">{' + t + '}</button>'; }).join('') + '</div><p class="small muted">Families who opted out or whose email bounces are skipped automatically. Merge tags fill in per family.</p><div class="row" style="justify-content:flex-end"><button class="btn btn--ghost" data-act="closeModal">Cancel</button><button class="btn btn--p" data-act="smSend">Send</button></div>');
      UI.smCh = 'sms';
    },
    smCh: function (el) { UI.smCh = el.dataset.v; $$('[data-act="smCh"]').forEach(function (b) { b.setAttribute('aria-pressed', b === el); }); },
    smMerge: function (el) { insertAt($('#smText'), el.dataset.tag); },
    smSend: function () {
      var m = segMatch(UI.segRules, UI.segMode), t = $('#smText').value, n = 0;
      m.forEach(function (f) { if (UI.smCh === 'sms' ? f.smsOptIn : f.emailOk) { addComm(f.id, UI.smCh, 'out', 'Segment message', fill(t, f), 'Dana Whitfield', 'Delivered'); n++; } });
      addLog((UI.smCh === 'sms' ? 'Text' : 'Email') + ' sent to <b>' + n + ' families</b> in a segment', 'retention/segmentation');
      save(); closeModal(); refresh(); toast('Sent to ' + n + ' families' + (m.length - n ? ', ' + (m.length - n) + ' skipped (opted out or bouncing)' : ''));
    },

    revAsk: function (el) { askReview([fam(el.dataset.id)], el.dataset.ch); },
    revAskAll: function () {
      var q = S.families.filter(function (f) { return revEligible(f) && f.reviewStage === 'none' && (!ruleOn('recent') || !f.reviewAsked || dd(f.reviewAsked) < -180); });
      askReview(q);
    },
    revReply: function (el) { UI.revOpen = el.dataset.id; refresh(); var t = $('#revText'); if (t) t.focus(); },
    revCancel: function () { UI.revOpen = null; refresh(); },
    revPost: function (el) { var r = S.reviews.filter(function (x) { return x.id === el.dataset.id; })[0]; r.reply = $('#revText').value.trim(); UI.revOpen = null; addLog('Replied to <b>' + esc(r.who) + '</b>\'s ' + r.site + ' review', 'retention/review-requests'); save(); refresh(); toast('Reply posted on ' + r.site + ' (demo)'); },

    wbOne: function (el) { UI.lapSel = {}; UI.lapSel[el.dataset.id] = true; ACT.wbStart(); },
    wbStart: function () {
      var ids = Object.keys(UI.lapSel).filter(function (k) { return UI.lapSel[k]; });
      if (!ids.length) return;
      ids.forEach(function (id) { var f = fam(id); f.winback = 'step1'; addComm(f.id, f.emailOk ? 'email' : 'sms', 'out', 'We\'d love to have you back', f.aiDraft, 'Dana Whitfield', 'Delivered'); });
      addLog('Win-back started for <b>' + plural(ids.length, 'family', 'families') + '</b>', 'retention/reactivation');
      UI.lapSel = {}; save(); refresh(); toast('Win-back started for ' + plural(ids.length, 'family', 'families') + '. Step 2 goes out in ' + S.campaign[1].day + ' days');
      var f0 = fam(ids[0]);
      setTimeout(function () { if (f0.winback === 'step1' && parse().base === 'retention/reactivation') { f0.winback = 'replied'; addComm(f0.id, 'email', 'in', 'Re: We\'d love to have you back', 'This is good timing actually. Can we come by next week?', f0.parent + ' ' + f0.last, 'Replied'); save(); refresh(); toast(esc(f0.parent) + ' replied: "Can we come by next week?"'); } }, 4500);
    },
    wbAdv: function (el) {
      var f = fam(el.dataset.id), nx = { step1: 'replied', step2: 'replied', replied: 'toured', toured: 'back' }[f.winback];
      f.winback = nx;
      if (nx === 'back') { addLog('<b>' + esc(names(f)) + '</b> re-enrolled: +' + money(f.lastTuition * 12) + '/yr', 'retention/reactivation'); toast(esc(names(f)) + ' are back! +' + money(f.lastTuition * 12) + ' a year'); }
      else toast(nx === 'toured' ? 'Visit booked for ' + esc(f.parent) : esc(f.parent) + ' marked as replied');
      save(); refresh();
    },
    wbSave: function () { save(); toast('Campaign steps saved'); },

    saveSettings: function () { toast('Settings saved (demo)'); },
    export: function () { var b = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kitebrook-demo-data.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); },

    tourNext: function () { tourGo(UI.tour + 1); },
    tourPrev: function () { tourGo(UI.tour - 1); },
    tourEnd: endTour,
    markRead: function () { S.notes.forEach(function (n) { n.unread = false; }); save(); updateBell(); renderBell(); }
  };
  function askReview(list, forceCh) {
    var n = 0;
    list.forEach(function (f) {
      var ch = forceCh || (f.prefers === 'Email' && f.emailOk ? 'email' : f.smsOptIn ? 'sms' : 'email');
      f.reviewStage = 'asked'; f.reviewAsked = isoOf(today0()); n++;
      addComm(f.id, ch, 'out', 'Review request', fill('Hi {parent_first}, would you tell other parents what Kitebrook is really like? It takes 30 seconds: ' + B.reviewLink, f), 'Automation', 'Delivered');
    });
    addLog('Review requests sent to <b>' + plural(n, 'family', 'families') + '</b>', 'retention/review-requests');
    save(); refresh(); toast('Review request sent to ' + plural(n, 'family', 'families'));
    var f0 = list[0];
    setTimeout(function () { if (f0 && f0.reviewStage === 'asked' && parse().base === 'retention/review-requests') { f0.reviewStage = 'clicked'; save(); refresh(); toast(esc(f0.parent + ' ' + f0.last) + ' opened the review link'); } }, 3000);
  }
  function insertAt(t, s) {
    if (!t) return;
    var a = t.selectionStart != null ? t.selectionStart : t.value.length, b = t.selectionEnd != null ? t.selectionEnd : a;
    t.value = t.value.slice(0, a) + s + t.value.slice(b); t.focus(); t.selectionStart = t.selectionEnd = a + s.length;
  }

  /* ================= Input / change handlers ================= */
  var INP = {
    listQ: function (el) { UI.listQ = el.value; $('#plist').innerHTML = commListHtml(UI.curFam); },
    commQ: function (el) { UI.commQ = el.value; $('#timeline').innerHTML = timelineHtml(fam(UI.curFam)); },
    compText: updateCompCount,
    progQ: function (el) { UI.progQ = el.value; var pos = el.selectionStart; refresh(); var n = $('[data-in="progQ"]'); n.focus(); n.selectionStart = n.selectionEnd = pos; },
    smsTpl: updateSms,
    emailF: function (el) { var t = S.emailTemplates.filter(function (x) { return x.id === UI.emailTpl; })[0]; t[el.dataset.k] = el.value; UI.lastField = el; updateMail(); },
    segV: function (el) { UI.segRules[+el.dataset.i].v = el.value; UI.segActive = null; refreshSeg(); },
    wbDay: function (el) { S.campaign[+el.dataset.i].day = Math.max(0, +el.value || 0); },
    wbText: function (el) { S.campaign[+el.dataset.i].text = el.value; }
  };
  var CHG = {
    compTpl: function (el) { $('#compText').value = fill(TEMPLATES[el.value].text, fam(UI.curFam)); updateCompCount(); },
    ruleOn: function (el) {
      var r = S.smsRules.filter(function (x) { return x.id === el.dataset.id; })[0]; r.on = el.checked;
      addLog('Automation ' + (r.on ? 'resumed' : 'paused') + ': <b>' + r.when.replace(/<[^>]+>/g, '') + '</b>', 'retention/sms-reminders');
      save(); refresh(); toast(r.on ? 'Rule is running again' : 'Rule paused. Nothing will send until you turn it back on');
    },
    smsSample: function (el) { UI.smsSample = el.value; refresh(); },
    emailOn: function (el) { var t = S.emailTemplates.filter(function (x) { return x.id === el.dataset.id; })[0]; t.on = el.checked; save(); refresh(); toast(t.name + (t.on ? ' is on' : ' is paused')); },
    emailSample: function (el) { UI.emailSample = el.value; updateMail(); },
    bdayOn: function (el) { S.birthdayAuto[el.dataset.id] = el.checked; save(); refresh(); var k = kid(el.dataset.id); toast('Birthday text for ' + k.c.name + (el.checked ? ' is on' : ' is off')); },
    absReason: function (el) { if (!el.value) return; var a = S.absences.filter(function (x) { return x.id === el.dataset.id; })[0]; a.state = 'resolved'; a.reason = el.value; save(); refresh(); var k = kid(a.cid); toast(k.c.name + ': ' + el.value + '. The teacher has been told', function () { a.state = 'open'; a.reason = ''; save(); refresh(); }); },
    segF: function (el) { var i = +el.dataset.i, F = FIELDS[el.value]; UI.segRules[i] = { f: el.value, op: F.ops[0], v: F.num ? '' : F.vals[0][0] }; UI.segActive = null; refresh(); },
    segOp: function (el) { UI.segRules[+el.dataset.i].op = el.value; UI.segActive = null; refreshSeg(); },
    segV: function (el) { UI.segRules[+el.dataset.i].v = el.value; UI.segActive = null; refreshSeg(); },
    revRule: function (el) { S.reviewRules.filter(function (r) { return r.id === el.dataset.id; })[0].on = el.checked; save(); refresh(); },
    lapSel: function (el) { UI.lapSel[el.dataset.id] = el.checked; refresh(); },
    lapAll: function (el) { S.families.forEach(function (f) { if (f.status === 'lapsed' && f.winback === 'none' && inCenter(f)) UI.lapSel[f.id] = el.checked; }); refresh(); },
    wbCh: function (el) { S.campaign[+el.dataset.i].ch = el.value; }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (el && ACT[el.dataset.act]) {
      if (el.tagName === 'A' && el.dataset.act !== 'smsPickGo') e.preventDefault();
      if (el.disabled) return;
      ACT[el.dataset.act](el, e);
      return;
    }
    if (!e.target.closest('.pop, #bellBtn, #meBtn, .search')) closePops();
    if (e.target.id === 'modal') closeModal();
    if (e.target.id === 'scrim') closeSide();
  });
  document.addEventListener('input', function (e) { var el = e.target.closest('[data-in]'); if (el && INP[el.dataset.in]) INP[el.dataset.in](el, e); });
  document.addEventListener('change', function (e) { var el = e.target.closest('[data-ch]'); if (el && CHG[el.dataset.ch]) CHG[el.dataset.ch](el, e); });
  document.addEventListener('focusin', function (e) { if (e.target.matches('[data-in="emailF"]')) UI.lastField = e.target; });

  /* Drag & drop on the re-enrollment board */
  var dragId = null;
  document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.kb__card'); if (!c) return; dragId = c.dataset.id; c.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) { /* old browsers */ } });
  document.addEventListener('dragend', function () { $$('.kb__card.is-drag').forEach(function (c) { c.classList.remove('is-drag'); }); $$('.kb__col.is-over').forEach(function (c) { c.classList.remove('is-over'); }); });
  document.addEventListener('dragover', function (e) { var col = e.target.closest && e.target.closest('.kb__col'); if (!col || !dragId) return; e.preventDefault(); $$('.kb__col.is-over').forEach(function (c) { if (c !== col) c.classList.remove('is-over'); }); col.classList.add('is-over'); });
  document.addEventListener('drop', function (e) {
    var col = e.target.closest && e.target.closest('.kb__col'); if (!col || !dragId) return;
    e.preventDefault();
    var f = fam(dragId), to = col.dataset.stage; dragId = null;
    if (!f || f.reStage === to) { refresh(); return; }
    if (to === 'declined') { refresh(); ACT.reDecline({ dataset: { id: f.id } }); return; }
    setStage(f, to); save(); refresh();
    toast(esc(names(f)) + ' → ' + STAGES.filter(function (s) { return s[0] === to; })[0][1] + (to === 'reminded' ? '. Reminder sent' : ''));
  });

  /* ================= Search, bell, menus ================= */
  function closePops() { ['#bellPop', '#mePop', '#qOut'].forEach(function (s) { $(s).hidden = true; }); $('#bellBtn').setAttribute('aria-expanded', 'false'); $('#meBtn').setAttribute('aria-expanded', 'false'); }
  function searchResults(q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    var out = [];
    S.families.forEach(function (f) {
      if ((names(f) + ' ' + f.phone + ' ' + f.email).toLowerCase().indexOf(q) >= 0) out.push({ href: '#/retention/communication-history/' + f.id, html: favF(f, 'av--sm') + '<span><b>' + esc(names(f)) + '</b><small>' + (f.status === 'active' ? 'Family · ' : 'Left · ') + center(f.center).name + ' · ' + esc(f.phone) + '</small></span>' });
      f.children.forEach(function (c) { if (f.status === 'active' && (c.name + ' ' + f.last).toLowerCase().indexOf(q) >= 0) out.push({ href: '#/retention/child-progress/' + c.id, html: av(c.name[0] + f.last[0], c.id, 'av--sm') + '<span><b>' + esc(c.name + ' ' + f.last) + '</b><small>Child · ' + roomName(D.roomOf(c.dob)) + ' · ' + ageStr(c.dob) + '</small></span>' }); });
    });
    return out.slice(0, 8);
  }
  $('#q').addEventListener('input', function () {
    var r = searchResults(this.value), box = $('#qOut');
    box.hidden = !this.value.trim();
    box.innerHTML = r.length ? r.map(function (x) { return '<a class="pop__item" href="' + x.href + '">' + x.html + '</a>'; }).join('') : '<p class="pop__item muted">No family or child called "' + esc(this.value) + '"</p>';
  });
  $('#q').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var a = $('#qOut a'); if (a) { location.hash = a.getAttribute('href'); this.value = ''; closePops(); } }
    if (e.key === 'Escape') { this.value = ''; closePops(); this.blur(); }
  });
  $('#qOut').addEventListener('click', function (e) { if (e.target.closest('a')) { $('#q').value = ''; closePops(); } });
  function updateBell() { var n = S.notes.filter(function (x) { return x.unread; }).length; var b = $('#bellN'); b.hidden = !n; b.textContent = n; }
  function renderBell() {
    $('#bellPop').innerHTML = '<div class="pop__head"><b>From your automations</b><button class="link small" data-act="markRead">Mark all read</button></div>' +
      S.notes.map(function (n) { return '<a class="pop__item" href="#/' + n.route + '" data-note="' + n.id + '"><span class="' + (n.unread ? 'dot-unread' : 'dot-read') + '"></span><span>' + esc(n.text) + '</span></a>'; }).join('');
  }
  $('#bellBtn').addEventListener('click', function (e) { e.stopPropagation(); var p = $('#bellPop'), o = p.hidden; closePops(); if (o) { renderBell(); p.hidden = false; this.setAttribute('aria-expanded', 'true'); } });
  $('#bellPop').addEventListener('click', function (e) { var a = e.target.closest('[data-note]'); if (!a) return; var n = S.notes.filter(function (x) { return x.id === a.dataset.note; })[0]; n.unread = false; save(); closePops(); });
  $('#meBtn').addEventListener('click', function (e) { e.stopPropagation(); var p = $('#mePop'), o = p.hidden; closePops(); if (o) { p.hidden = false; this.setAttribute('aria-expanded', 'true'); } });
  $('#centerPick').value = UI.center;
  $('#centerPick').addEventListener('change', function () { UI.center = this.value; localStorage.setItem(KEY + '-center', UI.center); UI.segRules = UI.segRules; refresh(); toast('Showing ' + (UI.center === 'all' ? 'both centers' : center(UI.center).full)); });
  function closeSide() { $('#side').classList.remove('is-open'); $('#scrim').hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); }
  $('#menuBtn').addEventListener('click', function () { var s = $('#side'), o = !s.classList.contains('is-open'); s.classList.toggle('is-open', o); $('#scrim').hidden = !o; this.setAttribute('aria-expanded', String(o)); });

  /* ================= Guided tour ================= */
  var TOUR = [
    { r: '', t: 'Your retention desk', p: 'Every morning starts here: who needs a call, which families are at risk of leaving, and what the automations already handled overnight. Ten features, one screen each. Let\'s walk through them.', sel: '#kpis' },
    { r: 'retention/communication-history/F12', n: 1, p: 'Every text, email, call and drop-off chat with a family in one timeline. Before Dana calls Brittany back about that late fee, she can read the whole story in ten seconds.', sel: '#profile' },
    { r: 'retention/child-progress/F01c1', n: 2, p: 'Teachers tap a milestone as they see it. One click turns the month into a warm, specific note for the parents, and in the demo data, families who get those notes re-enroll at 94%.', sel: '#domains' },
    { r: 'retention/sms-reminders', n: 3, p: 'Rules read like sentences. Tuition, absences, closures, birthdays: set them once and they run every day. The live counter stops a text from quietly splitting into three paid segments.', sel: '#rules' },
    { r: 'retention/email-reminders', n: 4, p: 'Edit on the left, see exactly what parents see on the right, on a laptop or a phone. Open and click rates show which emails families actually read.', sel: '#mailprev' },
    { r: 'retention/birthdays-events', n: 5, p: 'Birthdays go out at 7:30 AM, signed by the child\'s own teacher. Events get RSVPs and a reminder text the evening before, so the sing-along isn\'t half empty.', sel: '#cal' },
    { r: 'retention/re-enrollment', n: 6, p: 'Drag families across the board, or remind everyone at once. The header shows how much tuition is still unconfirmed, so you know exactly who to call this week.', sel: '#kanban' },
    { r: 'retention/absence-follow-up', n: 7, p: 'When a child isn\'t signed in, the family gets a kind text within 30 minutes, and the director gets a call task if nobody answers. Streaks flag families who are quietly drifting away.', sel: '#streaks' },
    { r: 'retention/segmentation', n: 8, p: 'Build any group in a few clicks (kindergarten-bound, Spanish-speaking, late payers) and message just them. The count updates as you change a condition.', sel: '#segBuilder' },
    { r: 'retention/review-requests', n: 9, p: 'Every eligible family is asked for an honest review at a good moment, by text or email. Replies to reviews start from an AI draft you edit before posting.', sel: '#funnel' },
    { r: 'retention/reactivation', n: 10, p: 'Families who left, sorted by how likely they are to come back now: an earlier opening, a younger sibling, a cheaper plan. A three-step win-back does the asking.', sel: '#lapsed' },
    { r: '', t: 'That\'s all ten', p: 'Everything here is demo data, saved in this browser. Try it yourself: send a reminder, drag a family on the board, reply to a review. Reset demo data is in the menu under Dana\'s name.', sel: '#queue' }
  ];
  function startTour() { UI.tour = 0; tourGo(0); }
  function tourGo(i) {
    if (i < 0) return;
    if (i >= TOUR.length) { endTour(); return; }
    UI.tour = i;
    var s = TOUR[i];
    var target = '#/' + s.r;
    if (location.hash !== target && !(s.r === '' && (location.hash === '' || location.hash === '#/'))) location.hash = target; else { route(); }
    renderTour();
  }
  function renderTour() {
    var i = UI.tour, s = TOUR[i], f = s.n ? FEATURES[s.n - 1] : null;
    var el = $('#tour'); el.hidden = false;
    el.innerHTML = '<span class="tour__n">' + (f ? 'Feature ' + s.n + ' of 10' : i === 0 ? 'Welcome' : 'Done') + '</span><h2 id="tourTitle">' + esc(f ? f.label : s.t) + '</h2><p>' + esc(s.p) + '</p>' +
      '<div class="tour__prog" aria-hidden="true">' + TOUR.map(function (x, j) { return '<i class="' + (j <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="tour__acts"><button class="tour__skip" data-act="tourEnd">' + (i === TOUR.length - 1 ? 'Close' : 'Skip tour') + '</button><span class="small" style="color:#AEB9B4">' + (i + 1) + ' of ' + TOUR.length + '</span>' + (i ? '<button class="btn btn--sm" data-act="tourPrev">Back</button>' : '') + '<button class="btn btn--sm btn--p" data-act="tourNext">' + (i === TOUR.length - 1 ? 'Finish' : 'Next') + '</button></div><div class="tour__keys">← → to move · Esc to close</div>';
  }
  function highlightTour() {
    $$('.tour-focus').forEach(function (x) { x.classList.remove('tour-focus'); });
    var s = TOUR[UI.tour]; if (!s) return;
    var t = $(s.sel);
    if (t) { t.classList.add('tour-focus'); var r = t.getBoundingClientRect(); if (r.top < 70 || r.top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + r.top - 90, behavior: 'smooth' }); }
  }
  function endTour() { UI.tour = -1; $('#tour').hidden = true; $$('.tour-focus').forEach(function (x) { x.classList.remove('tour-focus'); }); }

  document.addEventListener('keydown', function (e) {
    var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === 'Escape') { if (!$('#modal').hidden) { closeModal(); return; } if (UI.tour >= 0) { endTour(); return; } closePops(); closeSide(); }
    if (typing) return;
    if (UI.tour >= 0 && e.key === 'ArrowRight') { e.preventDefault(); tourGo(UI.tour + 1); }
    if (UI.tour >= 0 && e.key === 'ArrowLeft') { e.preventDefault(); tourGo(UI.tour - 1); }
    if (e.key === '/' && UI.tour < 0) { e.preventDefault(); $('#q').focus(); }
  });

  /* ================= Tooltips ================= */
  var tip = $('#tip');
  function showTip(el, x, y) { tip.textContent = el.getAttribute('data-tip'); tip.hidden = false; var w = tip.offsetWidth; tip.style.left = Math.min(window.innerWidth - w - 8, x + 12) + 'px'; tip.style.top = (y + 16) + 'px'; }
  document.addEventListener('mousemove', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else tip.hidden = true; });
  document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el) { var r = el.getBoundingClientRect(); showTip(el, r.left, r.bottom - 10); } });
  document.addEventListener('focusout', function () { tip.hidden = true; });

  window.addEventListener('hashchange', function () { route(); });
  route();
  save();
})();
