(() => {
  const $ = (id) => document.getElementById(id);
  const CDN = 'https://cdn.discordapp.com';
  const BADGES = {
    staff: ['5e74e9b61934fc1f67c65515d1f7e60d', 'Discord Staff'],
    partner: ['3f9748e53446a137a052f3454e2de41e', 'Partnered Server Owner'],
    hypesquad: ['bf01d1073931f921909045f3a39fd264', 'HypeSquad Events'],
    bug_hunter_1: ['2717692c7dca7289b35297368a940dd0', 'Discord Bug Hunter'],
    bug_hunter_2: ['848f79194d4be5ff5f81505cbd0ce1e6', 'Discord Bug Hunter'],
    hypesquad_bravery: ['8a88d63823d8a71cd5e390baa45efa02', 'HypeSquad Bravery'],
    hypesquad_brilliance: ['011940fd013da3f7fb926e4a1cd2e618', 'HypeSquad Brilliance'],
    hypesquad_balance: ['3aa41de486fa12454c3761e8e223442e', 'HypeSquad Balance'],
    early_supporter: ['7060786766c9c840eb3019e725d2b358', 'Early Supporter'],
    verified_developer: ['6df5892e0f35b051f8b61eace34f4967', 'Early Verified Bot Developer'],
    certified_moderator: ['fee1624003e2fee35cb398e125dc479b', 'Moderator Programs Alumni'],
    active_developer: ['6bdc42827a38498929a4920da12695d9', 'Active Developer'],
    nitro: ['2ba85e8026a8614b640c2837bcdfe21b', 'Nitro Subscriber'],
  };

  let cfg, dc, timer;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const avatarUrl = (d, size = 256) => d.avatar
    ? `${CDN}/avatars/${d.id}/${d.avatar}.${d.avatar.startsWith('a_') ? 'gif' : 'png'}?size=${size}`
    : `${CDN}/embed/avatars/${Number((BigInt(d.id) >> 22n) % 6n)}.png`;
  const decoUrl = (a) => `${CDN}/avatar-decoration-presets/${a}.png?size=160&passthrough=true`;

  const C = window.SYV_CONFIG;
  const FLAGS = { 0:'staff',1:'partner',2:'hypesquad',3:'bug_hunter_1',6:'hypesquad_bravery',7:'hypesquad_brilliance',8:'hypesquad_balance',9:'early_supporter',14:'bug_hunter_2',17:'verified_developer',18:'certified_moderator',22:'active_developer' };
  const getJSON = async (url, opts) => { const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); return r.json(); };

  async function init() {
    cfg = { accounts: C.accounts, settings: C.discord };
    $('igLink').href = C.accounts.instagram.url;
    $('ttLink').href = C.accounts.tiktok.url;
    $('dcMessage').href = `https://discord.com/users/${C.accounts.discord.userId}`;
    $('rbOpen').href = C.accounts.roblox.url;
    setupMusic();
    await loadDiscord();
    setInterval(loadDiscord, 30000);
  }

  // Discord data straight from Lanyard (public, CORS-enabled, no key needed)
  // Full profile (banner, banner color, real badge list, bio) from public, key-free profile APIs.
  // Tried in order; anything missing falls back to config.js. Refreshed every 5 minutes.
  let profile = null, profileAt = 0;
  async function loadProfile(id) {
    if (profile && Date.now() - profileAt < 300000) return profile;
    const p = {};
    try {
      const j = await getJSON(`https://dcdn.dstn.to/profile/${id}`);
      const u = j.user || {}, up = j.user_profile || {};
      p.banner = u.banner || up.banner || null;
      p.color = up.accent_color ?? u.accent_color ?? u.banner_color ?? up.theme_colors?.[0] ?? null;
      p.bio = up.bio || u.bio || '';
      p.pronouns = up.pronouns || '';
      if (Array.isArray(j.badges)) p.badges = j.badges.map((b) => ({ icon: `${CDN}/badge-icons/${b.icon}.png`, title: b.description, link: b.link }));
    } catch {}
    try {   // works without joining any server: name, username, avatar, decoration, banner color, flags
      const j = await getJSON(`https://japi.rest/discord/v1/user/${id}`);
      const d = j.data || {};
      p.username = d.username; p.displayName = d.global_name || d.username;
      p.avatar = d.avatar; p.decoration = d.avatar_decoration_data?.asset || null;
      p.banner ??= d.banner || null;
      if (p.color == null) p.color = d.banner_color || d.accent_color || null;
      p.flags = d.public_flags;
    } catch {}
    if (typeof p.color === 'number') p.color = '#' + p.color.toString(16).padStart(6, '0');
    profile = p; profileAt = Date.now();
    return p;
  }

  async function loadDiscord() {
    const id = C.accounts.discord.userId;
    const base = {
      id, memberSince: new Date(Number((BigInt(id) >> 22n) + 1420070400000n)).toISOString(),
      displayName: C.discord.fallbackDisplayName, username: C.discord.fallbackUsername,
      activities: [], badges: [...(C.discord.badges || [])],
    };
    try {
      const l = await getJSON(`https://api.lanyard.rest/v1/users/${id}`);
      if (l.success) {
        const d = l.data, u = d.discord_user;
        Object.assign(base, {
          username: u.username, displayName: u.global_name || u.display_name || u.username,
          avatar: u.avatar, decoration: u.avatar_decoration_data?.asset || null,
          status: d.discord_status, activities: d.activities || [], spotify: d.spotify || null,
        });
        if (u.public_flags) for (const [bit, n] of Object.entries(FLAGS)) if (u.public_flags & (1 << bit) && !base.badges.includes(n)) base.badges.push(n);
        if (u.avatar?.startsWith('a_')) base.nitro = true;
      }
    } catch {}
    const pr = await loadProfile(id);
    if (!base.avatar) Object.assign(base, {               // Lanyard unavailable -> use profile data
      username: pr.username || base.username, displayName: pr.displayName || base.displayName,
      avatar: pr.avatar, decoration: pr.decoration,
    });
    Object.assign(base, { banner: pr.banner, bannerColor: pr.color, bio: pr.bio, pronouns: pr.pronouns, badgeList: pr.badges });
    if (pr.flags) for (const [bit, n] of Object.entries(FLAGS)) if (pr.flags & (1 << bit) && !base.badges.includes(n)) base.badges.push(n);
    trackActivities(base.activities, base.spotify);
    dc = base;
    $('dockAvatar').src = avatarUrl(dc, 128);
    setDeco($('dockDeco'), dc.decoration);
    paintStatus();
    if (!$('discordOverlay').hidden) renderDiscord();
  }

  function setupMusic() {
    const m = C.music || {}; if (!m.src) return;
    const btn = $('musicBtn'), audio = $('audio');
    audio.src = m.src; audio.volume = m.volume ?? 0.35;
    btn.hidden = false; if (m.title) btn.title = m.title;
    btn.onclick = () => (audio.paused ? audio.play() : audio.pause());
    audio.onplay = () => { btn.classList.add('playing'); btn.setAttribute('aria-label', 'Pause music'); };
    audio.onpause = () => { btn.classList.remove('playing'); btn.setAttribute('aria-label', 'Play music'); };
  }

  function setDeco(img, asset) {
    if (asset) { img.src = decoUrl(asset); img.hidden = false; } else img.hidden = true;
  }

  function renderDiscord() {
    const s = cfg.settings;
    const banner = $('dcBanner');
    if (dc.banner) {
      banner.style.backgroundImage = `url(${CDN}/banners/${dc.id}/${dc.banner}.${dc.banner.startsWith('a_') ? 'gif' : 'png'}?size=600)`;
    } else if (s.bannerImage) {
      banner.style.backgroundImage = `url("${encodeURI(s.bannerImage)}")`;
    } else banner.style.backgroundImage = '';
    banner.style.backgroundColor = dc.bannerColor || s.bannerColor || '#000';
    $('dcAvatar').src = avatarUrl(dc);
    setDeco($('dcDeco'), dc.decoration);
    paintStatus();
    $('dcDisplay').textContent = dc.displayName || 'Discord user';
    $('dcUser').textContent = dc.username || '';
    $('dcPronouns').textContent = dc.pronouns || s.pronouns || '';

    const b = $('dcBadges'); b.replaceChildren();
    const addBadge = (src, title, link) => {
      const img = el('img'); img.src = src; img.alt = title; img.title = title;
      if (link) { const a = el('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.append(img); b.append(a); } else b.append(img);
    };
    if (dc.badgeList?.length) dc.badgeList.forEach((x) => addBadge(x.icon, x.title, x.link));   // your real, visible badges
    else {
      const list = [...(dc.badges || [])];
      if (dc.nitro && !list.includes('nitro')) list.push('nitro');
      for (const k of list) { const m = BADGES[k]; if (m) addBadge(`${CDN}/badge-icons/${m[0]}.png`, m[1]); }
    }

    const about = dc.bio || s.aboutMe;
    $('dcAboutWrap').hidden = !about;
    $('dcAbout').textContent = about || '';
    $('dcSince').textContent = fmtDate(dc.memberSince);
    renderActivities();
  }

  const ICON = {
    pad: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 7h10a5 5 0 0 1 4.9 6l-.8 4a3 3 0 0 1-5.2 1.4L14.2 16H9.8l-1.7 2.4A3 3 0 0 1 2.9 17l-.8-4A5 5 0 0 1 7 7Zm0 3v1.2H5.8v1.6H7V14h1.6v-1.2h1.2v-1.6H8.6V10H7Zm9.5.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm-2 1.8a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/></svg>',
    head: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5a7 7 0 0 1 14 0h-2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9Z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    tv: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6v2h3v2H7v-2h3v-2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>',
  };
  const ago = (t) => {
    const s = Math.max(0, (Date.now() - new Date(t)) / 1000);
    if (s < 60) return 'just now';
    const u = [[31536000, 'y'], [2592000, 'mo'], [86400, 'd'], [3600, 'h'], [60, 'm']].find(([n]) => s >= n);
    return Math.floor(s / u[0]) + u[1] + ' ago';
  };
  // Discord's real status icons
  const STATUS = {
    online:  ['Online', '#23a55a', '<circle cx="8" cy="8" r="8" fill="#23a55a"/>'],
    idle:    ['Idle', '#f0b232', '<mask id="mI"><rect width="16" height="16" fill="#fff"/><circle cx="4" cy="4" r="6" fill="#000"/></mask><circle cx="8" cy="8" r="8" fill="#f0b232" mask="url(#mI)"/>'],
    dnd:     ['Do Not Disturb', '#f23f43', '<mask id="mD"><rect width="16" height="16" fill="#fff"/><rect x="3" y="6.5" width="10" height="3" rx="1.5" fill="#000"/></mask><circle cx="8" cy="8" r="8" fill="#f23f43" mask="url(#mD)"/>'],
    offline: ['Offline', '#80848e', '<mask id="mO"><rect width="16" height="16" fill="#fff"/><circle cx="8" cy="8" r="4" fill="#000"/></mask><circle cx="8" cy="8" r="8" fill="#80848e" mask="url(#mO)"/>'],
  };
  const statusSvg = (k) => `<svg viewBox="0 0 16 16">${STATUS[k][2].replace(/m([IDO])/g, 'm$1' + Math.random().toString(36).slice(2, 6))}</svg>`;
  function paintStatus() {
    // only show a status when Discord actually reported one (never guess "offline")
    const k = STATUS[dc?.status] ? dc.status : (STATUS[C.discord.fallbackStatus] ? C.discord.fallbackStatus : 'online');
    for (const id of ['dcStatus', 'dockStatus']) {
      const n = $(id); n.hidden = false;
      { n.innerHTML = statusSvg(k); n.title = STATUS[k][0]; n.setAttribute('aria-label', STATUS[k][0]); }
    }
  }
  const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Remembers every activity seen live: last time and which days, for real "time ago" and streaks.
  const LOG_KEY = 'syv_activity_log_v1';
  const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function readLog() { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || {}; } catch { return {}; } }
  function trackActivities(acts, spotify) {
    const log = readLog(), now = Date.now();
    for (const a of acts || []) {
      if (a.type === 4) continue;
      const k = slug(a.name), e = log[k] || { days: [] };
      e.name = a.name; e.type = a.type === 2 ? 'music' : a.type === 3 ? 'watch' : 'game'; e.lastActive = now;
      if (a.id === 'spotify:1' && spotify) { e.details = `${spotify.song} · ${spotify.artist}`; e.image = spotify.album_art_url; }
      else { e.details = [a.details, a.state].filter(Boolean).join(' · ') || e.details; e.appId = a.application_id; e.largeImage = a.assets?.large_image || e.largeImage; }
      const today = dayKey(now); if (!e.days.includes(today)) e.days = [...e.days, today].slice(-400);
      log[k] = e;
    }
    try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch {}
  }
  function streakOf(days = []) {
    const set = new Set(days); let n = 0; const d = new Date();
    if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);           // streak still alive if you played yesterday
    while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n >= 2 ? n : 0;
  }

  function activityCard({ name, sub, image, small, metaIcon, metaText, live, streak, bar }) {
    const card = el('div', live ? 'act playing' : 'act');
    const box = el('div', 'act-img');
    if (image) { const i = el('img', 'large'); i.src = image; i.alt = ''; box.append(i); }
    else box.append(el('div', 'act-ph', name.slice(0, 1)));
    if (small) { const i = el('img', 'small'); i.src = small; i.alt = ''; box.append(i); }
    const txt = el('div', 'act-txt');
    if (live) txt.append(el('div', 'act-live-tag', metaIcon === 'head' ? 'Listening now' : metaIcon === 'tv' ? 'Watching now' : 'Playing now'));
    txt.append(el('b', null, name));
    if (sub) txt.append(el('div', 'act-sub', sub));
    const meta = el('div', 'act-meta');
    const m1 = el('span', live ? 'live' : null); m1.innerHTML = ICON[metaIcon] || ICON.pad;
    const t = el('em'); t.style.fontStyle = 'normal'; t.textContent = metaText; m1.append(t); meta.append(m1);
    if (streak) { const m2 = el('span'); m2.innerHTML = ICON.bolt; m2.append(streak + 'x Streak'); meta.append(m2); }
    txt.append(meta);
    if (bar) txt.append(bar);
    card.append(box, txt);
    return { card, timeEl: t };
  }

  function renderActivities() {
    const wrap = $('dcActivities'); wrap.replaceChildren();
    clearInterval(timer);
    const ticks = [];
    const liveNames = new Set();
    const acts = (C.discord.showActivities ? dc.activities || [] : []).filter((a) => a.type !== 4);

    for (const a of acts) {
      liveNames.add(slug(a.name));
      const recent = { streak: streakOf(readLog()[slug(a.name)]?.days) };
      if (a.id === 'spotify:1' && dc.spotify) {
        const sp = dc.spotify, bar = el('div', 'bar'), fill = el('i'); bar.append(fill);
        const { card, timeEl } = activityCard({ name: 'Spotify', sub: `${sp.song} · ${sp.artist}`, image: sp.album_art_url, metaIcon: 'head', metaText: 'Listening on Spotify', live: true, streak: recent?.streak, bar });
        wrap.append(card);
        ticks.push(() => { fill.style.width = Math.min(100, ((Date.now() - sp.timestamps.start) / (sp.timestamps.end - sp.timestamps.start)) * 100) + '%'; });
        continue;
      }
      const asset = (k) => {
        const v = a.assets?.[k]; if (!v) return null;
        if (v.startsWith('mp:external/')) return `https://media.discordapp.net/external/${v.slice(12)}`;
        if (v.startsWith('mp:')) return `https://media.discordapp.net/${v.slice(3)}`;
        return `${CDN}/app-assets/${a.application_id}/${v}.png`;
      };
      const image = asset('large_image') || recent?.image || `https://cdn.simpleicons.org/${slug(a.name)}/c4c4cc`;
      const sub = [a.details, a.state].filter(Boolean).join(' · ');
      const verb = ['Playing', 'Streaming', 'Listening', 'Watching', '', 'Competing'][a.type] || 'Playing';
      const { card, timeEl } = activityCard({ name: a.name, sub, image, small: asset('small_image'), metaIcon: a.type === 3 ? 'tv' : a.type === 2 ? 'head' : 'pad', metaText: verb + ' now', live: true, streak: recent?.streak });
      wrap.append(card);
      if (a.timestamps?.start) ticks.push(() => {
        const m = Math.floor((Date.now() - a.timestamps.start) / 1000);
        timeEl.textContent = `${verb} · ${m >= 3600 ? Math.floor(m / 3600) + ':' : ''}${String(Math.floor(m / 60) % 60).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      });
    }

    // recent: everything tracked in this browser, merged with entries from config.js, newest first
    const log = readLog(), merged = {};
    for (const r of C.discord.recentActivities || []) merged[slug(r.name)] = { ...r, days: [] };
    for (const [k, e] of Object.entries(log)) {
      const m = merged[k] || {};
      const cfgT = m.lastActive ? new Date(m.lastActive).getTime() : 0;
      merged[k] = { ...m, ...e, image: m.image || e.image || (e.largeImage && !e.largeImage.startsWith('mp:') ? `${CDN}/app-assets/${e.appId}/${e.largeImage}.png` : ''), lastActive: Math.max(cfgT, e.lastActive || 0) };
    }
    const list = Object.entries(merged).filter(([k]) => !liveNames.has(k))
      .sort((x, y) => new Date(y[1].lastActive || 0) - new Date(x[1].lastActive || 0)).slice(0, 8);
    for (const [k, r] of list) {
      const icon = r.type === 'music' ? 'head' : r.type === 'watch' ? 'tv' : 'pad';
      const image = r.image || (k === 'spotify' ? 'https://cdn.simpleicons.org/spotify/1db954' : `https://cdn.simpleicons.org/${k}/c4c4cc`);
      const { card, timeEl } = activityCard({ name: r.name, sub: r.details, image, metaIcon: icon, metaText: r.lastActive ? ago(r.lastActive) : '', streak: streakOf(r.days) || r.streak || 0 });
      wrap.append(card);
      if (r.lastActive) ticks.push(() => { timeEl.textContent = ago(r.lastActive); });
    }

    $('dcEmpty').hidden = wrap.children.length > 0;
    const tick = () => ticks.forEach((f) => f());
    if (ticks.length) { tick(); timer = setInterval(tick, 1000); }
  }

  // Roblox blocks direct browser requests, so try public CORS-friendly mirrors, then fall back to config.js
  async function tryJSON(urls, opts) {
    for (const u of urls) { try { return await getJSON(u, opts); } catch {} }
    return null;
  }
  let rbCache;
  async function renderRoblox() {
    const id = C.accounts.roblox.userId, R = C.roblox;
    const mirrors = (sub, path) => [`https://${sub}.roblox.com${path}`, `https://${sub}.roproxy.com${path}`];
    if (!rbCache) {
      const [user, thumb, fr, fo, fg] = await Promise.all([
        tryJSON(mirrors('users', `/v1/users/${id}`)),
        tryJSON(mirrors('thumbnails', `/v1/users/avatar-headshot?userIds=${id}&size=150x150&format=Png&isCircular=false`)),
        tryJSON(mirrors('friends', `/v1/users/${id}/friends/count`)),
        tryJSON(mirrors('friends', `/v1/users/${id}/followers/count`)),
        tryJSON(mirrors('friends', `/v1/users/${id}/followings/count`)),
      ]);
      rbCache = { user, headshot: thumb?.data?.[0]?.imageUrl, friends: fr?.count, followers: fo?.count, following: fg?.count };
    }
    const r = rbCache, u = r.user || {};
    $('rbHead').src = R.headshot || r.headshot || 'https://cdn.simpleicons.org/roblox/3a3a42';
    $('rbDisplay').textContent = R.displayName || u.displayName || 'Roblox';
    const uname = R.username || u.name;
    $('rbUser').textContent = uname ? '@' + uname : '';
    $('rbPresence').textContent = '';
    $('rbDot').hidden = true;
    const n = (v) => (v == null ? '—' : Intl.NumberFormat('en', { notation: 'compact' }).format(v));
    $('rbFriends').textContent = n(r.friends);
    $('rbFollowers').textContent = n(r.followers);
    $('rbFollowing').textContent = n(r.following);
    const bio = R.bio || u.description;
    $('rbBio').hidden = !bio; $('rbBio').textContent = bio || '';
    const joined = R.joined || u.created;
    $('rbJoined').textContent = joined ? 'Joined ' + fmtDate(joined) : '';
    const stats = document.querySelector('.rb-stats');
    stats.hidden = [r.friends, r.followers, r.following].every((v) => v == null);
  }

  // popout open/close
  let lastFocus;
  function open(id) {
    lastFocus = document.activeElement;
    const o = $(id); o.hidden = false; o.classList.remove('closing');
    o.querySelector('.pop-close').focus();
  }
  function close(o) {
    o.classList.add('closing');
    setTimeout(() => { o.hidden = true; o.classList.remove('closing'); clearInterval(timer); lastFocus?.focus(); }, 190);
  }
  $('discordBtn').onclick = () => { if (dc) renderDiscord(); open('discordOverlay'); };
  $('robloxBtn').onclick = () => { open('robloxOverlay'); renderRoblox().catch(() => {}); };
  document.querySelectorAll('.overlay').forEach((o) => {
    o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) close(o); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.overlay:not([hidden])').forEach(close);
  });

  // hide any image that fails to load instead of showing a broken icon
  document.addEventListener('error', (e) => {
    const t = e.target; if (t.tagName !== 'IMG') return;
    if (t.classList.contains('large')) { const ph = el('div', 'act-ph', (t.closest('.act')?.querySelector('b')?.textContent || '?').slice(0, 1)); t.replaceWith(ph); return; }
    t.style.visibility = 'hidden';
  }, true);
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') e.target.style.visibility = ''; }, true);

  // Profile view counter (shared by everyone, via the free Abacus counter API)
  async function loadViews() {
    const v = C.views || {}; if (v.enabled === false) return;
    const ns = encodeURIComponent(v.namespace || 'syv-' + C.accounts.discord.userId), key = encodeURIComponent(v.key || 'views');
    let counted = false; try { counted = sessionStorage.getItem('syv_viewed') === '1'; } catch {}
    let n;
    try {
      const r = await getJSON(`https://abacus.jasoncameron.dev/${counted ? 'get' : 'hit'}/${ns}/${key}`);
      n = Math.max(0, r.value || 0);
      try { sessionStorage.setItem('syv_viewed', '1'); } catch {}
    } catch { return; }
    const total = (v.start || 0) + n, out = $('viewCount'), fmt = (x) => x.toLocaleString('en-US');
    $('views').hidden = false;
    const t0 = performance.now(), from = Math.max(0, total - 40);
    const step = (t) => { const k = Math.min(1, (t - t0) / 900); out.textContent = fmt(Math.round(from + (total - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  init();
  loadViews();
})();
