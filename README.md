# TerrainCalc

**Satellite terrain measurement tool — measure land area, distances and more directly from satellite imagery.**

Live at: [terraincalc.vercel.app](https://terraincalc.vercel.app)

---

## Features

| Tool | Description |
|------|-------------|
| **Area Measurement** | Draw polygons on satellite imagery, get instant area in m², km², hectares, acres, and ft² |
| **Distance Measurement** | Multi-segment distance measurement with geodesic accuracy |
| **Radius Tool** | Set a center point and radius, see circular area coverage |
| **Location Search** | Search any address, city, or landmark via Nominatim/OpenStreetMap |
| **Live Coordinates** | Real-time lat/lng display as you hover over the map |
| **Copy Results** | One-click copy for any measurement value |
| **Multi-layer Maps** | Switch between Satellite (Esri), Street (OSM), and Topo views |

## Tech Stack

- **Frontend**: React 18 + Vite
- **3D Landing**: Three.js (custom GLSL shaders, procedural Earth)
- **Maps**: Leaflet.js with Esri / OSM tile providers
- **Measurements**: Turf.js (geodesic area and distance)
- **Geocoding**: Nominatim (OpenStreetMap) — free, no API key needed
- **Styling**: Tailwind CSS v3
- **Deployment**: Vercel

## Getting Started

```bash
# Clone
git clone https://github.com/SoldergG/TerrainCalc.git
cd TerrainCalc

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## How to Use

1. **Open the Tool** — Click "Launch Tool" or go to `/tool`
2. **Search a location** — Type any address in the search bar
3. **Select a tool** — Choose Area, Distance, or Radius in the sidebar
4. **Click on the map** — Place measurement points
5. **Finish** — Double-click to close polygon/line; for Radius just click twice
6. **Read results** — Measurements appear instantly in the sidebar panel

## Map Layers

| Layer | Source | Best For |
|-------|--------|----------|
| Satellite | Esri World Imagery | Land measurement, terrain analysis |
| Street | OpenStreetMap | Navigation, address lookup |
| Topo | OpenTopoMap | Elevation, terrain understanding |

## Attribution

- Satellite tiles © [Esri](https://www.esri.com)
- Street tiles © [OpenStreetMap](https://www.openstreetmap.org) contributors
- Geocoding © [Nominatim](https://nominatim.org)
- Measurements powered by [Turf.js](https://turfjs.org)

## Author

Built by **[@SoldergG](https://github.com/SoldergG)** — [Portfolio](https://solderg.github.io)

---

*Free to use. No sign-up required. All calculations run in the browser.*
