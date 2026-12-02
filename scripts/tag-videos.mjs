// Step 2: Use Claude to tag each video and remove anything that is not peaceful devotional content.
// Usage: ANTHROPIC_API_KEY=xxx node scripts/tag-videos.mjs
// Input: data/raw.json   Output: public/videos.json

import { readFile, writeFile } from "node:fs/promises";

const KEY = process.env.ANTHROPIC_API_KEY;
if (!KEY) {
  console.error("Missing ANTHROPIC_API_KEY. See README.md step 3.");
  process.exit(1);
}
const MODEL = process.env.CLAUDE_MODEL || "claude-haiku-5-5";
const BATCH = 25;

const RELIGIONS = ["hindu", "jain", "sikh", "christian", "muslim", "buddhist", "atheist"];

// Traditions inside each faith. Must match TRADITIONS in public/app.js.
const TRADITIONS = {
  hindu: ["general", "swaminarayan", "iskcon", "pushtimarg", "sai", "brahmakumaris"],
  jain: ["general", "shvetambar", "digambar", "sthanakvasi", "terapanth"],
  sikh: ["general"],
  christian: ["general", "catholic", "protestant", "orthodox"],
  muslim: ["general", "sunni", "shia", "sufi"],
  buddhist: ["general", "theravada", "mahayana", "vajrayana"],
  atheist: ["general"],
};

const SYSTEM = `You tag YouTube videos for a peaceful faith video app.
Users pick one or more sections. They only see videos from the sections they picked.
The sections are: hindu, jain, sikh, christian, muslim, buddhist, and atheist (atheist / humanist).
So the section tag must be correct.

For each video, return:
- id: same id as input
- religion: one of ${RELIGIONS.join(", ")}. Use "unclear" if you are not sure.
- keep: true or false. Use these rules.

  For a religious section (hindu, jain, sikh, christian, muslim, buddhist):
  KEEP any respectful religious content: prayers, bhajans, kirtan, hymns, nasheeds, chants, aarti, darshan,
  scholar talks, pravachan, katha, sermons, lectures, tafsir, dharma talks, Q&A with religious teachers,
  scripture explained, religious history, stories, festivals, temples, pilgrimages, rituals explained.
  DO NOT KEEP: atheist or skeptic content that says the religion is false or argues against belief,
  anything mocking or insulting any religion, people or group, attacks on another religion,
  debates between religions, political content, news, controversy, conversion content aimed at other faiths,
  clickbait, pranks, vlogs, movie scenes, unrelated content, or content mixing several religions.

  For the atheist section:
  KEEP respectful content: secular humanism, philosophy, ethics, science explained, meaning of life,
  secular mindfulness, calm and respectful discussion of belief and non-belief.
  DO NOT KEEP: content that mocks, insults or attacks religious people or any religion,
  hateful content, political content, news, clickbait, pranks, or unrelated content.

- kind: one of
  "prayer" (songs, music, prayers, chants, recitation, aarti, darshan),
  "talk" (scholar talks, pravachan, katha, sermons, lectures, Q&A),
  "learn" (stories, history, scripture explained, festivals, documentaries, science, philosophy explainers).
- tradition: pick ONE from the list for that section. Use "general" when the video is for everyone in that faith
  or when you are not sure.
${Object.entries(TRADITIONS).map(([r, list]) => `  ${r}: ${list.join(", ")}`).join("\n")}
  Hints: Swaminarayan = BAPS, Vadtal, Kalupur, Maninagar, Akshardham, Pramukh Swami, Mahant Swami, kirtan of Swaminarayan Bhagwan.
  iskcon = Hare Krishna movement, Prabhupada, Gaudiya Vaishnav. pushtimarg = Vallabhacharya, Shrinathji, haveli sangeet.
  sai = Shirdi Sai Baba. brahmakumaris = BK Shivani, Om Shanti Rajyoga.
  Ordinary Krishna, Ram, Shiv, Hanuman, Mataji or Ganesh bhajans are "general".
- deity: main deity / guru / figure, or "general".
- language: main language, lowercase, e.g. "hindi", "gujarati", "punjabi", "english".
- type: short word for the format, e.g. aarti, bhajan, kirtan, mantra, chalisa, stavan, shabad, path, hymn, worship,
  nasheed, naat, qawwali, recitation, chant, darshan, pravachan, katha, sermon, lecture, tafsir, dharma-talk,
  story, history, explainer, documentary, philosophy, science, meditation, other.
- festival: festival name if the video is for a festival, else "".
- time: "morning", "evening" or "any".
Return ONLY a JSON array. No other text.`;

