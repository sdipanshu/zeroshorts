# ZeroShorts — Hide & Block Shorts on YouTube™

A Chrome extension that removes YouTube™ Shorts so you only see regular videos.

![Before and after](store/screenshot-2-after.png)

## What it does

- Hides Shorts shelves and Shorts mixed into the home page, search, subscriptions, channels and the sidebar next to videos
- Hides the Shorts menu entry, channel Shorts tabs and "Shorts" filter chips
- Works on the mobile site (m.youtube.com) and in any YouTube language
- Opening a Shorts link takes you to the home page; a channel's Shorts tab opens its Videos tab
- One switch in the toolbar (or Alt+Shift+S) turns it off and on; pages update instantly
- Collects no data: it stores one on/off setting and makes no network requests

## Install from source

1. Clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the cloned folder.

## How it finds Shorts

YouTube renames its page elements often, so ZeroShorts uses two layers:

1. **`content.css`**: YouTube's current element names. Hides Shorts before the page paints.
2. **`content.js`**: signals that rarely change:
   - links to `/shorts/<id>`
   - page structure: a card is the largest repeating block whose videos are all one Short; a shelf is a block that holds only Shorts
   - the visible "Shorts" label on buttons, tabs and chips

The second layer alone hides every Short on the pages tested, so a YouTube redesign should not bring them back. It never hides blocks containing regular videos, the search box or the menu. Scans run when the page is idle and take about 15–40 ms.

## Build the store package

```
python build.py
```

This writes `dist/zeroshorts-<version>.zip`. Store graphics and listing text are in [`store/`](store/); the privacy policy is [`docs/privacy.html`](docs/privacy.html).

## Privacy

ZeroShorts stores a single on/off setting with Chrome's extension storage and nothing else. See the [privacy policy](https://sdipanshu.github.io/zeroshorts/privacy.html).

---

YouTube is a trademark of Google LLC. ZeroShorts is not affiliated with or endorsed by Google.
