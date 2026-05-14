import { Link } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import GlobeScene from '../components/GlobeScene'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
    ),
    title: 'Area Measurement',
    desc: 'Draw polygons on satellite imagery to instantly calculate land area in m², km², hectares, or acres.',
    color: '#00d4ff',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    title: 'Distance & Perimeter',
    desc: 'Measure straight-line or multi-segment distances and full perimeters with geodesic accuracy.',
    color: '#7c3aed',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    title: 'Location Search',
    desc: 'Search for any address, city, or landmark worldwide and fly there instantly.',
    color: '#06b6d4',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'Live Coordinates',
    desc: 'Track exact latitude and longitude under your cursor in real time as you explore the map.',
    color: '#a855f7',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 1v4M12 19v4M1 12h4M19 12h4" />
      </svg>
    ),
    title: 'Radius Tool',
    desc: 'Define a radius from any point and see the circular area coverage instantly.',
    color: '#00d4ff',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
    ),
    title: 'Export Measurements',
    desc: 'Copy measurement results as text for use in reports, spreadsheets, or planning documents.',
    color: '#7c3aed',
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Search Your Location',
    desc: 'Type any address, city, or GPS coordinates into the search bar to navigate to your area of interest.',
  },
  {
    num: '02',
    title: 'Draw Your Terrain',
    desc: 'Click to place points on the satellite map. Connect them to form polygons or lines for your measurements.',
  },
  {
    num: '03',
    title: 'Get Instant Results',
    desc: 'TerrainCalc calculates area, distance, and perimeter automatically in multiple units.',
  },
]

