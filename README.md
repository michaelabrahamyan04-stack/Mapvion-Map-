# 🗺️ MAPVION

> Explore the world, find places, drop pins, and navigate an interactive map — right in your browser.

![Version](https://img.shields.io/badge/version-1.0.0-5b7cfa?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-16a34a?style=flat-square)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)

![HTML5](https://img.shields.io/badge/-HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/-CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/-JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Leaflet](https://img.shields.io/badge/-Leaflet-199900?style=flat-square&logo=leaflet&logoColor=white)
![OpenStreetMap](https://img.shields.io/badge/-OpenStreetMap-7EBC6F?style=flat-square&logo=openstreetmap&logoColor=white)

MAPVION is an **open-source interactive web map** for exploring locations around the world. It brings a Google-Maps-style experience — searching for places, finding your current position, and placing custom markers — into a clean, modern interface built entirely with web standards.

**No backend. No API keys. No account required.** Just open the page and start exploring. 🌍

---

## 🌍 About

MAPVION is designed to be a simple, beautiful way to explore the world from your browser. It combines the open data of [OpenStreetMap](https://www.openstreetmap.org) with the lightweight power of [Leaflet.js](https://leafletjs.com) to deliver a smooth, responsive mapping experience on both desktop and mobile.

The goal is a polished, production-style map application that stays easy to understand — for users *and* for developers who want to read the code, learn from it, or build on top of it.

## ✨ Features

- 🗺️ **Interactive world map** — pan, drag, and zoom anywhere on Earth
- 🔍 **Powerful search** — find cities, towns, addresses, and landmarks (powered by Nominatim)
- 📍 **Your location** — one click shows where you are, complete with an accuracy indicator
- 📌 **Custom markers** — click the pin button, then click the map to save a place
- 💬 **Clickable popups** — every marker shows its name, coordinates, and details
- 🗑️ **Marker management** — remove markers right from their popup
- 🧭 **Directions & ETA** — set a start and destination, see the route drawn on the map with **arrival time and distance** (powered by OSRM)
- 🌐 **Multilingual welcome** — on first launch, pick from 70+ languages; MAPVION greets you with an animated “Welcome :)” in your language
- 🎨 **Three map styles** — Voyager (colourful), Satellite (real imagery), and Dark (night mode); your choice is remembered
- ⚙️ **Settings drawer** — change your language anytime, switch map styles, tweak preferences (markers, motion), and clear saved data
- 💾 **Local persistence** — your markers survive a page reload (localStorage)
- ⚡ **Smooth animations** — flying between places, pulsing pins, polished transitions
- 📱 **Fully responsive** — a comfortable experience on desktop and mobile
- 🛟 **Friendly feedback** — loading states and helpful error messages, never silent failures
- ⌨️ **Keyboard friendly** — arrow keys navigate search results, `Esc` cancels

## 🛠️ Built With

| Technology | What it's used for |
| --- | --- |
| **HTML5** | Page structure and semantic markup |
| **CSS3** | Theming, layout, animations, and responsive design |
| **JavaScript** | All application logic (vanilla, no frameworks) |
| **Leaflet.js** | Interactive map rendering and controls |
| **OpenStreetMap** | Free map data and tile imagery |
| **Nominatim** | Free geocoding for the search feature |
| **OSRM** | Free, open-source routing engine for directions and ETA |

## 🚀 Getting Started

### Option A — Just open it (easiest)

1. **Download or clone** the repository:

   ```bash
   git clone https://github.com/your-username/mapvion.git
   cd mapvion
   ```

2. **Open `index.html`** in your browser — that's it. The map loads from public CDNs, so there's nothing to install.

### Option B — Local server (recommended)

Serving over `localhost` is recommended for the best experience, especially for the **current location** feature (browsers prefer a secure context).

With Python:

```bash
python -m http.server 8000
```

Or with Node.js:

```bash
npx serve .
```

Then visit **http://localhost:8000** in your browser.

> 💡 **Tip:** MAPVION loads Leaflet from a CDN, so an internet connection is needed for the map tiles and search to work.

## 📂 Project Structure

```
mapvion/
├── index.html              # Entry point — page structure, top bar, dialogs
├── style.css               # All styling — themes, layout, animations
├── script.js               # App logic — map, search, geolocation, markers
├── README.md               # This file
├── LICENSE                 # MIT license
├── .gitignore              # Files kept out of version control
└── assets/
    └── logo/
        └── mapvion-logo.svg    # MAPVION logo (also used as the favicon)
```

| File | Purpose |
| --- | --- |
| `index.html` | The single page: floating header with search, tool buttons, dialogs, and the map container. |
| `style.css` | Design tokens for light/dark themes, the modern UI (rounded cards, blur, shadows), Leaflet control restyling, and responsive rules. |
| `script.js` | Everything that makes the map live: tile layers, search, geolocation, custom markers, theme switching, toasts, and persistence. |
| `assets/logo/mapvion-logo.svg` | The MAPVION brand mark, used in the header and as the browser favicon. |

## 🗺️ Map Data

MAPVION displays **OpenStreetMap (OSM)** data through **Leaflet.js**, a lightweight open-source JavaScript library for interactive maps.

- **Voyager** tiles come from [CARTO](https://carto.com/attributions)'s free basemaps — a colourful, modern look.
- **Satellite** imagery comes from [Esri's World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) service.
- **Dark** uses CARTO's "Dark Matter" night-mode tiles.
- **Night styles** (Dark & Nebula) glow with NASA's **Black Marble** city lights, blended over the base map.
- All styles are free to use with attribution and need **no API keys**.
- **Search** uses **Nominatim**, the free geocoding service built on OpenStreetMap data — no API key required.
- **Routing** uses the free public [OSRM](https://project-osrm.org/) demo server for driving directions, distance, and arrival-time estimates.
- **Attribution** is displayed on the map, as required by the data licenses. Please keep it there.

## 🔮 Future Plans

Ideas on the roadmap — contributions welcome! 🤝

- 🧭 **Turn-by-turn voice guidance** with step-by-step directions
- 📍 **Route planning** between three or more stops
- ⭐ **Saved places** — favorites and collections
- 👤 **User accounts** to sync data across devices
- 🎨 **Even more map styles** — terrain, topos, and community styles
- 📏 **Distance measurement** tools
- 🏛️ **More detailed place information** (photos, reviews, opening hours)
- 📴 **Offline maps** for when you're off the grid

## 🤝 Contributing

MAPVION is open source and happy to grow. Here's how to contribute:

1. **Fork** the repository on GitHub.
2. **Create a branch** for your change:

   ```bash
   git checkout -b feature/your-amazing-idea
   ```

3. **Make your changes** — keep the code clean, comment where it helps, and test in your browser.
4. **Commit** with a clear message:

   ```bash
   git commit -m "Add: describe your change"
   ```

5. **Push** to your fork and open a **pull request**:

   ```bash
   git push origin feature/your-amazing-idea
   ```

Please keep contributions focused, friendly, and consistent with the existing style. Every PR is reviewed with 💙.

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Dark tiles © [CARTO](https://carto.com/attributions). Search by [Nominatim](https://nominatim.org/).

---

<div align="center">

**Made with ❤️ and a little bit of curiosity — go explore!** 🗺️

</div>
