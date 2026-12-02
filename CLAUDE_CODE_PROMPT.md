# Prompts for Claude Code

Open this folder in Claude Code. Then paste a prompt below. Do one prompt at a time.

## 0. Context (paste this first in every new session)

```
This is FaithFeed. It is a calm devotional video feed, like Karpathy's HackerTube but for prayer and devotional music from every faith.
Read README.md first.
Rules that must never break:
- The user picks one or more sections (faiths or Atheist / Humanist). The feed shows only those.
- Religious sections never show atheist or anti-religion content.
- The Atheist section must never mock or insult religious people.
- No public comments. No user uploads.
- Remove anything political, hateful, a debate between religions, or mixing religions.
- No daily limit.
- Videos play from YouTube embeds only. We never host music.
- Keep it simple for older people: big text, big buttons, few screens.
- Keep it plain HTML/CSS/JS with no build step unless I ask.
```

## 1. Run the first data load

```
Help me run npm run fetch and npm run tag. Check that public/videos.json has videos for every faith.
Then look at 30 random kept videos and tell me if any look wrong.
```

## 2. Add trusted channels

```
Find official YouTube channels for these and add their channel IDs to data/sources.json:
[list temples, gurdwaras, sampradays or mandalis you trust]
Then run the fetch and tag scripts again.
```

## 3. Festival calendar

```
Add a festival calendar for 2026 and 2027 (Navratri, Diwali, Janmashtami, Mahashivratri, Gurpurab,
Paryushan, Christmas, Easter, Ramadan, Eid, Vesak). On a festival day, show a festival banner
and push festival videos to the top of the feed.
```

## 4. Gujarati and Hindi app text

```
Translate all app buttons and messages into Gujarati, Hindi and Punjabi.
Use the language the user picked in onboarding.
```

## 5. Audio mode for elders

```
Add a "Listen only" mode. It plays videos one after another with a big play/pause button
and a big next button. Use the YouTube IFrame Player API so the next video starts when one ends.
```

## 6. Auto-play next video

```
Use the YouTube IFrame Player API. When a video ends, scroll to the next card automatically.
```

## 7. Daily refresh

```
Make a GitHub Action that runs the fetch and tag scripts once a week and commits
the new public/videos.json. Use repo secrets for the API keys.
```

## 8. Turn it into a phone app

```
Wrap this web app with Capacitor so I can publish it on the Google Play Store and the App Store.
Explain each step in simple English.
```
