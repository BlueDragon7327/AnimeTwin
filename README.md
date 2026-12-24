<div align="center">

<img src="docs/banner.svg" alt="AnimeTwin — Discover, collect, and keep track of anime" width="100%" />

<p>
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#getting-started">Getting started</a> &nbsp;·&nbsp;
  <a href="#project-structure">Project structure</a> &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a>
</p>

![HTML](https://img.shields.io/badge/HTML5-151619?style=flat-square&logo=html5&logoColor=E6A184)
![CSS](https://img.shields.io/badge/CSS3-151619?style=flat-square&logo=css3&logoColor=B5A6DF)
![JavaScript](https://img.shields.io/badge/JavaScript-151619?style=flat-square&logo=javascript&logoColor=E8D28B)
![Responsive](https://img.shields.io/badge/Responsive-Mobile_%26_Desktop-24252A?style=flat-square&labelColor=151619)

</div>

## Overview

AnimeTwin is a responsive anime discovery dashboard and personal library. Browse the catalog, organize your watchlist, save notes and ratings, and return to your recent episodes from one interface.

It runs in the browser with plain HTML, CSS, and JavaScript. Your library and preferences are stored on your device.

## Features

| Discover | Your library | Viewing tools |
| --- | --- | --- |
| Trending, popular, and highly rated shelves | Quick-save titles to Plan to Watch | Episode browser with numbered ranges |
| Search titles and filter by genre or format | Organize by watching status | Resume recent episodes |
| Sort results and load more pages | Search and sort your library | Sub and dub selection where supported |
| Surprise Me picks a random title | Private ratings and notes | Responsive player and popup option |

Additional tools include theme preferences, keyboard search with `/`, and JSON backup import/export.

## Getting started

### Run locally

Clone the repository and start a static server from the project folder.

```bash
git clone https://github.com/BlueDragon7327/AnimeTwin.git
cd AnimeTwin
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

On systems where the command is `python3`, use `python3 -m http.server 8000`. You can also open `index.html` directly, although a local server is recommended for consistent browser behavior.

### Requirements

- A modern web browser
- An internet connection for catalog data, artwork, and external player content
- Python only if you choose the local server command above

There is no build step or package installation.

## Project structure

```text
AnimeTwin/
├── index.html       # App markup, core state, and catalog logic
├── studio.css       # Interface styles and responsive layouts
├── studio.js        # Library, accessibility, and UI enhancements
├── landscape.svg    # Local spotlight fallback artwork
└── docs/
    └── banner.svg   # README artwork
```

## How it works

- **Catalog** — Anime metadata is fetched from the [AniList GraphQL API](https://docs.anilist.co/).
- **Playback** — The app uses a third-party embedded player. Availability depends on the provider and title.
- **Storage** — Library entries, watch progress, notes, ratings, and preferences use browser `localStorage`. Export a JSON backup before clearing browser data.
- **Layout** — Responsive breakpoints adapt navigation, cards, and the player to phones, tablets, and desktops.

AnimeTwin is an independent project and is not affiliated with AniList. External services have their own terms and availability.

---

<div align="center">
  <sub>Built for a more organized watchlist.</sub>
</div>
