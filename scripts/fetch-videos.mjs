// Step 1: Collect devotional videos and shorts from YouTube.
// Usage: YOUTUBE_API_KEY=xxx node scripts/fetch-videos.mjs [--religion hindu] [--max 25] [--no-shorts]
// Output: data/raw.json

import { readFile, writeFile } from "node:fs/promises";

const KEY = process.env.YOUTUBE_API_KEY;
if (!KEY) {
  console.error("Missing YOUTUBE_API_KEY. See README.md step 2.");
  process.exit(1);
}

const args = process.argv.slice(2);
const only = args.includes("--religion") ? args[args.indexOf("--religion") + 1] : null;
const MAX = args.includes("--max") ? Number(args[args.indexOf("--max") + 1]) : 25;
const SHORTS = !args.includes("--no-shorts");

const API = "https://www.googleapis.com/youtube/v3";

async function yt(path, params) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`YouTube ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

// Search costs 100 units. Default daily quota is 10,000 units.
// shorts = true looks for short vertical videos.
async function searchIds(q, shorts = false) {
  const params = {
    part: "id",
    q: shorts ? `${q} #shorts` : q,
    type: "video",
    maxResults: String(Math.min(MAX, 50)),
    safeSearch: "strict",
    videoEmbeddable: "true",
    order: "relevance",
  };
  if (shorts) params.videoDuration = "short"; // under 4 minutes
  const data = await yt("/search", params);
  return data.items.map((i) => i.id.videoId).filter(Boolean);
}

// Channel uploads are cheap: about 1 unit per page.
async function channelIds(channelId) {
  const ch = await yt("/channels", { part: "contentDetails", id: channelId });
  const uploads = ch.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) return [];
  const pl = await yt("/playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: String(Math.min(MAX, 50)) });
  return pl.items.map((i) => i.contentDetails.videoId);
}

// Video details: 1 unit per 50 videos.
// "player" with maxHeight gives the real width and height, so we can tell vertical shorts apart.
async function details(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const data = await yt("/videos", {
      part: "snippet,statistics,contentDetails,status,player",
      maxHeight: "1280",
      id: ids.slice(i, i + 50).join(","),
    });
    out.push(...data.items);
  }
  return out;
}

function seconds(iso) {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
}

// A Short is vertical and 3 minutes or less.
function isShort(v, dur) {
  const w = Number(v.player?.embedWidth || 0), h = Number(v.player?.embedHeight || 0);
  if (w && h) return dur <= 180 && h > w;
  return dur <= 60;
}

function toRecord(v, hint) {
  const dur = seconds(v.contentDetails.duration);
  return {
    id: v.id,
    title: v.snippet.title,
    description: (v.snippet.description || "").slice(0, 400),
    channel: v.snippet.channelTitle,
    channelId: v.snippet.channelId,
    publishedAt: v.snippet.publishedAt,
    duration: dur,
    short: isShort(v, dur),
    views: Number(v.statistics.viewCount || 0),
    likes: Number(v.statistics.likeCount || 0),
    hint,
  };
}

const sources = JSON.parse(await readFile(new URL("../data/sources.json", import.meta.url)));
let existing = [];
try { existing = JSON.parse(await readFile(new URL("../data/raw.json", import.meta.url))); } catch {}
const byId = new Map(existing.map((v) => [v.id, v]));

// Older data has no "short" field. Look those videos up again (cheap: 1 unit per 50).
const old = existing.filter((v) => v.short === undefined).map((v) => v.id);
if (old.length) {
  console.log(`Updating ${old.length} older videos with Shorts info...`);
  for (const v of await details(old)) byId.set(v.id, toRecord(v, byId.get(v.id)?.hint));
}

for (const [religion, cfg] of Object.entries(sources.religions)) {
  if (only && religion !== only) continue;
  const found = []; // [id, hint]
  for (const s of cfg.queries) {
    for (const shorts of SHORTS && s.shorts !== false ? [false, true] : [false]) {
      try {
        const ids = await searchIds(s.q, shorts);
        ids.forEach((id) => found.push([id, { religion, language: s.language, query: s.q }]));
        console.log(`${religion}: "${s.q}"${shorts ? " (shorts)" : ""} -> ${ids.length}`);
      } catch (e) { console.warn(e.message); }
    }
  }
  for (const c of cfg.channels || []) {
    const channelId = typeof c === "string" ? c : c.id;
    try {
      const ids = await channelIds(channelId);
      ids.forEach((id) => found.push([id, { religion, language: c.language || "", trusted: true }]));
      console.log(`${religion}: channel ${channelId} -> ${ids.length}`);
    } catch (e) { console.warn(e.message); }
  }

  const hints = new Map(found);
  const newIds = [...hints.keys()].filter((id) => !byId.has(id));
  for (const v of await details(newIds)) {
    if (!v.status?.embeddable) continue;
    const rec = toRecord(v, hints.get(v.id));
    if (rec.duration < 15 || rec.duration > 30 * 60) continue; // skip very short and very long
    byId.set(v.id, rec);
  }
}

const all = [...byId.values()];
await writeFile(new URL("../data/raw.json", import.meta.url), JSON.stringify(all, null, 1));
console.log(`\nSaved ${all.length} videos to data/raw.json (${all.filter((v) => v.short).length} shorts)`);
console.log("Next: npm run tag");
