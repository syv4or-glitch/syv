/* =========================================================
   syv — site settings. This file replaces the old admin panel.
   Edit it in any text editor, save, and refresh the page.
   Nothing secret belongs here: everything in this file is public.
   ========================================================= */
window.SYV_CONFIG = {
  accounts: {
    discord:   { userId: '1554545402190102610' },
    instagram: { url: 'https://www.instagram.com/syvv4i/?hl=en' },
    tiktok:    { url: 'https://www.tiktok.com/@syv4or' },
    roblox:    { userId: '8662961865', url: 'https://www.roblox.com/users/8662961865/profile' },
  },

  discord: {
    // Live avatar, decoration, status and activities come from Lanyard automatically
    // (join discord.gg/lanyard once). The fields below fill in what Lanyard can't provide.
    aboutMe: '',              // used only if your Discord bio can't be loaded
    pronouns: '',
    bannerImage: '',          // used only if your Discord banner can't be loaded
    bannerColor: '#0a0a0c',   // used only if your Discord banner color can't be loaded
    // Badges to show. Options: staff, partner, hypesquad, bug_hunter_1, bug_hunter_2,
    // hypesquad_bravery, hypesquad_brilliance, hypesquad_balance, early_supporter,
    // verified_developer, certified_moderator, active_developer, nitro
    badges: [],               // used only if your real badge list can't be loaded
    showActivities: true,
    // Recent activity is tracked automatically: whenever the page sees you playing something,
    // it saves the time and day, then shows the real "time ago" and a day streak.
    // Optional: add activities here to show them before they've been tracked, e.g.
    // { name: 'ROBLOX', type: 'game', image: '', lastActive: '2026-11-28T18:00' }
    recentActivities: [],
    // Used only if Lanyard can't be reached (you're not in discord.gg/lanyard):
    fallbackStatus: 'idle',   // 'online' | 'idle' | 'dnd' | 'offline'
    fallbackDisplayName: 'syviix',
    fallbackUsername: 'syviix.',
  },

  roblox: {
    // Roblox doesn't allow browsers to read its API directly, so a static site can't
    // always load these live. The page tries; if it fails, these values are shown.
    displayName: '',
    username: '',
    bio: '',
    joined: '',               // e.g. '2025-03-14'
    headshot: '',             // optional image path/URL to override the avatar
  },

  views: {
    // Profile view counter, bottom-left. Shown number = start + real visits.
    // Each visitor counts once per browser session (refreshing doesn't add more).
    enabled: true,
    start: 1503,
  },

  music: {
    // Put an audio file in the assets folder and set its path, e.g. 'assets/music.mp3'.
    // Leave empty to hide the music button.
    src: '',
    volume: 0.35,
    title: '',
  },
};
