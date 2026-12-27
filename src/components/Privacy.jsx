import { useEffect, useRef } from 'react'

const PRIVACY_ITEMS = [
  {
    num: '01',
    title: 'The PDF never leaves your browser',
    body: 'Client-side parsing extracts text locally—zero remote PDF upload endpoints.',
  },
  {
    num: '02',
    title: 'Only risk signals are inspected',
    body: 'We check payment language, free email domains, and scope—not your personal identity.',
  },
  {
    num: '03',
    title: 'Zero data sold or shared',
    body: 'Your scanned listings are never handed to third-party recruiters or ad networks.',
  },
]

export default function Privacy() {
  const sectionRef = useRef(null)
  const shieldRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const targets = section.querySelectorAll('.fade-in-scroll')
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in-view'))
      return
    }

    const fadeIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            fadeIo.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )

    targets.forEach((el) => fadeIo.observe(el))

    const svg = shieldRef.current
    let shieldIo = null
    if (svg) {
      const paths = svg.querySelectorAll('path')
      if (paths.length >= 3) {
        paths.forEach((p) => {
          p.setAttribute('pathLength', '1')
          p.style.strokeDasharray = '1'
          p.style.strokeDashoffset = '1'
        })

        const timings = [
          { duration: '500ms', delay: '0ms' },
          { duration: '500ms', delay: '80ms' },
          { duration: '300ms', delay: '420ms' },
        ]

        shieldIo = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return
              paths.forEach((p, idx) => {
                const t = timings[idx] || timings[0]
                p.style.transition = `stroke-dashoffset ${t.duration} cubic-bezier(0.22, 1, 0.36, 1) ${t.delay}`
                p.style.strokeDashoffset = '0'
              })
              shieldIo.unobserve(section)
            })
          },
          { threshold: 0.25 }
        )

        shieldIo.observe(section)
      }
    }

    return () => {
      fadeIo.disconnect()
      if (shieldIo) {
        shieldIo.disconnect()
      }
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="privacy"
      className="bg-z-black text-z-ivory py-20 lg:py-28 border-t border-zinc-800"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="fade-in-scroll text-[30px] sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.12]">
            <span className="text-z-dark-muted">
              Your offer letter is private.
            </span>
            <span className="text-z-ivory"> We keep it that way.</span>
          </h2>

          <div className="fade-in-scroll space-y-3 pt-2">
            {PRIVACY_ITEMS.map((item) => (
              <div
                key={item.num}
                className="clean-dark-card p-5 flex items-start gap-3.5"
              >
                <span className="font-mono text-xs text-zinc-400 pt-1">
                  {item.num}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-z-ivory">
                    {item.title}
                  </h3>
                  <p className="text-[15px] text-zinc-300 mt-1 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="fade-in-scroll lg:col-span-5 flex items-center justify-center">
          <div className="clean-dark-card w-full max-w-[300px] aspect-square flex flex-col items-center justify-center gap-4 p-8">
            <svg
              ref={shieldRef}
              id="privacy-shield-svg"
              viewBox="0 0 120 120"
              className="w-36 h-36 text-zinc-200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Local privacy shield"
            >
              <path
                d="M60 12L20 28V58C20 83 37 101 60 110C83 101 100 83 100 58V28L60 12Z"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M60 22L29 34.5V57.5C29 77 42 91.5 60 99C78 91.5 91 77 91 57.5V34.5L60 22Z"
                stroke="#52525B"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M46 60L55.5 69.5L75 49.5"
                stroke="#059669"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-mono text-xs text-zinc-400 tracking-wide">
              LOCAL BROWSER ONLY
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