async function tagBatch(videos) {
  const input = videos.map((v) => ({
    id: v.id, title: v.title, channel: v.channel, description: v.description.slice(0, 250), hint: v.hint?.religion,
  }));
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(input) }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.content.map((c) => c.text || "").join("");
  const start = text.indexOf("["), end = text.lastIndexOf("]");
  return JSON.parse(text.slice(start, end + 1));
}

const raw = JSON.parse(await readFile(new URL("../data/raw.json", import.meta.url)));
let cache = {};
try { cache = JSON.parse(await readFile(new URL("../data/tags-cache.json", import.meta.url))); } catch {}

const todo = raw.filter((v) => !cache[v.id]);
console.log(`${raw.length} videos. ${todo.length} need tagging with ${MODEL}.`);

for (let i = 0; i < todo.length; i += BATCH) {
  const batch = todo.slice(i, i + BATCH);
  try {
    const tags = await tagBatch(batch);
    for (const t of tags) if (t && t.id) cache[t.id] = t;
    console.log(`Tagged ${Math.min(i + BATCH, todo.length)} / ${todo.length}`);
    await writeFile(new URL("../data/tags-cache.json", import.meta.url), JSON.stringify(cache));
  } catch (e) {
    console.warn(`Batch ${i} failed: ${e.message}`);
  }
}

// Extra safety: simple word filter on titles.
const BLOCK = /\b(vs|debate|exposed|destroys|owned|roast|reaction|prank|news|politic|election|propaganda|conver(t|sion)|fake|cringe)\b/i;

const out = [];
for (const v of raw) {
  const t = cache[v.id];
  if (!t || !t.keep) continue;
  if (!RELIGIONS.includes(t.religion)) continue;
  if (BLOCK.test(v.title)) continue;
  out.push({
    id: v.id,
    title: v.title,
    channel: v.channel,
    duration: v.duration,
    short: v.short ?? v.duration <= 60,
    views: v.views,
    religion: t.religion,
    tradition: (TRADITIONS[t.religion] || ["general"]).includes(String(t.tradition).toLowerCase()) ? String(t.tradition).toLowerCase() : "general",
    deity: (t.deity || "general").toLowerCase(),
    language: (t.language || v.hint?.language || "").toLowerCase(),
    type: t.type || "other",
    kind: ["prayer", "talk", "learn"].includes(t.kind) ? t.kind : "prayer",
    festival: t.festival || "",
    time: t.time || "any",
  });
}

await writeFile(new URL("../public/videos.json", import.meta.url), JSON.stringify(out));
const counts = Object.fromEntries(RELIGIONS.map((r) => [r, out.filter((v) => v.religion === r).length]));
console.log(`\nKept ${out.length} of ${raw.length} videos ->  public/videos.json`);
console.log(counts);
const trads = {};
for (const v of out) if (v.tradition !== "general") trads[`${v.religion}:${v.tradition}`] = (trads[`${v.religion}:${v.tradition}`] || 0) + 1;
console.log("Traditions:", trads);
console.log(`Shorts: ${out.filter((v) => v.short).length}  Videos: ${out.filter((v) => !v.short).length}`);
console.log("Next: npm start   (then open http://localhost:5173)");
