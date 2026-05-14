import { useState } from 'react'

function formatArea(m2) {
  if (m2 === null || m2 === undefined) return null
  return {
    m2: m2.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' m²',
    km2: (m2 / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' km²',
    ha: (m2 / 10_000).toLocaleString('en-US', { maximumFractionDigits: 3 }) + ' ha',
    acres: (m2 / 4046.856).toLocaleString('en-US', { maximumFractionDigits: 3 }) + ' ac',
    ft2: (m2 * 10.7639).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ft²',
  }
}

function formatDistance(m) {
  if (m === null || m === undefined) return null
  return {
    m: m.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' m',
    km: (m / 1000).toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' km',
    mi: (m / 1609.344).toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' mi',
    ft: (m * 3.28084).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ft',
    nm: (m / 1852).toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' nm',
  }
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button
      onClick={copy}
      className="text-white/30 hover:text-[#00d4ff] transition-colors cursor-pointer flex-shrink-0"
      title="Copy"
      aria-label="Copy value"
    >
      {copied
        ? <svg className="w-3.5 h-3.5 text-[#00d4ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        : <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
      }
    </button>
  )
}

function UnitRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0">
      <span className="font-body text-white/40 text-xs w-10 flex-shrink-0">{label}</span>
      <span className="font-heading font-500 text-white/80 text-sm flex-1 text-right mr-2">{value}</span>
      <CopyButton text={value} />
    </div>
  )
}

export default function MeasurementPanel({ measurements, coords, activeTool, drawingPoints }) {
  const hasMeasurements = measurements.length > 0
  const isDrawing = activeTool && drawingPoints > 0

  return (
    <div className="flex flex-col gap-3 min-w-0">
      {/* Live drawing feedback */}
      {isDrawing && (
        <div className="glass-cyan rounded-xl px-3 py-2.5">
          <div className="font-body text-[#00d4ff]/70 text-[10px] uppercase tracking-wider mb-1">Drawing</div>
          <div className="font-heading font-600 text-[#00d4ff] text-sm">
            {drawingPoints} point{drawingPoints !== 1 ? 's' : ''} placed
          </div>
          <div className="font-body text-white/40 text-xs mt-0.5">
            {activeTool === 'radius'
              ? 'Click to set radius endpoint'
              : 'Double-click to finish'
            }
          </div>
        </div>
      )}

      {/* Measurements list */}
      {hasMeasurements && (
        <div className="flex flex-col gap-2">
          <div className="font-body text-white/40 text-[10px] uppercase tracking-wider px-1">Results</div>
          {measurements.map((m, i) => {
            const areaFmt = m.type === 'area' || m.type === 'radius' ? formatArea(m.area) : null
            const distFmt = m.type === 'distance' || m.type === 'area' || m.type === 'radius'
              ? formatDistance(m.perimeter || m.distance || m.circumference)
              : null

            return (
              <div key={i} className="glass rounded-xl px-3 py-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: m.type === 'area' ? '#00d4ff' : m.type === 'radius' ? '#a855f7' : '#7c3aed' }}
                    />
                    <span className="font-heading font-600 text-white/80 text-xs capitalize">{m.type} #{i + 1}</span>
                  </div>
                </div>

                {areaFmt && (
                  <div className="mb-2">
                    <div className="font-body text-white/30 text-[10px] uppercase tracking-wider mb-1">Area</div>
                    {Object.entries(areaFmt).map(([k, v]) => (
                      <UnitRow key={k} label={k} value={v} />
                    ))}
                  </div>
                )}

                {distFmt && (
                  <div>
                    <div className="font-body text-white/30 text-[10px] uppercase tracking-wider mb-1">
                      {m.type === 'area' ? 'Perimeter' : m.type === 'radius' ? 'Circumference' : 'Distance'}
                    </div>
                    {Object.entries(distFmt).map(([k, v]) => (
                      <UnitRow key={k} label={k} value={v} />
                    ))}
                  </div>
                )}

                {m.type === 'radius' && (
                  <div className="mt-2">
                    <div className="font-body text-white/30 text-[10px] uppercase tracking-wider mb-1">Radius</div>
                    {Object.entries(formatDistance(m.radius)).map(([k, v]) => (
                      <UnitRow key={k} label={k} value={v} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Coordinates */}
      {coords && (
        <div className="glass rounded-xl px-3 py-2.5">
          <div className="font-body text-white/30 text-[10px] uppercase tracking-wider mb-1.5">Cursor</div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-body text-white/40 text-xs">Lat</span>
              <span className="font-heading font-500 text-white/70 text-xs">{coords.lat.toFixed(6)}°</span>
              <CopyButton text={`${coords.lat.toFixed(6)}`} />
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-white/40 text-xs">Lng</span>
              <span className="font-heading font-500 text-white/70 text-xs">{coords.lng.toFixed(6)}°</span>
              <CopyButton text={`${coords.lng.toFixed(6)}`} />
            </div>
          </div>
        </div>
      )}

      {!hasMeasurements && !isDrawing && (
        <div className="glass rounded-xl px-3 py-4 text-center">
          <svg className="w-8 h-8 text-white/15 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <div className="font-body text-white/25 text-xs">Select a tool and<br />click on the map</div>
        </div>
      )}
    </div>
  )
}
