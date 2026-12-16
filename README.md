# Workbench

A weblog of ideas and side projects, plus a home for browser games.
Built with [Eleventy](https://www.11ty.dev/) and deployed to GitHub Pages.

```
src/
  _data/site.json        site title, description, author, public URL
  _includes/             page layouts (base, post, game) and partials
  css/style.css          all styling
  index.njk              home page
  blog.njk               /blog/ index
  blog/*.md              one Markdown file per post
  games.njk              /games/ gallery
  games/<slug>/          one folder per game
    index.md               title, description, size + notes shown under the game
    game/                  the game itself (copied as-is, never templated)
.github/workflows/deploy.yml   builds and publishes on push to main
```

## Run locally

```bash
npm install          # first time only
npm start            # http://localhost:8080, live-reloads on save
                     # (restart it after adding a new game folder or new files
                     #  inside a game's game/ folder; the dev server only picks
                     #  those up at startup. `npm run build` always includes them.)
npm run build        # one-off build into _site/
```

## Add a blog post

Create `src/blog/YYYY-MM-DD-some-slug.md`:

```markdown
---
title: My new idea
description: One-line summary shown in the post list.   # optional
tags: [electronics, cnc]                               # optional
draft: true                                            # optional: local preview only, never deployed
---

Write Markdown here. Images can go next to the post or in a folder
and be linked with normal Markdown.
```

The date comes from the filename and the URL becomes `/blog/some-slug/`.
Newest posts appear first on `/blog/` and the home page.

## Add a game

1. Make a folder `src/games/<slug>/` (the slug becomes the URL: `/games/<slug>/`).
2. Put the game itself in `src/games/<slug>/game/`, with `index.html` as its
   entry point. Anything goes in here — plain JS, a Phaser/Three.js build output,
   a WASM export — it's copied verbatim and loaded in an iframe.
   **Use relative paths** (`game.js`, `assets/sprite.png`, not `/game.js`) so it
   works both on the site and when the site is hosted under a sub-path.
3. Add `src/games/<slug>/index.md`:

   ```markdown
   ---
   title: My Game
   description: One line for the gallery card.
   date: 2026-12-20          # sorts the gallery, newest first
   width: 800                # the game's native size; the frame keeps this aspect ratio
   height: 600
   thumbnail: thumb.png      # optional, a file inside game/; otherwise `emoji` is shown
   emoji: 🚀                 # optional fallback icon for the card
   entry: game/play.html     # optional, if the entry file isn't game/index.html
   fit: content              # optional, instead of width/height: for games that are a
                             # whole page (title, canvas, controls guide below); the
                             # frame grows to the page's full height
   ---

   Controls, credits, and notes go here, shown under the game.
   ```

It then shows up on `/games/`, on the home page, and gets its own play page
with an "Open full window" link. `src/games/gumdrop-halls/` is a simple example
using width/height; `circuit-catcher/` and `thimblefoot/` use `fit: content`. All three
are single-file games ported from Claude artifacts (they need nothing from claude.ai: no `window.claude` or artifact
storage, just a Google Fonts link).

**Porting a Claude artifact game:** save its `index.html` into `game/`, then check it for
`window.claude`, artifact storage or connector calls, and absolute asset URLs; swap
storage for `localStorage` and make asset paths relative. A thumbnail can be grabbed with
headless Chrome (`--headless=new --screenshot --window-size=1024,768`) and cropped to 4:3.

## Deploy (GitHub Pages)

One-time setup:

1. Create an empty repo on GitHub (e.g. `weblog`) and push this folder to it:
   ```bash
   git remote add origin git@github.com:garrettbryan/weblog.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. `url` in `src/_data/site.json` is already set to
   `https://garrettbryan.github.io/weblog/` (used for absolute links in the RSS feed); change it if the repo name or domain changes.

After that, every push to `main` rebuilds and publishes the site (watch it in the
repo's **Actions** tab). The workflow handles the `/weblog/` sub-path automatically;
a custom domain (Settings → Pages → Custom domain) also works with no code change.

To check a sub-path build locally: `PATH_PREFIX=/weblog/ npm run build`.

## Change the look or name

- Name, tagline, author: `src/_data/site.json`
- Colors and fonts: the variables at the top of `src/css/style.css` (light and dark mode)
- Header/footer/nav: `src/_includes/base.njk`
