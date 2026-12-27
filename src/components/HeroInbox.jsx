import { useEffect, useRef, useState } from 'react'

const TABS = [
  {
    key: 'fee',
    title: 'Fee Trap',
    subtitle: 'WHATSAPP OFFER',
    pill: '100',
    pillClass:
      'font-mono text-xs px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 shrink-0',
  },
  {
    key: 'ghost',
    title: 'Ghost Post',
    subtitle: 'LINKEDIN LISTING',
    pill: '77',
    pillClass:
      'font-mono text-xs px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 shrink-0',
  },
  {
    key: 'assignment',
    title: 'Assignment Trap',
    subtitle: 'ASSIGNMENT BRIEF',
    pill: '98',
    pillClass:
      'font-mono text-xs px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 shrink-0',
  },
]

const SAMPLES = {
  fee: {
    source: 'WHATSAPP OFFER · FEE TRAP',
    riskLabel: 'SCAM RISK',
    badge: 'SCAM 100/100',
    badgeClass:
      'font-mono text-xs px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800',
    score: 100,
    barColor: '#DC2626',
    flagTag: '3 RISK FLAGS',
    actionTitle: 'DO NOT PAY · CALL 1930',
    actionClass: 'font-mono text-xs font-semibold text-red-300',
    actionDesc:
      'Real employers never ask for upfront UPI deposits. Stop replying and report to 1930 if asked for money.',
    parts: [
      { text: '"Pay a ' },
      {
        text: 'refundable ₹1,499 onboarding & laptop deposit via UPI',
        level: 'danger',
      },
      { text: ' to ' },
      { text: 'hr.desk@gmail.com', level: 'danger' },
      { text: ' ' },
      { text: 'before 6 PM', level: 'warn' },
      { text: '."' },
    ],
  },
  ghost: {
    source: 'LINKEDIN LISTING · REPOST LOOP',
    riskLabel: 'GHOST JOB RISK',
    badge: 'GHOST 77/100',
    badgeClass:
      'font-mono text-xs px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800',
    score: 77,
    barColor: '#DC2626',
    flagTag: 'EVERGREEN POOL',
    actionTitle: 'LOW REPLY PROBABILITY',
    actionClass: 'font-mono text-xs font-semibold text-amber-300',
    actionDesc:
      'Listings reposted repeatedly for future roles rarely respond. Prioritize active roles with clear hiring stages.',
    parts: [
      { text: '"' },
      {
        text: 'Continuously accepting applications for future roles',
        level: 'warn',
      },
      { text: ' across 4 tracks. ' },
      { text: 'Reposted 6× in 90 days · 1,200+ applicants', level: 'warn' },
      { text: '."' },
    ],
  },
  assignment: {
    source: 'ASSIGNMENT BRIEF · FREE-WORK TRAP',
    riskLabel: 'ASSIGNMENT TRAP RISK',
    badge: 'ASSIGNMENT 98/100',
    badgeClass:
      'font-mono text-xs px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800',
    score: 98,
    barColor: '#DC2626',
    flagTag: 'UNPAID LIVE WORK',
    actionTitle: 'PUSH BACK · DO NOT BUILD',
    actionClass: 'font-mono text-xs font-semibold text-red-300',
    actionDesc:
      'Ask for a 2–4 hour scoped task on mock data instead of building live production checkout work for free.',
    parts: [
      { text: '"' },
      { text: 'Build our live checkout', level: 'danger' },
      { text: ' and ' },
      { text: 'submit full source code by tomorrow', level: 'danger' },
      { text: '. ' },
      { text: 'Unpaid trial', level: 'warn' },
      { text: '."' },
    ],
  },
}

const SEGMENTS = Array.from({ length: 20 }, (_, i) => i)

