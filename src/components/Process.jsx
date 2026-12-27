import { useEffect, useRef } from 'react'

const STEPS = [
  { number: '1', text: 'Paste post or PDF' },
  { number: '2', text: 'See flagged lines' },
  { number: '3', text: 'Decide: apply, push back, or report 1930' },
]

export default function Process() {
  const sectionRef = useRef(null)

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
    <section
      ref={sectionRef}
      id="process"
      className="bg-z-white text-z-ink pb-16 lg:pb-20"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        <div className="fade-in-scroll text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-semibold tracking-[-0.025em] leading-[1.15]">
            <span className="text-z-light-muted">From doubt to proof</span>
            <span className="text-z-ink"> in under sixty seconds.</span>
          </h2>
        </div>

        <ol className="fade-in-scroll grid md:grid-cols-3 gap-3 max-w-5xl mx-auto">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="flex items-center gap-3 px-4 py-3.5 rounded-[12px] border border-z-light-border bg-z-outer/50"
            >
              <span className="font-mono text-xs font-semibold w-7 h-7 rounded-full border border-z-light-border bg-z-white text-z-ink flex items-center justify-center shrink-0">
                {step.number}
              </span>
              <span className="text-[15px] font-medium text-z-ink">
                {step.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
