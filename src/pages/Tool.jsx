import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import * as turf from '@turf/turf'
import SearchBar from '../components/map/SearchBar'
import Toolbar from '../components/map/Toolbar'
import MeasurementPanel from '../components/map/MeasurementPanel'

// Fix Leaflet default markers for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const TILES = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attr: 'Tiles &copy; Esri',
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap contributors',
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenTopoMap',
  },
}

export default function Tool() {
  const mapDivRef = useRef(null)
  const mapRef = useRef(null)
  const tileRef = useRef(null)
  const drawLayerRef = useRef(null)
  const previewLayerRef = useRef(null)
  const pointsRef = useRef([])
  const vertexMarkersRef = useRef([])
  const activeToolRef = useRef(null)

  const [activeTool, setActiveTool] = useState(null)
  const [measurements, setMeasurements] = useState([])
  const [coords, setCoords] = useState(null)
  const [tileMode, setTileMode] = useState('satellite')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [drawingPoints, setDrawingPoints] = useState(0)

  // Keep ref in sync with state
  useEffect(() => { activeToolRef.current = activeTool }, [activeTool])

  // Init Leaflet map
  useEffect(() => {
    if (mapRef.current || !mapDivRef.current) return

    const map = L.map(mapDivRef.current, {
      center: [38.736, -9.142],
      zoom: 6,
      zoomControl: false,
    })

    L.control.zoom({ position: 'bottomright' }).addTo(map)

    tileRef.current = L.tileLayer(TILES.satellite.url, {
      attribution: TILES.satellite.attr,
      maxZoom: 19,
    }).addTo(map)

    drawLayerRef.current = L.layerGroup().addTo(map)
    previewLayerRef.current = L.layerGroup().addTo(map)

    mapRef.current = map

    // Cursor coords
    map.on('mousemove', e => setCoords({ lat: e.latlng.lat, lng: e.latlng.lng }))
    map.on('mouseout', () => setCoords(null))

    // Preview while drawing
    map.on('mousemove', e => {
      const tool = activeToolRef.current
      if (!tool || pointsRef.current.length === 0) {
        previewLayerRef.current?.clearLayers()
        return
      }
      previewLayerRef.current.clearLayers()
      const pts = [...pointsRef.current.map(p => [p[0], p[1]]), [e.latlng.lat, e.latlng.lng]]

      if (tool === 'area') {
        L.polyline(pts, { color: 'rgba(0,212,255,0.5)', dashArray: '6 4', weight: 1.5 }).addTo(previewLayerRef.current)
        if (pts.length >= 3) {
          L.polyline([pts[pts.length - 1], pts[0]], { color: 'rgba(0,212,255,0.3)', dashArray: '6 4', weight: 1 }).addTo(previewLayerRef.current)
        }
      } else if (tool === 'distance') {
        L.polyline(pts, { color: 'rgba(124,58,237,0.6)', dashArray: '6 4', weight: 2 }).addTo(previewLayerRef.current)
      } else if (tool === 'radius' && pointsRef.current.length === 1) {
        const center = pointsRef.current[0]
        const r = map.distance(
          L.latLng(center[0], center[1]),
          e.latlng
        )
        L.circle(center, { radius: r, color: 'rgba(168,85,247,0.55)', dashArray: '6 4', fillOpacity: 0.04, weight: 1.5 }).addTo(previewLayerRef.current)
        L.polyline([center, [e.latlng.lat, e.latlng.lng]], { color: 'rgba(168,85,247,0.5)', dashArray: '4 3', weight: 1.5 }).addTo(previewLayerRef.current)
      }
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, []) // eslint-disable-line

  // Switch tiles
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (tileRef.current) map.removeLayer(tileRef.current)
    tileRef.current = L.tileLayer(TILES[tileMode].url, {
      attribution: TILES[tileMode].attr,
      maxZoom: tileMode === 'topo' ? 17 : 19,
    }).addTo(map)
  }, [tileMode])

  // Reset drawing when tool changes
  useEffect(() => {
    previewLayerRef.current?.clearLayers()
    vertexMarkersRef.current.forEach(m => drawLayerRef.current?.removeLayer(m))
    vertexMarkersRef.current = []
    pointsRef.current = []
    setDrawingPoints(0)
  }, [activeTool])

  const addVertex = useCallback((latlng) => {
    const map = mapRef.current
    if (!map) return
    const pt = [latlng.lat, latlng.lng]
    pointsRef.current = [...pointsRef.current, pt]
    setDrawingPoints(pointsRef.current.length)

    const color = activeToolRef.current === 'distance' ? '#7c3aed' : activeToolRef.current === 'radius' ? '#a855f7' : '#00d4ff'
    const marker = L.circleMarker(latlng, {
      radius: 5,
      color,
      fillColor: color,
      fillOpacity: 1,
      weight: 2,
    }).addTo(drawLayerRef.current)
    vertexMarkersRef.current = [...vertexMarkersRef.current, marker]
  }, [])

  const finishDrawing = useCallback(() => {
    const map = mapRef.current
    const tool = activeToolRef.current
    const pts = pointsRef.current
    if (!map || !tool || pts.length === 0) return

    previewLayerRef.current?.clearLayers()
    vertexMarkersRef.current.forEach(m => drawLayerRef.current?.removeLayer(m))
    vertexMarkersRef.current = []
    pointsRef.current = []
    setDrawingPoints(0)

    if (tool === 'area' && pts.length >= 3) {
      L.polygon(pts, {
        color: '#00d4ff',
        weight: 2,
        fillColor: '#00d4ff',
        fillOpacity: 0.08,
      }).addTo(drawLayerRef.current)

      const turfPoly = turf.polygon([[
        ...pts.map(p => [p[1], p[0]]),
        [pts[0][1], pts[0][0]],
      ]])
      const areaM2 = turf.area(turfPoly)

      let perimeterM = 0
      const ring = [...pts, pts[0]]
      for (let i = 0; i < ring.length - 1; i++) {
        perimeterM += map.distance(
          L.latLng(ring[i][0], ring[i][1]),
          L.latLng(ring[i + 1][0], ring[i + 1][1])
        )
      }
      setMeasurements(prev => [...prev, { type: 'area', area: areaM2, perimeter: perimeterM }])

    } else if (tool === 'distance' && pts.length >= 2) {
      L.polyline(pts, { color: '#7c3aed', weight: 2.5 }).addTo(drawLayerRef.current)
      let totalM = 0
      for (let i = 0; i < pts.length - 1; i++) {
        totalM += map.distance(
          L.latLng(pts[i][0], pts[i][1]),
          L.latLng(pts[i + 1][0], pts[i + 1][1])
        )
      }
      setMeasurements(prev => [...prev, { type: 'distance', distance: totalM }])

    } else if (tool === 'radius' && pts.length === 2) {
      const r = map.distance(L.latLng(pts[0][0], pts[0][1]), L.latLng(pts[1][0], pts[1][1]))
      L.circle(pts[0], { radius: r, color: '#a855f7', weight: 2, fillColor: '#a855f7', fillOpacity: 0.06 }).addTo(drawLayerRef.current)
      L.polyline(pts, { color: '#a855f7', weight: 1.5, dashArray: '4 3' }).addTo(drawLayerRef.current)
      setMeasurements(prev => [...prev, { type: 'radius', radius: r, area: Math.PI * r * r, circumference: 2 * Math.PI * r }])
    }
  }, [])

  // Map click / dblclick handlers
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const onClick = e => {
      if (!activeToolRef.current) return

      if (activeToolRef.current === 'radius') {
        if (pointsRef.current.length === 0) {
          addVertex(e.latlng)
        } else if (pointsRef.current.length === 1) {
          addVertex(e.latlng)
          setTimeout(finishDrawing, 0)
        }
        return
      }

      addVertex(e.latlng)
    }

    const onDblClick = e => {
      if (!activeToolRef.current || activeToolRef.current === 'radius') return
      L.DomEvent.stop(e)
      const minPts = activeToolRef.current === 'area' ? 3 : 2
      if (pointsRef.current.length >= minPts) finishDrawing()
    }

    map.on('click', onClick)
    map.on('dblclick', onDblClick)
    return () => {
      map.off('click', onClick)
      map.off('dblclick', onDblClick)
    }
  }, [activeTool, addVertex, finishDrawing])

  const handleSearchResult = useCallback((result) => {
    const map = mapRef.current
    if (!map) return
    if (result.bbox) {
      map.fitBounds([[result.bbox[0], result.bbox[2]], [result.bbox[1], result.bbox[3]]], { padding: [20, 20] })
    } else {
      map.setView([result.lat, result.lng], 14)
    }
  }, [])

  const handleClear = useCallback(() => {
    drawLayerRef.current?.clearLayers()
    previewLayerRef.current?.clearLayers()
    vertexMarkersRef.current = []
    pointsRef.current = []
    setDrawingPoints(0)
    setMeasurements([])
  }, [])

  const handleToolChange = useCallback((tool) => {
    setActiveTool(tool)
  }, [])

  // Cursor style
  const cursor = activeTool ? 'crosshair' : 'grab'

  return (
    <div className="w-full h-screen bg-[#0a0a0f] flex overflow-hidden" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      {/* Map */}
      <div className="flex-1 relative">
        <div
          ref={mapDivRef}
          className="w-full h-full"
          style={{ cursor }}
        />

        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 z-[500] flex items-center gap-3 pointer-events-none">
          {/* Logo */}
          <Link
            to="/"
            className="glass rounded-xl px-3 py-2 flex items-center gap-2 pointer-events-auto cursor-pointer hover:border-[#00d4ff]/20 transition-all"
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6 flex-shrink-0">
              <circle cx="16" cy="16" r="13" fill="none" stroke="#00d4ff" strokeWidth="1.5" strokeDasharray="4 2" />
              <path d="M9 16 L16 9 L23 16 L16 23 Z" fill="none" stroke="#7c3aed" strokeWidth="2" />
              <circle cx="16" cy="16" r="2.5" fill="#00d4ff" />
            </svg>
            <span className="font-heading font-700 text-white text-sm hidden sm:block">
              Terrain<span className="text-[#00d4ff]">Calc</span>
            </span>
          </Link>

          {/* Search */}
          <div className="flex-1 pointer-events-auto">
            <SearchBar onResult={handleSearchResult} />
          </div>

          {/* Tile switcher */}
          <div className="glass rounded-xl flex overflow-hidden pointer-events-auto">
            {Object.keys(TILES).map(mode => (
              <button
                key={mode}
                onClick={() => setTileMode(mode)}
                className="px-3 py-2 text-xs font-heading capitalize transition-all duration-200 cursor-pointer"
                style={{
                  background: tileMode === mode ? 'rgba(0,212,255,0.12)' : 'transparent',
                  color: tileMode === mode ? '#00d4ff' : 'rgba(255,255,255,0.4)',
                  borderRight: mode !== 'topo' ? '1px solid rgba(255,255,255,0.07)' : 'none',
                }}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Sidebar toggle */}
          <button
            onClick={() => setSidebarOpen(p => !p)}
            className="glass rounded-xl p-2 pointer-events-auto cursor-pointer hover:border-white/15 transition-all"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {sidebarOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              }
            </svg>
          </button>
        </div>

        {/* Active tool hint */}
        {activeTool && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[500] glass-cyan rounded-xl px-4 py-2 pointer-events-none">
            <span className="font-body text-[#00d4ff] text-sm">
              {activeTool === 'area' && `${drawingPoints > 0 ? `${drawingPoints} pts — ` : ''}Click to add points · Double-click to close polygon`}
              {activeTool === 'distance' && `${drawingPoints > 0 ? `${drawingPoints} pts — ` : ''}Click to add waypoints · Double-click to finish`}
              {activeTool === 'radius' && (drawingPoints === 0 ? 'Click to set center point' : 'Click to set radius')}
            </span>
          </div>
        )}
      </div>

      {/* Sidebar */}
      {sidebarOpen && (
        <div
          className="w-64 h-full flex flex-col gap-0 border-l border-white/5 overflow-y-auto tool-sidebar"
          style={{ background: 'rgba(10,10,15,0.97)', backdropFilter: 'blur(16px)' }}
        >
          <div className="p-4 border-b border-white/5">
            <Toolbar
              activeTool={activeTool}
              onToolChange={handleToolChange}
              onClear={handleClear}
              measurementCount={measurements.length}
            />
          </div>

          <div className="p-4 flex-1">
            <MeasurementPanel
              measurements={measurements}
              coords={coords}
              activeTool={activeTool}
              drawingPoints={drawingPoints}
            />
          </div>

          <div className="p-4 border-t border-white/5">
            <div className="flex items-center justify-between">
              <a
                href="https://github.com/SoldergG"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-white/25 text-xs hover:text-white/50 transition-colors cursor-pointer"
              >
                @SoldergG
              </a>
              <a
                href="https://solderg.github.io"
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-white/25 text-xs hover:text-[#00d4ff]/60 transition-colors cursor-pointer"
              >
                Portfolio
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
