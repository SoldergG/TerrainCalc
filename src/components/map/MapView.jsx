import { useEffect, useRef, useState, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import * as turf from '@turf/turf'

// Fix default marker icons for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const TILE_LAYERS = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and GIS User Community',
    maxZoom: 19,
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap',
    maxZoom: 17,
  },
}

export default function MapView({ activeTool, onCoordsChange, onMeasurementAdd, onClear, clearSignal }) {
  const mapRef = useRef(null)
  const leafletRef = useRef(null)
  const tileLayerRef = useRef(null)
  const drawingLayerRef = useRef(null)
  const previewLayerRef = useRef(null)
  const markersRef = useRef([])
  const pointsRef = useRef([])
  const activeToolRef = useRef(activeTool)
  const [tileMode, setTileMode] = useState('satellite')

  // Keep ref in sync
  useEffect(() => { activeToolRef.current = activeTool }, [activeTool])

  // Init map
  useEffect(() => {
    if (leafletRef.current) return

    const map = L.map(mapRef.current, {
      center: [38.736, -9.142],
      zoom: 6,
      zoomControl: false,
    })

    L.control.zoom({ position: 'bottomright' }).addTo(map)

    const tile = TILE_LAYERS.satellite
    tileLayerRef.current = L.tileLayer(tile.url, {
      attribution: tile.attribution,
      maxZoom: tile.maxZoom,
    }).addTo(map)

    drawingLayerRef.current = L.layerGroup().addTo(map)
    previewLayerRef.current = L.layerGroup().addTo(map)

    leafletRef.current = map

    // Mouse move
    map.on('mousemove', (e) => {
      onCoordsChange({ lat: e.latlng.lat, lng: e.latlng.lng })

      // Preview line/polygon
      const tool = activeToolRef.current
      if (!tool || pointsRef.current.length === 0) return

      previewLayerRef.current.clearLayers()
      const pts = [...pointsRef.current, [e.latlng.lat, e.latlng.lng]]

      if (tool === 'area') {
        L.polyline(pts, { color: 'rgba(0,212,255,0.5)', dashArray: '6 4', weight: 1.5, className: 'measure-preview' }).addTo(previewLayerRef.current)
        if (pts.length >= 3) {
          L.polyline([pts[pts.length - 1], pts[0]], { color: 'rgba(0,212,255,0.3)', dashArray: '6 4', weight: 1 }).addTo(previewLayerRef.current)
        }
      } else if (tool === 'distance') {
        L.polyline(pts, { color: 'rgba(124,58,237,0.6)', dashArray: '6 4', weight: 2 }).addTo(previewLayerRef.current)
      } else if (tool === 'radius' && pointsRef.current.length === 1) {
        const center = pointsRef.current[0]
        const radiusM = map.distance(L.latLng(center[0], center[1]), L.latLng(e.latlng.lat, e.latlng.lng))
        L.circle(center, { radius: radiusM, color: 'rgba(168,85,247,0.5)', dashArray: '6 4', fillOpacity: 0.03, weight: 1.5 }).addTo(previewLayerRef.current)
        L.polyline([center, [e.latlng.lat, e.latlng.lng]], { color: 'rgba(168,85,247,0.5)', dashArray: '4 3', weight: 1.5 }).addTo(previewLayerRef.current)
      }
    })

    map.on('mouseleave', () => onCoordsChange(null))

    return () => {
      map.remove()
      leafletRef.current = null
    }
  }, []) // eslint-disable-line

  // Switch tile layer
  useEffect(() => {
    const map = leafletRef.current
    if (!map) return
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current)
    const tile = TILE_LAYERS[tileMode]
    tileLayerRef.current = L.tileLayer(tile.url, {
      attribution: tile.attribution,
      maxZoom: tile.maxZoom,
    }).addTo(map)
  }, [tileMode])

  // Clear all drawings
  useEffect(() => {
    const map = leafletRef.current
    if (!map) return
    drawingLayerRef.current?.clearLayers()
    previewLayerRef.current?.clearLayers()
    markersRef.current.forEach(m => map.removeLayer(m))
    markersRef.current = []
    pointsRef.current = []
  }, [clearSignal])

  // When tool changes, reset drawing state
  useEffect(() => {
    previewLayerRef.current?.clearLayers()
    pointsRef.current = []
    markersRef.current.forEach(m => leafletRef.current?.removeLayer(m))
    markersRef.current = []
  }, [activeTool])

  const addVertex = useCallback((latlng) => {
    const map = leafletRef.current
    if (!map) return
    const pt = [latlng.lat, latlng.lng]
    pointsRef.current = [...pointsRef.current, pt]

    // Vertex marker
    const marker = L.circleMarker(latlng, {
      radius: 5,
      color: activeToolRef.current === 'distance' ? '#7c3aed' : activeToolRef.current === 'radius' ? '#a855f7' : '#00d4ff',
      fillColor: activeToolRef.current === 'distance' ? '#7c3aed' : activeToolRef.current === 'radius' ? '#a855f7' : '#00d4ff',
      fillOpacity: 1,
      weight: 2,
    }).addTo(drawingLayerRef.current)
    markersRef.current = [...markersRef.current, marker]
  }, [])

  const finishDrawing = useCallback(() => {
    const map = leafletRef.current
    if (!map) return
    const tool = activeToolRef.current
    const pts = pointsRef.current

    previewLayerRef.current?.clearLayers()
    markersRef.current.forEach(m => drawingLayerRef.current?.removeLayer(m))
    markersRef.current = []
    pointsRef.current = []

    if (tool === 'area' && pts.length >= 3) {
      L.polygon(pts, {
        color: '#00d4ff',
        weight: 2,
        fillColor: '#00d4ff',
        fillOpacity: 0.08,
        className: 'measure-polygon',
      }).addTo(drawingLayerRef.current)

      const turfPoly = turf.polygon([[...pts.map(p => [p[1], p[0]]), [pts[0][1], pts[0][0]]]])
      const areaM2 = turf.area(turfPoly)
      const ringCoords = [...pts.map(p => [p[1], p[0]]), [pts[0][1], pts[0][0]]]
      let perimeterM = 0
      for (let i = 0; i < ringCoords.length - 1; i++) {
        perimeterM += map.distance(
          L.latLng(ringCoords[i][1], ringCoords[i][0]),
          L.latLng(ringCoords[i + 1][1], ringCoords[i + 1][0])
        )
      }

      onMeasurementAdd({ type: 'area', area: areaM2, perimeter: perimeterM })
    } else if (tool === 'distance' && pts.length >= 2) {
      L.polyline(pts, {
        color: '#7c3aed',
        weight: 2.5,
        className: 'measure-line',
      }).addTo(drawingLayerRef.current)

      let totalM = 0
      for (let i = 0; i < pts.length - 1; i++) {
        totalM += map.distance(
          L.latLng(pts[i][0], pts[i][1]),
          L.latLng(pts[i + 1][0], pts[i + 1][1])
        )
      }
      onMeasurementAdd({ type: 'distance', distance: totalM })
    } else if (tool === 'radius' && pts.length === 2) {
      const radiusM = map.distance(
        L.latLng(pts[0][0], pts[0][1]),
        L.latLng(pts[1][0], pts[1][1])
      )
      L.circle(pts[0], {
        radius: radiusM,
        color: '#a855f7',
        weight: 2,
        fillColor: '#a855f7',
        fillOpacity: 0.06,
      }).addTo(drawingLayerRef.current)
      L.polyline(pts, { color: '#a855f7', weight: 1.5, dashArray: '4 3' }).addTo(drawingLayerRef.current)

      const areaM2 = Math.PI * radiusM * radiusM
      const circumference = 2 * Math.PI * radiusM
      onMeasurementAdd({ type: 'radius', radius: radiusM, area: areaM2, circumference })
    }
  }, [onMeasurementAdd])

  // Map click handler
  useEffect(() => {
    const map = leafletRef.current
    if (!map) return

    const onClick = (e) => {
      if (!activeToolRef.current) return

      if (activeToolRef.current === 'radius') {
        const pts = pointsRef.current
        if (pts.length === 0) {
          addVertex(e.latlng)
        } else if (pts.length === 1) {
          addVertex(e.latlng)
          finishDrawing()
        }
        return
      }

      addVertex(e.latlng)
    }

    const onDblClick = (e) => {
      if (!activeToolRef.current) return
      if (activeToolRef.current === 'radius') return
      L.DomEvent.stop(e)
      if (pointsRef.current.length >= (activeToolRef.current === 'area' ? 3 : 2)) {
        finishDrawing()
      }
    }

    map.on('click', onClick)
    map.on('dblclick', onDblClick)

    return () => {
      map.off('click', onClick)
      map.off('dblclick', onDblClick)
    }
  }, [activeTool, addVertex, finishDrawing])

  // Navigate to search result
  const navigateTo = useCallback((result) => {
    const map = leafletRef.current
    if (!map) return
    if (result.bbox) {
      map.fitBounds([
        [result.bbox[0], result.bbox[2]],
        [result.bbox[1], result.bbox[3]],
      ], { padding: [20, 20] })
    } else {
      map.setView([result.lat, result.lng], 14)
    }
  }, [])

  return { mapRef, navigateTo, tileMode, setTileMode }
}
