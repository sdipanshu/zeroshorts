(() => {
  const ON_CLASS = "ysb-on";
  const FLAG = "data-ysb-hidden";
  const root = document.documentElement;
  let enabled = true;
  let ready = false; // true once the saved setting is known

  // Assume enabled until storage answers, so Shorts never flash on page load.
  root.classList.add(ON_CLASS);

  // ---------- redirects (based on the address only) ----------
  const isShortsPath = (p) => /^\/shorts(\/|$)/.test(p);
  // A channel's Shorts tab (/@name/shorts, /channel/ID/shorts, ...) would be an empty page.
  const CHANNEL_SHORTS = /^(\/(?:@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+))\/shorts\/?$/;

  function leaveShorts() {
    if (!ready || !enabled) return;
    const tab = CHANNEL_SHORTS.exec(location.pathname);
    if (!tab && !isShortsPath(location.pathname)) return;
    // Stop the short from playing (audio) while we navigate away.
    document.querySelectorAll("video").forEach((v) => {
      try { v.pause(); } catch (_) {}
    });
    location.replace(location.origin + (tab ? tab[1] + "/videos" : "/"));
  }

  // ---------- finding Shorts without relying on YouTube's element names ----------
  // content.css hides known YouTube elements instantly. YouTube renames those often, so this
  // scan finds Shorts by things that rarely change: links to /shorts/<id>, the shape of the
  // page (cards repeat inside lists; a shelf holds only Shorts), and the label "Shorts".
  const VIDEO_LINKS = 'a[href*="/shorts/"], a[href*="/watch"], a[href*="/live/"]';
  const LABELS = new Set(["shorts", "शॉर्ट्स"]);

  function videoKey(a) {
    let u;
    try { u = new URL(a.href, location.href); } catch { return null; }
    if (!/(^|\.)youtube\.com$/.test(u.hostname)) return null;
    let m;
    if ((m = /^\/shorts\/([\w-]{6,})/.exec(u.pathname))) return "s:" + m[1];
    if (u.pathname === "/watch" && u.searchParams.get("v")) return "w:" + u.searchParams.get("v");
    if ((m = /^\/live\/([\w-]{6,})/.exec(u.pathname))) return "w:" + m[1];
    return null;
  }
  function isShortsNavLink(a) {
    try {
      const p = new URL(a.href, location.href).pathname;
      return /^\/shorts\/?$/.test(p) || CHANNEL_SHORTS.test(p);
    } catch { return false; }
  }

  // Facts about a block, worked out once per scan (a long list is shared by many links).
  let memo = new Map();
  function facts(n) {
    let f = memo.get(n);
    if (!f) {
      const keys = new Set();
      let regular = false;
      for (const l of n.querySelectorAll(VIDEO_LINKS)) {
        const k = videoKey(l);
        if (!k) continue;
        keys.add(k);
        if (k[0] === "w") regular = true;
      }
      // Never hide page furniture: anything holding the search box, the menu or the logo link.
      const furniture = n === document.body || n === root ||
        !!n.querySelector('input, form, nav, [role="navigation"], [role="banner"], a[href="/"], a[href^="/feed/"]');
      f = { keys, regular, furniture };
      memo.set(n, f);
    }
    return f;
  }

  // A card repeats: its parent holds other elements of the same kind.
  const repeats = (n) => {
    const p = n.parentElement;
    if (!p) return false;
    let same = 0;
    for (const c of p.children) if (c.tagName === n.tagName && ++same > 1) return true;
    return false;
  };

  // The card around a Shorts link: the largest repeating block whose videos are all this one.
  function cardFor(a, key) {
    let best = null;
    for (let n = a.parentElement, depth = 0; n && depth < 25; n = n.parentElement, depth++) {
      const f = facts(n);
      if (f.furniture || f.keys.size > 1 || (f.keys.size === 1 && !f.keys.has(key))) break;
      if (repeats(n)) best = n;
    }
    return best;
  }

  // The shelf around a card: the largest block holding two or more Shorts and no regular videos.
  function shelfFor(card) {
    let best = null;
    for (let n = card.parentElement, depth = 0; n && depth < 25; n = n.parentElement, depth++) {
      const f = facts(n);
      if (f.furniture || f.regular) break;
      if (f.keys.size >= 2) best = n;
    }
    return best;
  }

  // A menu entry linking to Shorts: the largest block holding just that one link.
  function navBlock(a) {
    let best = a;
    for (let n = a.parentElement; n && !facts(n).furniture; n = n.parentElement) {
      if (n.querySelectorAll("a").length > 1 || n.textContent.length > 60) break;
      best = n;
    }
    return best;
  }

  // Buttons, tabs and chips labelled "Shorts". Walking the text directly is ~25x faster than XPath.
  const CONTROL = 'button, a, [role="tab"], [role="option"], [role="button"], [tabindex]';
  function labelBlocks(out) {
    const walk = document.createTreeWalker(document.body ?? root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const v = walk.currentNode.nodeValue;
      if (v.length > 24 || !LABELS.has(v.trim().toLowerCase())) continue;
      const control = walk.currentNode.parentElement?.closest(CONTROL);
      if (!control || !LABELS.has(control.textContent.trim().toLowerCase())) continue; // e.g. a video titled "Shorts"
      let best = control;
      for (let n = control.parentElement; n && !facts(n).furniture; n = n.parentElement) {
        if (!LABELS.has(n.textContent.trim().toLowerCase())) break;
        best = n;
      }
      out.add(best);
    }
  }

  // Per link: what was hidden for it, reused while the link and its card stay the same.
  const seen = new WeakMap();

  // Time spent scanning, for the tests (read from the extension's own context; pages can't see it).
  const stats = (globalThis.__ysbStats = { scans: 0, ms: 0, max: 0 });

  function scan() {
    if (!enabled) return;
    const t0 = performance.now();
    memo = new Map();
    const hide = new Set();

    for (const a of document.querySelectorAll('a[href*="/shorts"]')) {
      const href = a.getAttribute("href");
      let r = seen.get(a);
      if (!r || r.href !== href || !r.block.isConnected || !r.block.contains(a)) {
        r = { href, block: null, shelf: null };
        if (isShortsNavLink(a)) r.block = navBlock(a);
        else {
          const key = videoKey(a);
          if (key?.[0] === "s") {
            r.block = cardFor(a, key) ?? a;
            r.shelf = shelfFor(r.block);
          }
        }
        if (!r.block) r.block = a, r.skip = true;
        seen.set(a, r);
      }
      if (r.skip) continue;
      hide.add(r.block);
      if (r.shelf?.isConnected) hide.add(r.shelf);
    }
    try {
      labelBlocks(hide);
    } catch (e) {
      // The label search is a bonus; never let it stop the rest of the scan.
    }

    // YouTube reuses elements for new content, so drop flags that no longer apply.
    for (const el of document.querySelectorAll(`[${FLAG}]`)) if (!hide.has(el)) el.removeAttribute(FLAG);
    for (const el of hide) if (!el.hasAttribute(FLAG)) el.setAttribute(FLAG, "");
    memo = new Map();
    const ms = performance.now() - t0;
    stats.scans++;
    stats.ms += ms;
    stats.max = Math.max(stats.max, ms);
  }

  // Scan when the page is idle (not mid-scroll), at most about three times a second.
  let scheduled = false;
  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => requestIdleCallback(() => {
      scheduled = false;
      scan();
      leaveShorts();
    }, { timeout: 600 }), 300);
  }

  function apply(value) {
    ready = true;
    enabled = value !== false;
    root.classList.toggle(ON_CLASS, enabled);
    if (enabled) {
      leaveShorts();
      scheduleScan();
    }
  }

  chrome.storage.sync.get({ enabled: true }, (res) => apply(res.enabled));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && "enabled" in changes) apply(changes.enabled.newValue);
  });

  // YouTube is a single-page app: catch in-app navigations too.
  ["yt-navigate-start", "yt-navigate-finish", "state-navigateend"].forEach((evt) =>
    document.addEventListener(evt, leaveShorts, true)
  );
  window.addEventListener("popstate", leaveShorts);

  // Fallback URL watcher (cheap) in case YouTube changes its event names.
  let lastPath = location.pathname;
  setInterval(() => {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      leaveShorts();
    }
  }, 500);

  // Watch for dynamically loaded content (infinite scroll, new shelves, reused elements).
  const startObserver = () => {
    new MutationObserver(scheduleScan).observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["href"],
    });
    scheduleScan();
  };
  if (document.body) startObserver();
  else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
})();
