# syv: static personal site

No Node, npm, Docker or server needed. **Double-click `index.html`** to open it in Chrome.
To put it online for free, upload this folder to GitHub Pages, Netlify Drop or Cloudflare Pages
(or to your own web hosting). No build step is needed.

## Files
- `index.html`: the page
- `styles.css`: the design
- `app.js`: the behaviour (popouts, live Discord data, music)
- `config.js`: **all your settings**, which replace the old admin panel
- `assets/`: put your banner image or music file here

## Editing your settings (replaces /admin)
Open `config.js` in Notepad or VS Code, change values, save, and refresh the browser.
This covers your About Me, pronouns, banner image or color, badges, Roblox bio and music.

## Discord popout
Everything is loaded live from your Discord account, so changes in Discord show here automatically:
- **Lanyard** (join discord.gg/lanyard once): profile picture, avatar decoration, display name,
  username, status, current game, Spotify. Refreshes every 30 seconds.
- **Public profile APIs** (dcdn.dstn.to, then japi.rest): banner, banner color, your visible badges,
  About Me, pronouns. Refreshes every 5 minutes. These are free third-party services; if they're down,
  the fallback values in config.js are used.
- **Recent activity and streaks** are tracked automatically. While the page is open, it records each
  game or app you use and the day, then shows the real "time ago" and how many days in a row.
  This record lives in the browser, so it only grows while the site is open somewhere, like a tab
  you leave open. Each visitor's browser keeps its own copy.

## Music
Copy an audio file to `assets/music.mp3` and set `music.src: 'assets/music.mp3'` in `config.js`.
A small play/pause button then appears in the dock. Browsers never autoplay sound, so it starts on click.

## Discord live data
Avatar, decoration, online status, games and Spotify come live from Lanyard. They work from a plain
file because Lanyard allows browser requests. Join discord.gg/lanyard once with your account.

## What a static site can't do (and what replaces it)
| Feature | Why | Replacement |
|---|---|---|
| Discord banner, accent color, auto badges | Needs a bot token, which must stay secret | Set `bannerImage` and `badges` in config.js. Some badges still come from Lanyard |
| Discord About Me / pronouns | Not in any public API | Set in config.js |
| Password-protected admin page | Needs a server to check passwords safely | Edit config.js (it has no secrets) |
| Live Roblox data | Roblox blocks requests from browsers | The page tries public mirrors; otherwise shows config.js values |
| Roblox online / in-game status | Needs a server-side request | Hidden |
