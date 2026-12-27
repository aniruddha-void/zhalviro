import { useEffect, useRef } from 'react'

export default function Footer() {
  const footerRef = useRef(null)

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return

    const targets = footer.querySelectorAll('.fade-in-scroll')
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in-view'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )

    targets.forEach((el) => io.observe(el))

    return () => {
      io.disconnect()
    }
  }, [])

  return (
    <footer
      ref={footerRef}
      className="bg-z-black text-z-ivory border-t border-zinc-800"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="fade-in-scroll flex flex-col md:flex-row md:items-center justify-between gap-8 pb-16 border-b border-zinc-800">
          <h2 className="text-[30px] sm:text-[42px] font-semibold tracking-[-0.03em] leading-[1.1] max-w-xl">
            <span className="text-z-dark-muted">Not sure about a post?</span>
            <br />
            <span className="text-z-ivory">Audit it before you apply.</span>
          </h2>
          <a
            href="#scanner"
            className="btn-primary-dark min-h-[44px] text-[15px] font-semibold px-6 py-3.5 inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
          >
            <span>Scan a Post Now</span>
            <span className="cta-arrow">↗</span>
          </a>
        </div>

        <div className="pt-12 grid md:grid-cols-12 gap-8 text-[15px]">
          <div className="md:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2.5 text-z-ivory">
              <svg
                viewBox="0 0 64 64"
                className="w-7 h-7 shrink-0"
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
              <span className="inline-flex items-baseline font-semibold text-[18px] tracking-[-0.03em] leading-none lowercase text-z-ivory">
                <span className="relative inline-block">
                  <span className="sr-only">z</span>
                  <svg
                    viewBox="0 0 22 22"
                    className="w-[11px] h-[11px] inline-block align-baseline mr-[0.5px]"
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
            </div>
            <p className="text-[15px] text-zinc-300 leading-relaxed max-w-sm">
              Text-signal verification for Indian students and early-career job
              seekers. Always verify employers independently before sharing
              personal documents or money.
            </p>
            <p className="text-[15px] text-zinc-400">
              Built by Aniruddha for Indian students.
            </p>
          </div>

          <div className="md:col-span-3 space-y-1 text-zinc-300">
            <div className="font-mono text-xs text-zinc-400 uppercase mb-2">
              Product
            </div>
            <a
              href="#scanner"
              className="min-h-[44px] flex items-center hover:text-z-ivory transition-colors"
            >
              Job Scanner
            </a>
            <a
              href="#tools"
              className="min-h-[44px] flex items-center hover:text-z-ivory transition-colors"
            >
              Assignment Checker
            </a>
            <a
              href="#tools"
              className="min-h-[44px] flex items-center hover:text-z-ivory transition-colors"
            >
              Application Tracker
            </a>
            <a
              href="#privacy"
              className="min-h-[44px] flex items-center hover:text-z-ivory transition-colors"
            >
              Privacy
            </a>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <div className="font-mono text-xs text-zinc-400 uppercase">
              India Cybercrime Helpline
            </div>
            <p className="text-[15px] text-zinc-200 leading-relaxed">
              Asked for UPI fees or scammed by a fake recruiter? Call{' '}
              <a
                href="tel:1930"
                className="inline-flex items-center min-h-[44px] -my-2 font-mono text-white font-semibold underline hover:text-zinc-300"
              >
                1930
              </a>{' '}
              immediately or file a report at{' '}
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] -my-2 font-mono text-zinc-100 underline hover:text-zinc-300"
              >
                cybercrime.gov.in
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