function FeatureCard({ icon, title, desc, color }) {
  return (
    <div
      className="glass rounded-2xl p-6 flex flex-col gap-3 hover:border-white/15 transition-all duration-300 group cursor-default"
      style={{ '--card-color': color }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110"
        style={{ background: `${color}15`, border: `1px solid ${color}30`, color }}
      >
        {icon}
      </div>
      <h3 className="font-heading font-600 text-white text-base">{title}</h3>
      <p className="font-body text-white/55 text-sm leading-relaxed">{desc}</p>
    </div>
  )
}

function StepCard({ num, title, desc, isLast }) {
  return (
    <div className="flex gap-6 items-start">
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 rounded-full glass-cyan flex items-center justify-center font-heading font-700 text-[#00d4ff] text-lg flex-shrink-0">
          {num}
        </div>
        {!isLast && <div className="w-px flex-1 mt-3 bg-gradient-to-b from-[#00d4ff]/30 to-transparent min-h-16" />}
      </div>
      <div className="pt-2 pb-6">
        <h3 className="font-heading font-600 text-white text-lg mb-2">{title}</h3>
        <p className="font-body text-white/55 text-sm leading-relaxed max-w-md">{desc}</p>
      </div>
    </div>
  )
}

export default function Landing() {
  const heroRef = useRef(null)

  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    const onScroll = () => {
      const y = el.scrollTop
      // Parallax hint
    }
    el.addEventListener('scroll', onScroll)
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="page-scroll bg-[#0a0a0f]" ref={heroRef}>
      <div className="scan-line" />
      <Navbar />

      {/* Hero */}
      <section className="relative w-full h-screen flex items-center overflow-hidden">
        {/* Globe fills background */}
        <div className="absolute inset-0">
          <GlobeScene />
        </div>

        {/* Radial gradient overlay */}
        <div className="absolute inset-0 bg-gradient-radial pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 60% 50%, transparent 30%, #0a0a0f 75%)' }}
        />

        {/* Hero content */}
        <div className="relative z-10 px-6 md:px-16 lg:px-24 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-cyan mb-6">
            <span className="w-2 h-2 rounded-full bg-[#00d4ff] animate-pulse" />
            <span className="font-body text-[#00d4ff] text-xs tracking-wider uppercase">Satellite Precision Measurement</span>
          </div>

          <h1 className="font-heading font-700 text-white leading-[1.1] text-5xl md:text-6xl lg:text-7xl mb-6">
            Measure Any<br />
            <span className="text-[#00d4ff] text-glow">Terrain</span>{' '}
            <span className="text-white/80">From</span><br />
            <span className="text-[#7c3aed]">Space</span>
          </h1>

          <p className="font-body text-white/55 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
            TerrainCalc uses live satellite imagery to let you draw, measure, and analyse land areas with professional accuracy — right in your browser.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/tool"
              className="px-7 py-3.5 rounded-xl bg-[#00d4ff] text-[#0a0a0f] font-heading font-700 text-base hover:bg-[#22e8ff] transition-all duration-200 cursor-pointer glow-cyan"
            >
              Start Measuring
            </Link>
            <a
              href="#features"
              className="px-7 py-3.5 rounded-xl glass border border-white/10 text-white font-heading font-500 text-base hover:border-white/20 transition-all duration-200 cursor-pointer"
            >
              See Features
            </a>
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-12">
            {[
              { val: '±1m', label: 'Accuracy' },
              { val: '100+', label: 'Unit Formats' },
              { val: 'Free', label: 'Always' },
            ].map(s => (
              <div key={s.label}>
                <div className="font-heading font-700 text-[#00d4ff] text-2xl">{s.val}</div>
                <div className="font-body text-white/40 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="font-body text-white/30 text-xs tracking-widest uppercase">Scroll</span>
          <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-cyan mb-4">
              <span className="font-body text-[#00d4ff] text-xs tracking-wider uppercase">Everything you need</span>
            </div>
            <h2 className="font-heading font-700 text-white text-4xl md:text-5xl mb-4">
              Professional Tools,<br />
              <span className="text-[#00d4ff]">Zero Cost</span>
            </h2>
            <p className="font-body text-white/50 text-base max-w-xl mx-auto leading-relaxed">
              From quick distance checks to detailed land area surveys — TerrainCalc has every measurement tool you need.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(f => <FeatureCard key={f.title} {...f} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative py-24 px-6 md:px-16">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(124,58,237,0.04) 0%, transparent 70%)' }}
        />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass mb-6" style={{ border: '1px solid rgba(124,58,237,0.3)' }}>
              <span className="font-body text-[#7c3aed] text-xs tracking-wider uppercase">How it works</span>
            </div>
            <h2 className="font-heading font-700 text-white text-4xl md:text-5xl mb-4 leading-tight">
              Three Steps to<br />
              <span className="text-[#7c3aed]">Precision</span>
            </h2>
            <p className="font-body text-white/50 text-base leading-relaxed mb-10">
              No sign-up, no software to install. Just open TerrainCalc and start measuring in seconds.
            </p>
            <div className="flex flex-col">
              {STEPS.map((s, i) => (
                <StepCard key={s.num} {...s} isLast={i === STEPS.length - 1} />
              ))}
            </div>
          </div>

          {/* Mock tool preview */}
          <div className="relative">
            <div className="glass rounded-3xl overflow-hidden aspect-[4/3] relative glow-cyan">
              <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] to-[#0f0f1a]">
                {/* Fake satellite map preview */}
                <div className="w-full h-full relative overflow-hidden">
                  {/* Grid lines */}
                  <svg className="absolute inset-0 w-full h-full opacity-10">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <line key={`v${i}`} x1={`${(i / 11) * 100}%`} y1="0" x2={`${(i / 11) * 100}%`} y2="100%" stroke="#00d4ff" strokeWidth="0.5" />
                    ))}
                    {Array.from({ length: 8 }).map((_, i) => (
                      <line key={`h${i}`} x1="0" y1={`${(i / 7) * 100}%`} x2="100%" y2={`${(i / 7) * 100}%`} stroke="#00d4ff" strokeWidth="0.5" />
                    ))}
                  </svg>
                  {/* Fake terrain patches */}
                  <div className="absolute inset-0">
                    {[
                      { x: '20%', y: '30%', w: '25%', h: '20%', color: 'rgba(34,197,94,0.15)' },
                      { x: '55%', y: '20%', w: '30%', h: '35%', color: 'rgba(34,197,94,0.1)' },
                      { x: '15%', y: '60%', w: '40%', h: '25%', color: 'rgba(59,130,246,0.1)' },
                    ].map((p, i) => (
                      <div key={i} className="absolute rounded-lg" style={{ left: p.x, top: p.y, width: p.w, height: p.h, background: p.color, border: '1px solid rgba(255,255,255,0.05)' }} />
                    ))}
                  </div>
                  {/* Measurement polygon */}
                  <svg className="absolute inset-0 w-full h-full">
                    <polygon
                      points="35%,40% 60%,30% 65%,55% 40%,60%"
                      fill="rgba(0,212,255,0.08)"
                      stroke="#00d4ff"
                      strokeWidth="1.5"
                    />
                    {[['35%','40%'],['60%','30%'],['65%','55%'],['40%','60%']].map(([x,y], i) => (
                      <circle key={i} cx={x} cy={y} r="4" fill="#00d4ff" />
                    ))}
                  </svg>
                </div>
              </div>
              {/* Tool bar overlay */}
              <div className="absolute top-3 left-3 right-3 glass rounded-xl px-3 py-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="font-body text-white/30 text-xs">Search location...</span>
              </div>
              {/* Result panel */}
              <div className="absolute bottom-3 left-3 glass-cyan rounded-xl px-4 py-3 min-w-44">
                <div className="font-body text-[#00d4ff]/70 text-[10px] uppercase tracking-wider mb-1">Area</div>
                <div className="font-heading font-700 text-[#00d4ff] text-xl">24.7 ha</div>
                <div className="font-body text-white/40 text-xs">247,000 m²</div>
              </div>
            </div>
            {/* Decorative glow */}
            <div className="absolute -inset-4 rounded-3xl bg-[#00d4ff]/5 blur-2xl -z-10" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 px-6 md:px-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,212,255,0.06) 0%, transparent 70%)' }}
            />
            <h2 className="font-heading font-700 text-white text-4xl md:text-5xl mb-4 relative z-10">
              Ready to Measure?
            </h2>
            <p className="font-body text-white/50 text-base mb-8 max-w-xl mx-auto leading-relaxed relative z-10">
              No account needed. Just open the tool, search your location, and start drawing. Your measurements are instant and free.
            </p>
            <Link
              to="/tool"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#00d4ff] text-[#0a0a0f] font-heading font-700 text-lg hover:bg-[#22e8ff] transition-all duration-200 cursor-pointer glow-cyan relative z-10"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Open TerrainCalc
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
