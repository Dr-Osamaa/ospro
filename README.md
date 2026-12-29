# Os pro — channel site

Single-page Arabic (RTL) site for the YouTube channel **Os pro** (`@Os-pro`).
Plain HTML + CSS + JS. No build step, no framework. The only remote assets are
YouTube thumbnails and the embeds that load when someone clicks a video.

## Files

```
index.html      the whole page (static markup)
styles.css      styles, motion, and the two fonts inlined as base64 woff2
app.js          scroll progress, reveals, counting stats, lazy players
favicon.svg     favicon
.nojekyll       tells GitHub Pages to serve the files as they are
```

## Deploy (GitHub Pages)

1. Repo → Settings → Pages → Source: *Deploy from a branch* → branch `main`, folder `/ (root)`.
2. The site is served at `https://<user>.github.io/<repo>/` (or at the root when the
   repo is named `<user>.github.io`).

## What is data-driven

Every title, view count, date, duration, video id and thumbnail comes from the
channel inventory read on **29 December 2026**. The numbers in the hero
(7.36K subscribers, 549,380 views, 92 videos) are a snapshot of that date.
Videos YouTube removed for Community Guidelines violations, and private videos,
are not on the page.

## Behaviour

- No iframe until a click: cards, the spotlight and the lesson rows insert a
  `youtube.com/embed/<id>` iframe in place; a close button and `Esc` remove it,
  and opening another video closes the previous one.
- Motion is CSS-only (drifting backdrop, marquee strip, scroll reveals via
  IntersectionObserver, count-up numbers, card lift) and is disabled under
  `prefers-reduced-motion: reduce`.
- Fonts: Cairo 800 for display, IBM Plex Sans Arabic 400/600 for text, subsetted.
- Accessibility: skip link, visible focus rings, role="button" + Enter/Space on
  the clickable thumbnails, aria-expanded on lesson rows.
