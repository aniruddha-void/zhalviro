import { useEffect, useRef, useState } from 'react'

const FAQ_ITEMS = [
  {
    id: 'faq-0',
    question:
      'How accurate are the Scam, Ghost, and Assignment Trap scores?',
    answer:
      'Every score is backed by exact quoted clauses—upfront UPI fees, free email domains, or repost loops—so you verify the evidence yourself instead of trusting a black box.',
    defaultOpen: true,
  },
  {
    id: 'faq-1',
    question: 'Does it work for WhatsApp, Internshala, and LinkedIn?',
    answer:
      'Yes. Because Zhalviro inspects raw text and local PDF offer letters directly, it works across every platform Indian students use.',
    defaultOpen: false,
  },
  {
    id: 'faq-2',
    question: 'Is my offer letter PDF uploaded to any server?',
    answer:
      'No. PDF text extraction runs locally inside your browser session with zero file uploads.',
    defaultOpen: false,
  },
  {
    id: 'faq-3',
    question: 'What if I already paid a fake recruiter?',
    answer: (
      <>
        Stop all contact immediately, save UPI UTR/transaction IDs and chat
        screenshots, call India&apos;s national helpline at{' '}
        <a
          href="tel:1930"
          className="inline-flex items-center min-h-[44px] -my-2 font-mono font-semibold text-z-ink underline hover:text-zinc-600"
        >
          1930
        </a>
        , and file a complaint on{' '}
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center min-h-[44px] -my-2 font-mono text-z-ink underline hover:text-zinc-600"
        >
          cybercrime.gov.in
        </a>
        .
      </>
    ),
    defaultOpen: false,
  },
]

export default function Faq() {
  const sectionRef = useRef(null)
  const [openMap, setOpenMap] = useState(() =>
    FAQ_ITEMS.reduce((acc, item) => {
      acc[item.id] = item.defaultOpen
      return acc
    }, {})
  )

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

  const toggleItem = (id) => {
    setOpenMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="bg-z-white text-z-ink py-20 lg:py-28"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        <div className="fade-in-scroll text-center max-w-2xl mx-auto mb-12 space-y-3">
          <h2 className="text-[30px] sm:text-[40px] lg:text-[46px] font-semibold tracking-[-0.025em] leading-[1.12]">
            <span className="text-z-light-muted">Good questions,</span>
            <span className="text-z-ink"> straight answers.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4 max-w-5xl mx-auto">
          {FAQ_ITEMS.map((item) => {
            const isOpen = Boolean(openMap[item.id])
            const panelId = `${item.id}-panel`
            return (
              <div
                key={item.id}
                className="fade-in-scroll faq-card clean-card p-6"
                data-open={isOpen ? 'true' : 'false'}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="faq-btn min-h-[44px] w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-base font-semibold text-z-ink">
                    {item.question}
                  </span>
                  <span className="faq-icon w-9 h-9 rounded-full border border-z-light-border bg-z-outer flex items-center justify-center font-mono text-sm shrink-0">
                    {isOpen ? '×' : '+'}
                  </span>
                </button>
                <div id={panelId} className="faq-body">
                  <div className="faq-inner">
                    <p className="text-[15px] text-z-light-muted pt-3 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
