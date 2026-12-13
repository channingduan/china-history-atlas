<div align="center">

# China History Atlas (`华夏五千年 · 动态历史地理图册`)

**An interactive 5,000-year historical atlas of China built on real geographic projections, smooth territory morphing, ancient-modern comparisons, and all 34 modern provinces.**

[简体中文](./README.md) | English

[![CI](https://img.shields.io/badge/CI-TypeScript%20%2B%20Vitest-2E7D67?style=flat-square)](./.github/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-3A7CA5?style=flat-square)](https://react.dev/)
[![D3-geo](https://img.shields.io/badge/D3--geo-Albers%20Equal--Area-D67D29?style=flat-square)](https://d3js.org/d3-geo)
[![License: MIT](https://img.shields.io/badge/License-MIT-B92B27?style=flat-square)](./LICENSE)

</div>

> 🌐 **Live Demo (GitHub Pages)**: Enable GitHub Actions in `Settings → Pages` after pushing to access your live deployment at `https://channingduan.github.io/china-history-atlas/`.

---

## Screenshots

| High Tang Empire (648 CE) & 28-Epoch Ribbon | Modern PRC: All 34 Provinces & Capitals |
| :---: | :---: |
| ![High Tang Empire and Timeline](./docs/images/high-tang.png) | ![Modern China 34 Provinces and Capitals](./docs/images/prc-34-provinces.png) |

| 28-Epoch Quick Jump Catalog | Southern Song, Jin, Xi Xia & Yellow River Shift |
| :---: | :---: |
| ![28-Epoch Historical Catalog](./docs/images/timeline-catalog.png) | ![Southern Song and Jin Confrontation](./docs/images/song-jin-confrontation.png) |

---

## Key Features

### 1. Real Geographic Basemap & Coastline Clipping
- **China Albers Equal-Area Conic Projection**: Uses `d3.geoConicEqualArea()` (`parallels([25, 47])`, `rotate([-104, 0])`) so historical polities and modern administrative boundaries share an identical true spatial frame.
- **100% Offline Vector Basemap**: Bundles `world-atlas` (`1:50m`) coastlines and neighboring borders alongside simplified modern China provincial GeoJSON, clipping every historical territory cleanly to the real landmass via SVG `<clipPath>`.
- **Dynamic Historical Hydrology & Fortifications**: Features physiographic relief, mountain ranges, major rivers/lakes, **three historical courses of the Yellow River** (pre-1194 north, 1194–1855 Huai capture south, 1855–present Shandong north), the **Grand Canal** (from 605 CE), and **four Great Wall eras** (Warring States, Qin, Han, Ming).

### 2. Continuous 5,000-Year Timeline & Smooth Morphing
- **28 Curated Epochs (3000 BCE – 2026 CE)**: From Neolithic pluralist civilizations (Yangshao, Liangzhu, Hongshan, Taosi, Shijiahe) through Xia, Shang, Zhou, Spring & Autumn, Warring States, Qin, Han, Three Kingdoms, Jin, Northern & Southern Dynasties, Sui, Tang, Five Dynasties, Song/Liao/Jin/Xi Xia, Yuan, Ming, Qing, ROC, and PRC.
- **Smooth Polygon Morphing (`flubber`)**: Matches continuous polities across epochs by `lineageId` for smooth boundary interpolation, paired with graceful crossfades for splits/unifications and animated capital relocation arcs.
- **Synchronized Era & Reign Ticker**: Non-linear epoch-weighted timeline with explicit labels inside all 28 ribbon segments, 24 boundary year ticks, a 4-column **28-Epoch Catalog**, and real-time ruler & era-name (`年号`) tracking.

### 3. Ancient–Modern Comparison & 34 PRC Provinces
- **3-Way Place Name Switcher**: Toggle instantaneously between `Ancient + Modern`, `Ancient Only`, and `Modern Only`.
- **Modern 34-Province Overlay**: Toggle modern provincial dashed boundaries at any point in history with an adjustable `10%–100%` opacity slider.
- **Ghost Territory Comparison**: Overlay any epoch's silhouette (e.g., High Tang, High Qing, or Modern PRC) as a crisp dashed outline over any other era.
- **60+ City Evolution Cards**: Click any capital or strategic city to inspect its full historical name evolution chain and jump directly to those eras.
- **Complete Modern China View**: Graph-colored 34 provincial-level divisions (23 provinces, 5 autonomous regions, 4 municipalities, 2 SARs) with anti-collision capital markers and a searchable InfoDrawer directory.

---

## Controls & Shortcuts

| Action / Shortcut | Description |
|---|---|
| `Space` | Play / pause the 5,000-year timeline |
| `←` / `→` | Jump to previous / next epoch |
| `Esc` | Clear city popover & polity highlight |
| Scroll / Drag | Smooth zoom & pan (`d3-zoom`) with inverse-scaled crisp labels |
| Camera Presets | Fly smoothly to `Overview`, `Central Plains`, `Western Regions`, `Jiangnan`, or `Northeast` |
| Click City / Province | Open historical name evolution card and highlight division |

---

## Quick Start

### Prerequisites
- Node.js `>= 18` (recommended `20+` or `22+`)
- npm `>= 9`

### Local Development

```bash
# 1. Clone and install dependencies
git clone https://github.com/channingduan/china-history-atlas.git
cd china-history-atlas
npm install

# 2. Start Vite dev server (http://localhost:5173)
npm run dev

# 3. Typecheck, run tests, and build for production
npm run typecheck
npm test
npm run build
```

---

## Documentation

- [Architecture & Cartographic Engine](./docs/ARCHITECTURE.md)
- [Historical Data Schema & Extension Guide](./docs/DATA_GUIDE.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Changelog](./CHANGELOG.md)

---

## Data Sources & Disclaimer

- **World Coastlines & Borders**: [Natural Earth](https://www.naturalearthdata.com/) via [`world-atlas`](https://github.com/topojson/world-atlas) (`50m`).
- **Modern China Provincial Boundaries**: Simplified offline GeoJSON stored in `src/data/geo/china-provinces.json` (generated by `scripts/fetch-china-geo.mjs`).
- **Historical Boundaries**: Schematic educational approximations informed by standard historical atlases (such as Tan Qixiang's *The Historical Atlas of China*) designed for macro-level historical visualization, not surveying or legal demarcation. Corrections via our [Historical Data Fix Issue Template](./.github/ISSUE_TEMPLATE/historical_data_fix.yml) are warmly welcomed.

---

## License

Released under the [MIT License](./LICENSE).
