import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

export default function Navbar() {
  const location = useLocation()
  const isTool = location.pathname === '/tool'
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <div className="glass rounded-2xl px-5 py-3 flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 cursor-pointer">
          <div className="relative w-8 h-8">
            <svg viewBox="0 0 32 32" className="w-8 h-8">
              <circle cx="16" cy="16" r="13" fill="none" stroke="#00d4ff" strokeWidth="1.5" strokeDasharray="4 2" />
              <path d="M9 16 L16 9 L23 16 L16 23 Z" fill="none" stroke="#7c3aed" strokeWidth="2" />
              <circle cx="16" cy="16" r="2.5" fill="#00d4ff" />
            </svg>
            <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-md" />
          </div>
          <span className="font-heading font-700 text-white text-lg tracking-tight">
            Terrain<span className="text-[#00d4ff]">Calc</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-body transition-colors duration-200 cursor-pointer ${
              !isTool ? 'text-[#00d4ff]' : 'text-white/60 hover:text-white'
            }`}
          >
            Home
          </Link>
          <Link
            to="/tool"
            className={`text-sm font-body transition-colors duration-200 cursor-pointer ${
              isTool ? 'text-[#00d4ff]' : 'text-white/60 hover:text-white'
            }`}
          >
            Tool
          </Link>
          <a
            href="https://github.com/SoldergG"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-body text-white/60 hover:text-white transition-colors duration-200 cursor-pointer"
          >
            GitHub
          </a>
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/tool"
            className="px-4 py-2 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] text-sm font-heading font-500 hover:bg-[#00d4ff]/20 transition-all duration-200 cursor-pointer glow-cyan"
          >
            Launch Tool
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-white/70 hover:text-white cursor-pointer"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden glass rounded-2xl mt-2 mx-0 px-5 py-4 max-w-7xl mx-auto flex flex-col gap-3">
          <Link to="/" className="text-white/80 hover:text-white font-body text-sm cursor-pointer" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/tool" className="text-white/80 hover:text-white font-body text-sm cursor-pointer" onClick={() => setMenuOpen(false)}>Tool</Link>
          <a href="https://github.com/SoldergG" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white font-body text-sm cursor-pointer">GitHub</a>
          <Link
            to="/tool"
            className="px-4 py-2 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] text-sm text-center font-heading font-500 cursor-pointer"
            onClick={() => setMenuOpen(false)}
          >
            Launch Tool
          </Link>
        </div>
      )}
    </nav>
  )
}