function getMarkCount(sample) {
  return sample.parts.filter((part) => part.level).length
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function HeroInbox({ onOpenInScanner }) {
  const [activeKey, setActiveKey] = useState('fee')
  const [displayedKey, setDisplayedKey] = useState('fee')
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isRisingIn, setIsRisingIn] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [sweptCount, setSweptCount] = useState(() => getMarkCount(SAMPLES.fee))
  const [displayScore, setDisplayScore] = useState(SAMPLES.fee.score)
  const [animCycle, setAnimCycle] = useState(0)
  const [scanHeight, setScanHeight] = useState(140)

  const timersRef = useRef([])
  const rafRef = useRef(0)
  const swapTokenRef = useRef(0)
  const msgRef = useRef(null)
  const panelRef = useRef(null)

  const clearAnimations = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }

  useEffect(() => {
    return () => {
      swapTokenRef.current += 1
      clearAnimations()
    }
  }, [])

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!canHover || prefersReducedMotion()) return

    const panel = panelRef.current
    if (!panel) return

    const MAX_TILT = 2
    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse') return
      const rect = panel.getBoundingClientRect()
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)))
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)))
      const rotY = ((nx - 0.5) * 2 * MAX_TILT).toFixed(2)
      const rotX = ((0.5 - ny) * 2 * MAX_TILT).toFixed(2)
      panel.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg)`
    }

    const onPointerLeave = () => {
      panel.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)'
    }

    panel.addEventListener('pointermove', onPointerMove)
    panel.addEventListener('pointerleave', onPointerLeave)

    return () => {
      panel.removeEventListener('pointermove', onPointerMove)
      panel.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  const selectTab = (nextKey) => {
    if (!SAMPLES[nextKey]) return
    swapTokenRef.current += 1
    const token = swapTokenRef.current
    clearAnimations()
    setActiveKey(nextKey)

    const nextSample = SAMPLES[nextKey]
    const totalMarks = getMarkCount(nextSample)

    if (prefersReducedMotion()) {
      setDisplayedKey(nextKey)
      setIsFadingOut(false)
      setIsRisingIn(false)
      setIsScanning(false)
      setSweptCount(totalMarks)
      setDisplayScore(nextSample.score)
      return
    }

    setIsRisingIn(false)
    setIsScanning(false)
    setIsFadingOut(true)

    const swapTimer = setTimeout(() => {
      if (swapTokenRef.current !== token) return

      setDisplayedKey(nextKey)
      setIsFadingOut(false)
      setIsRisingIn(true)
      setSweptCount(0)
      setDisplayScore(0)
      setAnimCycle((prev) => prev + 1)

      const startScanRaf = requestAnimationFrame(() => {
        if (swapTokenRef.current !== token) return

        const h = msgRef.current ? Math.max(80, msgRef.current.offsetHeight) : 140
        setScanHeight(h)
        setIsScanning(true)

        const scanClearTimer = setTimeout(() => {
          if (swapTokenRef.current !== token) return
          setIsScanning(false)
        }, 620)
        timersRef.current.push(scanClearTimer)

        for (let idx = 0; idx < totalMarks; idx += 1) {
          const markTimer = setTimeout(() => {
            if (swapTokenRef.current !== token) return
            setSweptCount((prev) => Math.max(prev, idx + 1))
          }, 100 + idx * 120)
          timersRef.current.push(markTimer)
        }

        const duration = 550
        const start = performance.now()
        const tick = (now) => {
          if (swapTokenRef.current !== token) return
          const progress = Math.min(1, (now - start) / duration)
          setDisplayScore(Math.round(progress * nextSample.score))
          if (progress < 1) {
            rafRef.current = requestAnimationFrame(tick)
          } else {
            setDisplayScore(nextSample.score)
            rafRef.current = 0
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      })
      rafRef.current = startScanRaf
    }, 150)

    timersRef.current.push(swapTimer)
  }

  const sample = SAMPLES[displayedKey]
  const filledCount = Math.round((displayScore / 100) * 20)
  const highlightedCount = getMarkCount(sample)
  const colStateClass = isFadingOut
    ? 'is-fading-out'
    : isRisingIn
      ? 'inbox-rise-in'
      : ''

  let markIndex = -1

  return (
    <div
      ref={panelRef}
      id="hero-inbox-panel"
      className="hero-inbox-panel clean-dark-card mt-14 lg:mt-16 max-w-6xl mx-auto"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3.5 border-b border-zinc-800 bg-zinc-950/60 rounded-t-[15px]">
        <span className="font-mono text-xs text-zinc-400 uppercase tracking-wide">
          LIVE SAMPLE INBOX · SELECT A POST
        </span>
        <span id="hero-inbox-source" className="font-mono text-xs text-zinc-300">
          {sample.source}
        </span>
      </div>

      <div className="hero-inbox-grid grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-zinc-800">
        <div
          className="hero-depth-1 lg:col-span-3 p-4 flex flex-row lg:flex-col gap-2 overflow-x-auto"
          role="tablist"
          aria-label="Sample risk posts"
        >
          {TABS.map((tab) => {
            const isActive = tab.key === activeKey
            return (
              <button
                key={tab.key}
                type="button"
                data-inbox={tab.key}
                role="tab"
                aria-selected={isActive}
                onClick={() => selectTab(tab.key)}
                className={
                  isActive
                    ? 'inbox-tab min-h-[44px] flex-1 lg:flex-none text-left px-3.5 py-3 rounded-[12px] border border-zinc-500 bg-zinc-900 text-z-ivory flex items-center justify-between gap-2 shrink-0'
                    : 'inbox-tab min-h-[44px] flex-1 lg:flex-none text-left px-3.5 py-3 rounded-[12px] border border-zinc-800 bg-z-black/40 text-zinc-300 hover:border-zinc-700 flex items-center justify-between gap-2 shrink-0'
                }
              >
                <div>
                  <div className="text-[15px] font-semibold leading-snug">
                    {tab.title}
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400 hidden sm:block">
                    {tab.subtitle}
                  </div>
                </div>
                <span className={tab.pillClass}>{tab.pill}</span>
              </button>
            )
          })}
        </div>

        <div
          key={`mid-${animCycle}`}
          id="hero-col-mid"
          className={`hero-depth-2 inbox-swap-col ${colStateClass} lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4`}
        >
          <div className="space-y-3">
            <div className="font-mono text-xs text-zinc-400 uppercase">
              Flagged Message Preview
            </div>
            <div
              ref={msgRef}
              id="hero-inbox-message"
              style={{ '--scan-h': `${scanHeight}px` }}
              className={`scan-line-box${
                isScanning ? ' is-scanning' : ''
              } rounded-[12px] bg-z-black border border-zinc-800 p-4 sm:p-5 text-[15px] text-zinc-200 leading-[1.75] break-words [overflow-wrap:anywhere]`}
            >
              {sample.parts.map((part, idx) => {
                if (!part.level) {
                  return <span key={idx}>{part.text}</span>
                }
                markIndex += 1
                const isSwept = markIndex < sweptCount
                const cls =
                  part.level === 'danger' ? 'sweep-danger' : 'sweep-warn'
                return (
                  <mark
                    key={idx}
                    className={`marker-sweep ${cls}${isSwept ? ' swept' : ''}`}
                  >
                    {part.text}
                  </mark>
                )
              })}
            </div>
          </div>
          <div
            id="hero-inbox-flags"
            className="flex flex-wrap items-center gap-2 font-mono text-xs text-zinc-400"
          >
            <span>{sample.flagTag}</span>
            <span>·</span>
            <span>{highlightedCount} HIGHLIGHTED CLAUSES</span>
          </div>
        </div>

        <div
          key={`right-${animCycle}`}
          id="hero-col-right"
          className={`hero-depth-3 inbox-swap-col ${colStateClass} lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between gap-5 bg-zinc-950/40 rounded-b-[15px] lg:rounded-bl-none lg:rounded-br-[15px]`}
        >
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <span
                id="hero-inbox-risk-label"
                className="font-mono text-xs text-zinc-400 uppercase"
              >
                {sample.riskLabel}
              </span>
              <span id="hero-inbox-badge" className={sample.badgeClass}>
                {sample.badge}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span
                id="hero-inbox-score"
                className="font-mono text-4xl font-semibold tabular text-z-ivory"
              >
                {displayScore}
              </span>
              <span className="font-mono text-xs text-zinc-400">/ 100</span>
            </div>

            <div id="hero-inbox-bar" className="seg-bar">
              {SEGMENTS.map((i) => (
                <div
                  key={i}
                  className="seg-cell"
                  style={{
                    backgroundColor:
                      i < filledCount ? sample.barColor : '#27272A',
                  }}
                />
              ))}
            </div>

            <div className="rounded-[12px] bg-zinc-900 border border-zinc-800 p-4 space-y-1.5">
              <div className="font-mono text-[11px] text-zinc-400 uppercase">
                What to do
              </div>
              <div id="hero-inbox-action-title" className={sample.actionClass}>
                {sample.actionTitle}
              </div>
              <p
                id="hero-inbox-action-desc"
                className="text-[15px] text-zinc-300 leading-relaxed"
              >
                {sample.actionDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            id="hero-open-in-scanner"
            onClick={() => onOpenInScanner?.(activeKey)}
            className="btn-secondary-dark min-h-[44px] text-[15px] font-medium px-4 py-2.5 inline-flex items-center justify-center gap-1.5 w-full"
          >
            <span>Open in Full Scanner</span>
            <span className="cta-arrow">↗</span>
          </button>
        </div>
      </div>
    </div>
  )
}
