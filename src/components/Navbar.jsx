import { useState } from 'react'

const NAV_ITEMS = [
  {
    href: '#scanner',
    label: 'Scanner',
    icon: (
      <>
        <path d="M3 7V5a2 2 0 0 1 2-2h2" />
        <path d="M17 3h2a2 2 0 0 1 2 2v2" />
        <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
        <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
        <path d="M7 12h10" />
      </>
    ),
  },
  {
    href: '#process',
    label: 'Process',
    icon: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
        <circle cx="5" cy="12" r="2" />
        <circle cx="19" cy="12" r="2" />
        <circle cx="12" cy="5" r="2" />
      </>
    ),
  },
  {
    href: '#tools',
    label: 'Tools',
    icon: (
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    ),
  },
  {
    href: '#privacy',
    label: 'Privacy',
    icon: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    href: '#faq',
    label: 'FAQ',
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </>
    ),
  },
]

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeHref, setActiveHref] = useState('')

  const handleNavClick = (href, closeMobile = false) => {
    setActiveHref(href)
    if (closeMobile) {
      setMobileMenuOpen(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-z-black border-b border-zinc-800">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 min-h-[72px] flex items-center justify-between gap-4">
        <a
          href="#top"
          className="min-h-[44px] inline-flex items-center gap-2.5 text-z-ivory shrink-0"
          aria-label="Zhalviro home"
        >
          <svg
            viewBox="0 0 64 64"
            className="w-8 h-8 shrink-0"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="16"
              fill="#0A0A0B"
              stroke="#3F3F46"
              strokeWidth="2.5"
            />
            <path
              d="M18 19H46L18 45"
              stroke="#FFFDF7"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="18"
              y1="45"
              x2="46"
              y2="45"
              stroke="#D12026"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="inline-flex items-baseline font-semibold text-[19px] tracking-[-0.03em] leading-none lowercase text-z-ivory">
            <span className="relative inline-block">
              <span className="sr-only">z</span>
              <svg
                viewBox="0 0 22 22"
                className="w-[12px] h-[12px] inline-block align-baseline mr-[0.5px]"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M3 6H19L3 19"
                  stroke="#FFFDF7"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="3"
                  y1="19"
                  x2="19"
                  y2="19"
                  stroke="#D12026"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            halviro
          </span>
        </a>

        <nav
          className="hidden lg:flex items-center gap-1 text-[15px] text-zinc-300"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map(({ href, label, icon }) => (
            <a
              key={href}
              href={href}
              onClick={() => handleNavClick(href)}
              className={`nav-item min-h-[44px] px-3.5 inline-flex items-center gap-2 whitespace-nowrap hover:text-z-ivory hover:bg-white/[0.06]${
                activeHref === href ? ' nav-active' : ''
              }`}
            >
              <svg
                className="nav-icon w-4 h-4 shrink-0 text-zinc-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {icon}
              </svg>
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#scanner"
            className="btn-primary-dark min-h-[44px] text-[15px] font-semibold px-4 py-2 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Scan a Post</span>
            <span className="cta-arrow">↗</span>
          </a>
          <button
            type="button"
            id="mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-11 h-11 rounded-[10px] border border-zinc-700 text-z-ivory flex items-center justify-center"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:hidden border-t border-zinc-800 bg-z-dark px-6 py-3 space-y-1 text-[15px] text-zinc-300`}
      >
        {NAV_ITEMS.map(({ href, label, icon }) => (
          <a
            key={href}
            href={href}
            onClick={() => handleNavClick(href, true)}
            className={`mobile-nav-link nav-item min-h-[44px] px-3 flex items-center gap-2.5 hover:text-z-ivory${
              activeHref === href ? ' nav-active' : ''
            }`}
          >
            <svg
              className="nav-icon w-4 h-4 shrink-0 text-zinc-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {icon}
            </svg>
            <span>{label}</span>
          </a>
        ))}
      </div>
    </header>
  )
}
