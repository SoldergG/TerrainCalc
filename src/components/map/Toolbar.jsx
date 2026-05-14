const TOOLS = [
  {
    id: 'area',
    label: 'Area',
    shortcut: 'A',
    color: '#00d4ff',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
  },
  {
    id: 'distance',
    label: 'Distance',
    shortcut: 'D',
    color: '#7c3aed',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    ),
  },
  {
    id: 'radius',
    label: 'Radius',
    shortcut: 'R',
    color: '#a855f7',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 1v4M12 19v4M1 12h4M19 12h4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
      </svg>
    ),
  },
]

export default function Toolbar({ activeTool, onToolChange, onClear, measurementCount }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="font-body text-white/40 text-[10px] uppercase tracking-wider px-1">Tools</div>
      <div className="flex flex-col gap-1.5">
        {TOOLS.map(tool => {
          const active = activeTool === tool.id
          return (
            <button
              key={tool.id}
              onClick={() => onToolChange(active ? null : tool.id)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer group"
              style={{
                background: active ? `${tool.color}15` : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? `${tool.color}40` : 'rgba(255,255,255,0.07)'}`,
              }}
              title={`${tool.label} (${tool.shortcut})`}
            >
              <span style={{ color: active ? tool.color : 'rgba(255,255,255,0.5)' }}
                className="transition-colors group-hover:opacity-80">
                {tool.icon}
              </span>
              <span className="font-body text-sm" style={{ color: active ? tool.color : 'rgba(255,255,255,0.6)' }}>
                {tool.label}
              </span>
              {active && (
                <span className="ml-auto text-[10px] font-heading px-1.5 py-0.5 rounded-md"
                  style={{ background: `${tool.color}20`, color: tool.color }}>
                  Active
                </span>
              )}
            </button>
          )
        })}
      </div>

      {measurementCount > 0 && (
        <button
          onClick={onClear}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl mt-1 transition-all duration-200 cursor-pointer group"
          style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)' }}
        >
          <svg className="w-5 h-5 text-red-400/60 group-hover:text-red-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span className="font-body text-sm text-red-400/60 group-hover:text-red-400 transition-colors">
            Clear All
          </span>
          <span className="ml-auto text-[10px] font-body text-red-400/40">{measurementCount}</span>
        </button>
      )}

      <div className="mt-2 pt-2 border-t border-white/5">
        <div className="font-body text-white/25 text-[10px] leading-relaxed">
          Click to place points.<br />
          Double-click to finish.
        </div>
      </div>
    </div>
  )
}
