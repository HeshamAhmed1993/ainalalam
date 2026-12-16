# عين على العالم

Editable Arabic, right-to-left prototype. `src/` contains the React screen, story and video sample, and three games. `dist/` is the built web app. Run `python -m http.server --directory dist 8080` and open `http://localhost:8080` to preview. Build with `npm ci` and `npx esbuild src/main.tsx --bundle --minify --loader:.jpg=dataurl --outfile=dist/app.js --target=chrome75`.

Included: sample news with article view, bookmarks, video links and optional YouTube embed, original lane race, memory cards, and a short quiz. Embedded news is a dated sample, not a live feed. Browser manifest and offline fallback are included. Use an Arabic-first, phone-first layout; build on the real navy/gold logo. Improve the actual interface, add useful features, and return a working revised preview or editable source. Do not publish, connect accounts, or edit either existing website.

## v2 changes (2026-12-13, private review build)

Worked from the original ZIP source (`src/App.tsx`, `src/Games.tsx`, `src/content.ts`, `src/ui.tsx`, `src/main.tsx`, `src/style.css`, `src/photos/logo.jpg`, `dist/`). Original left untouched; this is a copy.

- Mobile Arabic UI: sticky navy/gold header with the real logo, bottom tab navigation (safe-area aware) with a bookmarks count badge, larger touch targets, story cards with category chip + date + excerpt, lead-story hero card on Home.
- New: news search (`src/search.ts`) across title/body/category with Arabic normalization (diacritics, hamza/alef forms, ة/ه, ي/ى, Arabic-Indic digits, definite-article-insensitive), plus category filter chips, result count, clear/reset and empty states. Search also applies in Saved.
- New: article reading font-size control (4 steps, persisted in localStorage) and a Share button (Web Share API with copy-link fallback).
- Kept: news + article view, YouTube embed videos, bookmarks (localStorage `ain.bookmarks.v1`), all three games (lane race, memory, quiz) unchanged in mechanics.
- Sample content stays clearly labeled as a dated sample (12 Dec 2026), not a live feed. No ads, tracking, or login added.
- `dist/` rebuilt (esbuild bundle + minified CSS); manifest, icons, `news.json` kept; service-worker cache bumped to `ain-app-pilot-20261213-v2` so offline shell refreshes.
- `preview.html` is a single self-contained file (inline CSS/JS/logo) for in-chat trial; manifest/service worker/offline do not apply there, and it falls back to the embedded sample.
- Build: `npm ci`, then `npx esbuild src/main.tsx --bundle --minify --loader:.jpg=dataurl --outfile=dist/app.js --target=chrome75` and `npx esbuild src/style.css --minify --outfile=dist/app.css`. Preview: `python -m http.server --directory dist 8080`.

## v3 changes (2026-12-13, private review build)

- Videos tab rebuilt as a vertical snap-scroll feed (Reels-style): full-height cards with YouTube thumbnails, title overlay and a big center play button. Tap plays inline (youtube-nocookie, autoplay); scrolling away stops playback via IntersectionObserver; only one video plays at a time; small «افتح على الموقع» fallback link. No more «شغّل الفيديو / افتح المشغّل» buttons.
- Games overhauled (lane race removed): hub with 4 games — مسابقة الأسئلة (10 questions from an 18-question history/religious/general bank, explanations, best score), لعبة الذاكرة (3 levels, timer, moves, best), خمّن الكلمة (Arabic word guessing with hints/categories, 6 mistakes), الثعبان (touch swipe + arrow pad, best score). Scores persist in localStorage.
- Breaking-news ticker (شريط عاجل) under the header: scrolling headlines, tap opens the article, pauses on hover/touch/focus, respects prefers-reduced-motion. Uses items flagged `breaking`, else latest headlines.
- Every news card and article view shows an image: feed items now carry `image` + `breaking` fields; when no image URL is provided, a tasteful category gradient/SVG illustration placeholder is shown (clearly not a photo). `dist/news.json` structure: `{updated, news:[{id,title,category,image,breaking,url,date,body[]}]}` — a daily-updated feed can drop in without code changes.
- Sample content still clearly labeled as a dated sample (12 Dec 2026), not a live feed. No ads, tracking, or login.
- Service-worker cache bumped to `ain-app-pilot-20261213-v3`.

## News update 2026-12-13 (approved draft inserted)
- Hesham approved `news-draft-2026-12-13.json`; it now is `dist/news.json` (7 items, 3 `breaking` for the ticker) and the embedded fallback in `src/content.ts`.
- Labeling is honest: «أخبار محدّثة بتاريخ ١٣ ديسمبر ٢٠٢٦» — a manually reviewed daily update, not a live/auto feed.
- Service-worker cache bumped to `ain-app-pilot-20261213-v4`; `preview.html` and the source ZIP regenerated with the approved news embedded.
