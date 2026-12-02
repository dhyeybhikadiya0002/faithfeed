# FaithFeed 🌅

**Start your day with faith, not bad news.**

FaithFeed is a calm devotional video feed. It works like HackerTube by Andrej Karpathy, but for prayer and devotional music from every faith.

- The user picks one or more faiths (or the Atheist / Humanist section). The feed shows only what they picked.
- There are no public comments, so there is no place for hate.
- All videos are curated, and Claude checks each one.
- Videos play from YouTube, so there are no copyright problems.
- The text is big and the screens are simple, so older people can use it.
- A WhatsApp share button helps people share with family groups.
- Morning mode shows a greeting and the deity of the day.
- No daily limit. People can watch as much as they like.
- Traditions inside each faith (for example Swaminarayan, ISKCON, Pushtimarg for Hindus). Users can turn off any tradition they don't want.
- Playlists for videos and Shorts: save, drag to reorder, ▲ ▼ buttons, remove, play all, shuffle, rename, delete, and paste your own YouTube or Shorts links.
- Prayers and music, scholar talks (pravachan, katha, sermons, lectures), and stories and learning.
- Religious sections never show atheist or anti-religion content. The Atheist / Humanist section is separate and must stay respectful too.
- Two tabs: **Shorts** (swipe up like Instagram Reels or TikTok) and **Videos** (full videos with big ⏪ 10 sec / 10 sec ⏩ buttons and auto-play of the next video).

## How it works

```
data/sources.json  →  fetch-videos.mjs  →  data/raw.json
                       (YouTube API)
data/raw.json      →  tag-videos.mjs    →  public/videos.json
                       (Claude API)
public/            →  the app (plain HTML, CSS and JS)
```

No packages are needed. You only need Node.js 20.6 or newer.

## Step 1: Get the code ready

```bash
cd faithfeed
cp .env.example .env
```

## Step 2: Get a YouTube API key (free)

1. Go to https://console.cloud.google.com
2. Create a new project.
3. Open "APIs & Services", then "Library".
4. Search for "YouTube Data API v3" and click Enable.
5. Open "Credentials", then "Create credentials", then "API key".
6. Paste the key in `.env` as `YOUTUBE_API_KEY=...`

The free quota is 10,000 units per day. One search uses 100 units. Each query in `sources.json` runs twice: once for videos and once for Shorts. The default file has 44 queries, so a full run uses about 9,000 units. That is close to the limit, so it is safer to run one section per day with `--religion hindu`, `--religion atheist` and so on. To save quota, add `--no-shorts`, or run one faith per day with `--religion`.

## Step 3: Get a Claude API key

1. Go to https://console.anthropic.com
2. Create an API key and add a few dollars of credit.
3. Paste the key in `.env` as `ANTHROPIC_API_KEY=...`

Tagging uses Claude Haiku, which is cheap. About 1,000 videos should cost well under a few dollars.

## Step 4: Collect and tag videos

```bash
npm run fetch      # collects videos from YouTube into data/raw.json
npm run tag        # Claude tags them and removes bad ones → public/videos.json
```

To test with one faith only:

```bash
node --env-file=.env scripts/fetch-videos.mjs --religion hindu --max 10
```

You can run both commands again later. Old videos are kept, and only new ones are tagged.

**Upgrading from an older version?** Traditions now use a fixed list. Delete `data/tags-cache.json` once and run `npm run tag` again, so every video gets the new tradition names. It costs only a few cents.

## Step 5: Run the app

```bash
npm start
```

Open http://localhost:5173 on your computer. To try it on your phone, open the same link in Chrome's phone view (DevTools → device toolbar).

## Step 6: Put it online (free)

1. Push this folder to a GitHub repo. `.env` is ignored, so your keys stay private.
2. Go to https://vercel.com and import the repo.
3. Vercel reads `vercel.json` and serves the `public` folder.
4. Connect a domain, for example `faithfeed.app`.

On a phone, users can tap "Add to Home Screen". It then opens like a real app.

## Make the content better (most important)

The quality of the app depends on the quality of the videos.

- **Add trusted channels.** Open `data/sources.json`. Add channel IDs of real temples, gurdwaras, derasars, mandalis and labels to `"channels"`. A channel ID starts with `UC`. Channels are cheaper than searches and give better videos.
- **Add more searches.** Add searches for festivals, like "navratri aarti" or "gurpurab kirtan".
- **Check the results.** Open `public/videos.json` and look at what Claude kept. If something is wrong, make the rules in `tag-videos.mjs` stricter.

## Safety rules built in

- Strict faith filter in `ranked()` in `public/app.js`.
- Claude removes political, hateful, debate, news, prank and mixed-religion videos.
- A second word filter in `tag-videos.mjs` blocks titles with words like "vs", "debate" and "exposed".
- YouTube safe search is set to strict.
- No comments, no uploads, no user accounts.

## Privacy

User choices, likes and saved videos stay in the user's own browser. No data is sent to a server.

## Files

| File | What it does |
|---|---|
| `data/sources.json` | Searches and trusted channels for each faith |
| `scripts/fetch-videos.mjs` | Collects videos from YouTube |
| `scripts/tag-videos.mjs` | Tags and filters videos with Claude |
| `public/index.html` | App screens |
| `public/app.js` | Feed, ranking, filter, share, settings |
| `public/styles.css` | Design |
| `public/sw.js`, `manifest.json` | Lets users install it on their phone |
| `server.mjs` | Small local server |
| `CLAUDE_CODE_PROMPT.md` | Prompts to keep building with Claude Code |
