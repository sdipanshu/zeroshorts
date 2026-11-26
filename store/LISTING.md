# ZeroShorts: Chrome Web Store submission sheet

Run `python build.py`, upload `dist/zeroshorts-<version>.zip`, then copy each field below into the Developer Dashboard.

## Package
- **File:** `dist/zeroshorts-<version>.zip`, built with `python build.py`
- **Version:** 1.1.0

## Store listing tab
- **Title** (comes from the package): ZeroShorts — Hide & Block Shorts on YouTube™
- **Summary** (comes from the package, 132 characters max): Hide YouTube™ Shorts everywhere: home, search, subscriptions, channels and mobile. One-click on/off. No data collected.
- **Category:** Productivity (pick the closest sub-category the dashboard offers, e.g. Workflow & Planning)
- **Language:** English

### Description
```
Tired of losing an hour to Shorts? ZeroShorts removes YouTube™ Shorts so you only see regular videos.

WHAT IT HIDES
• Shorts shelves on the home page, subscriptions and search results
• Shorts mixed into search results, channel pages and the sidebar next to videos
• The Shorts button in the menu, the Shorts tab on channels and the Shorts filter chips
• Shorts on the mobile site (m.youtube.com)

WHAT IT DOES
• Opening a Shorts link takes you to the YouTube home page instead
• A channel's Shorts tab opens its Videos tab instead
• Works in any YouTube language

IN YOUR CONTROL
• Turn it off or on from the toolbar switch or with Alt+Shift+S; the page updates instantly
• Built to keep working when YouTube redesigns its pages

PRIVATE BY DESIGN
• No account, no tracking, no analytics, no ads
• Stores one setting (on or off) and nothing else
• Runs only on youtube.com

YouTube is a trademark of Google LLC. ZeroShorts is not affiliated with or endorsed by Google.
```

### Graphics (files in this folder)
- **Store icon (128×128):** `icon-128.png`
- **Screenshots (1280×800), in this order:** `screenshot-1-before.png`, `screenshot-2-after.png`, `screenshot-3-popup.png`
- **Small promo tile (440×280):** `promo-small-440x280.png`
- **Marquee (1400×560):** optional, skipped

## Privacy tab
- **Single purpose:** ZeroShorts hides YouTube Shorts and redirects Shorts links, with a switch to turn it on or off.
- **Permission justification — storage:** Saves the user's on/off setting so it is remembered between sessions.
- **Host permission justification (content scripts on www.youtube.com and m.youtube.com):** ZeroShorts must run on YouTube pages to hide Shorts elements and redirect Shorts links. It runs on no other site and sends no data anywhere.
- **Remote code:** No, I am not using remote code.
- **Data usage:** collects none of the listed data types. Tick all three certifications (no selling, no unrelated use, no creditworthiness use).
- **Privacy policy URL:** publish `docs/privacy.html` (first replace `REPLACE_WITH_YOUR_SUPPORT_EMAIL`), then paste its public address here.

## Distribution tab
- **Payments:** Free
- **Visibility:** Public
- **Regions:** All regions

## Test instructions tab
Not needed: no login. If asked: "Open youtube.com/results?search_query=gta+6. Shorts are hidden; click the toolbar icon to switch them back on."

## Before you submit (your steps)
1. Register as a Chrome Web Store developer: one-time fee, 2-Step Verification on the Google account, trader or non-trader declaration.
2. Put your support email in `privacy.html` and publish it at a public address.
3. Search the store for "ZeroShorts" one last time to confirm the name is free.
4. Upload the ZIP, fill the fields above, submit for review (usually a few days).
