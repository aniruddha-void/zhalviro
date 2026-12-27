import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { readLocalFile } from '../pdf/readLocalFile'
import { analyzeText, getVerdict } from '../scanner/analyzeText'
import { presets } from '../scanner/presets'

const SEGMENTS = Array.from({ length: 20 }, (_, i) => i)

const PRESET_BUTTONS = [
  { key: 'fee', label: 'Fee Trap' },
  { key: 'ghost', label: 'Ghost Post' },
  { key: 'assignment', label: 'Assignment Trap' },
  { key: 'safe', label: 'Safe Role' },
]

const RISK_ROWS = [
  { key: 'scam', label: 'Scam Risk' },
  { key: 'ghost', label: 'Ghost Job Risk' },
  { key: 'assignment', label: 'Assignment Trap Risk' },
]

const AUDIT_STAGES = [
  { label: 'Checking payment language...', pct: 33 },
  { label: 'Reviewing assignment & work scope...', pct: 66 },
  { label: 'Checking ghost & domain signals...', pct: 100 },
]

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function getBadgeInfo(score) {
  if (score >= 65) {
    return {
      text: 'HIGH RISK',
      color: '#DC2626',
      className:
        'font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-red-50 text-z-danger border border-red-200',
    }
  }
  if (score >= 35) {
    return {
      text: 'BE CAREFUL',
      color: '#D97706',
      className:
        'font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-z-warn border border-amber-200',
    }
  }
  return {
    text: 'LOW RISK',
    color: '#059669',
    className:
      'font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-z-safe border border-emerald-200',
  }
}

function buildHighlightParts(raw, evidence) {
  if (!evidence.length) return []

  const sorted = evidence.slice().sort((a, b) => a.index - b.index)
  const ranges = []
  let lastEnd = 0
  sorted.forEach((ev) => {
    if (ev.index >= lastEnd) {
      ranges.push(ev)
      lastEnd = ev.end
    }
  })

  const parts = []
  let cursor = 0
  ranges.forEach((ev, idx) => {
    if (ev.index > cursor) {
      parts.push({
        type: 'text',
        text: raw.slice(cursor, ev.index),
        key: `t-${idx}`,
      })
    }
    parts.push({
      type: 'mark',
      text: raw.slice(ev.index, ev.end),
      level: ev.level,
      key: `m-${idx}`,
    })
    cursor = ev.end
  })
  if (cursor < raw.length) {
    parts.push({
      type: 'text',
      text: raw.slice(cursor),
      key: 't-end',
    })
  }
  return parts
}

function getFilledTarget(score) {
  return Math.round((score / 100) * 20)
}

function buildReportText(res) {
  const verdict = getVerdict(res)
  const findings = res.evidence.length
    ? res.evidence
        .map((e) => `- [${e.tag}] "${e.phrase}" — ${e.text}`)
        .join('\n')
    : res.noSignals
      ? 'No risk signals found in this text. Still verify the company before applying.'
      : 'Not enough information. Paste the full post.'

  return (
    `ZHALVIRO LOCAL AUDIT REPORT\n` +
    `Scam Risk: ${res.scam}/100\n` +
    `Ghost Job Risk: ${res.ghost}/100\n` +
    `Assignment Trap Risk: ${res.assignment}/100\n` +
    `Verdict: ${verdict}\n` +
    `Note: Risk signals, not proof. Always verify the company.\n\n` +
    `Findings:\n${findings}`
  )
}

const Scanner = forwardRef(function Scanner(_props, ref) {
  const initialResult = useRef(analyzeText(presets.fee)).current

  const [text, setText] = useState(presets.fee)
  const [activePreset, setActivePreset] = useState('fee')
  const [mode, setMode] = useState('paste')
  const [pickedFileStatus, setPickedFileStatus] = useState('')
  const [result, setResult] = useState(initialResult)
  const [displayScores, setDisplayScores] = useState({
    scam: initialResult.scam,
    ghost: initialResult.ghost,
    assignment: initialResult.assignment,
  })
  const [filledCells, setFilledCells] = useState({
    scam: getFilledTarget(initialResult.scam),
    ghost: getFilledTarget(initialResult.ghost),
    assignment: getFilledTarget(initialResult.assignment),
  })
  const [sweptCount, setSweptCount] = useState(
    () =>
      buildHighlightParts(initialResult.raw || '', initialResult.evidence).filter(
        (p) => p.type === 'mark'
      ).length
  )
  const [auditProgress, setAuditProgress] = useState(null)
  const [verdictCycle, setVerdictCycle] = useState(0)
  const [liftedIdx, setLiftedIdx] = useState(null)
  const [liftCycle, setLiftCycle] = useState(0)

  const timersRef = useRef([])
  const rafsRef = useRef([])
  const auditTokenRef = useRef(0)
  const liftTimerRef = useRef(0)
  const resultsRef = useRef(null)
  const previewRef = useRef(null)
  const fileInputRef = useRef(null)
  const scannerBoxRef = useRef(null)
  const sectionRef = useRef(null)

  const clearLift = () => {
    if (liftTimerRef.current) {
      clearTimeout(liftTimerRef.current)
      liftTimerRef.current = 0
    }
    setLiftedIdx(null)
  }

  const clearAuditAnimations = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
    rafsRef.current.forEach((id) => cancelAnimationFrame(id))
    rafsRef.current = []
  }

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const targets = section.querySelectorAll('.fade-in-scroll')
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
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

  useEffect(() => {
    return () => {
      auditTokenRef.current += 1
      clearAuditAnimations()
      clearLift()
    }
  }, [])

  useEffect(() => {
    const canHover = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches
    if (!canHover || prefersReducedMotion()) return

    const box = scannerBoxRef.current
    if (!box) return

    let spotRaf = 0
    let lastClientX = 0
    let lastClientY = 0

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse') return
      lastClientX = e.clientX
      lastClientY = e.clientY
      if (spotRaf) return
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0
        const rect = box.getBoundingClientRect()
        box.style.setProperty(
          '--sx',
          `${(lastClientX - rect.left).toFixed(1)}px`
        )
        box.style.setProperty(
          '--sy',
          `${(lastClientY - rect.top).toFixed(1)}px`
        )
        box.classList.add('spot-active')
      })
    }

    const onPointerLeave = () => {
      if (spotRaf) {
        cancelAnimationFrame(spotRaf)
        spotRaf = 0
      }
      box.classList.remove('spot-active')
    }

    box.addEventListener('pointermove', onPointerMove)
    box.addEventListener('pointerleave', onPointerLeave)

    return () => {
      if (spotRaf) {
        cancelAnimationFrame(spotRaf)
      }
      box.removeEventListener('pointermove', onPointerMove)
      box.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  const applyAnimatedResults = (res, token, shouldScroll) => {
    if (auditTokenRef.current !== token) return

    const reduced = prefersReducedMotion()
    const markCount = buildHighlightParts(res.raw || '', res.evidence).filter(
      (p) => p.type === 'mark'
    ).length
    const targets = {
      scam: res.scam,
      ghost: res.ghost,
      assignment: res.assignment,
    }
    const barTargets = {
      scam: getFilledTarget(res.scam),
      ghost: getFilledTarget(res.ghost),
      assignment: getFilledTarget(res.assignment),
    }

    setResult(res)
    setVerdictCycle((prev) => prev + 1)

    if (reduced) {
      setDisplayScores(targets)
      setFilledCells(barTargets)
      setSweptCount(markCount)
    } else {
      setSweptCount(0)
      setFilledCells({ scam: 0, ghost: 0, assignment: 0 })

      const duration = 340
      const start = performance.now()
      const keys = ['scam', 'ghost', 'assignment']

      setDisplayScores({ scam: 0, ghost: 0, assignment: 0 })

      const tick = (now) => {
        if (auditTokenRef.current !== token) return
        const progress = Math.min(1, (now - start) / duration)
        setDisplayScores({
          scam: targets.scam === 0 ? 0 : Math.round(progress * targets.scam),
          ghost: targets.ghost === 0 ? 0 : Math.round(progress * targets.ghost),
          assignment:
            targets.assignment === 0
              ? 0
              : Math.round(progress * targets.assignment),
        })
        if (progress < 1) {
          const id = requestAnimationFrame(tick)
          rafsRef.current.push(id)
        } else {
          setDisplayScores(targets)
        }
      }
      rafsRef.current.push(requestAnimationFrame(tick))

      keys.forEach((key) => {
        const count = barTargets[key]
        for (let i = 0; i < count; i += 1) {
          const id = setTimeout(() => {
            if (auditTokenRef.current !== token) return
            setFilledCells((prev) => ({
              ...prev,
              [key]: Math.max(prev[key], i + 1),
            }))
          }, i * 20)
          timersRef.current.push(id)
        }
      })

      for (let idx = 0; idx < markCount; idx += 1) {
        const id = setTimeout(() => {
          if (auditTokenRef.current !== token) return
          setSweptCount((prev) => Math.max(prev, idx + 1))
        }, 120 + idx * 240)
        timersRef.current.push(id)
      }
    }

    if (shouldScroll && resultsRef.current) {
      resultsRef.current.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }

  const runAudit = (inputText) => {
    auditTokenRef.current += 1
    const token = auditTokenRef.current
    clearAuditAnimations()
    clearLift()

    const reduced = prefersReducedMotion()
    const stepMs = reduced ? 90 : 320

    setAuditProgress({ label: AUDIT_STAGES[0].label, pct: 0 })

    AUDIT_STAGES.forEach((stage, i) => {
      const id = setTimeout(() => {
        if (auditTokenRef.current !== token) return
        setAuditProgress({ label: stage.label, pct: stage.pct })
      }, i * stepMs)
      timersRef.current.push(id)
    })

    const doneId = setTimeout(() => {
      if (auditTokenRef.current !== token) return
      setAuditProgress(null)
      applyAnimatedResults(analyzeText(inputText), token, true)
    }, AUDIT_STAGES.length * stepMs + 120)
    timersRef.current.push(doneId)
  }

  const handlePresetClick = (key) => {
    const nextText = presets[key]
    setActivePreset(key)
    setMode('paste')
    setText(nextText)
    runAudit(nextText)
  }

  useImperativeHandle(ref, () => ({
    openPreset(key) {
      if (!presets[key]) return
      handlePresetClick(key)
      const reduced = prefersReducedMotion()
      sectionRef.current?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'start',
      })
    },
  }))

  const handleRunAudit = () => {
    runAudit(text)
  }

  const handleEvidenceClick = (idx) => {
    const preview = previewRef.current
    if (!preview) return

    const mark =
      preview.querySelector(`mark[data-sweep-idx="${idx}"]`) ||
      preview.querySelector('mark.marker-sweep')
    if (!mark) return

    const targetIdx = Number(mark.getAttribute('data-sweep-idx') ?? 0)
    const reduced = prefersReducedMotion()

    clearLift()
    mark.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'center',
    })

    if (reduced) return

    setLiftedIdx(targetIdx)
    setLiftCycle((prev) => prev + 1)
    liftTimerRef.current = setTimeout(() => {
      liftTimerRef.current = 0
      setLiftedIdx(null)
    }, 420)
  }

  const handleDownloadReport = () => {
    const reportText = result ? buildReportText(result) : 'Run an audit first.'
    const blob = new Blob([reportText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'zhalviro-job-scan-report.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const sizeKb = Math.max(1, Math.round(file.size / 1024))
    setPickedFileStatus(`Reading locally: ${file.name} (${sizeKb} KB)...`)

    try {
      const outcome = await readLocalFile(file)
      setPickedFileStatus(outcome.status)
      if (outcome.ok) {
        setText(outcome.text)
        setMode('paste')
        runAudit(outcome.text)
      }
    } catch {
      setPickedFileStatus(
        'Could not read text from this PDF. Paste the text instead.'
      )
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const highlightParts = buildHighlightParts(result.raw || '', result.evidence)
  const verdict = getVerdict(result)
  let markIdx = -1

  return (
    <section
      ref={sectionRef}
      id="scanner"
      className="bg-z-white text-z-ink py-20 lg:py-28 border-t border-z-light-border"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        <div className="fade-in-scroll text-center max-w-2xl mx-auto mb-12 space-y-3">
          <h2 className="text-[30px] sm:text-[40px] lg:text-[46px] font-semibold tracking-[-0.025em] leading-[1.12]">
            <span className="text-z-light-muted">
              Three scores, because a bad post
            </span>
            <span className="text-z-ink"> hurts you in three ways.</span>
          </h2>
          <p className="text-[15px] sm:text-base text-z-light-muted">
            Paste any job text or pick a sample below. Run the 3-stage audit to
            see line-by-line proof.
          </p>
        </div>

        <div
          ref={scannerBoxRef}
          id="scanner-box"
          className="fade-in-scroll clean-card scanner-spotlight-card p-5 sm:p-7 lg:p-8 grid lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex p-1 rounded-[10px] bg-z-outer border border-z-light-border"
                  role="tablist"
                >
                  <button
                    type="button"
                    id="tab-paste"
                    role="tab"
                    aria-selected={mode === 'paste'}
                    onClick={() => setMode('paste')}
                    className={
                      mode === 'paste'
                        ? 'scanner-mode-tab min-h-[44px] text-[14px] font-semibold px-3.5 py-2 rounded-[8px] bg-z-white text-z-ink shadow-sm transition-colors'
                        : 'scanner-mode-tab min-h-[44px] text-[14px] font-medium px-3.5 py-2 rounded-[8px] text-z-light-muted hover:text-z-ink transition-colors'
                    }
                  >
                    Paste Text
                  </button>
                  <button
                    type="button"
                    id="tab-pdf"
                    role="tab"
                    aria-selected={mode === 'pdf'}
                    onClick={() => setMode('pdf')}
                    className={
                      mode === 'pdf'
                        ? 'scanner-mode-tab min-h-[44px] text-[14px] font-semibold px-3.5 py-2 rounded-[8px] bg-z-white text-z-ink shadow-sm transition-colors'
                        : 'scanner-mode-tab min-h-[44px] text-[14px] font-medium px-3.5 py-2 rounded-[8px] text-z-light-muted hover:text-z-ink transition-colors'
                    }
                  >
                    Local PDF
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {PRESET_BUTTONS.map((btn) => {
                    const isActive = activePreset === btn.key
                    return (
                      <button
                        key={btn.key}
                        type="button"
                        data-preset={btn.key}
                        onClick={() => handlePresetClick(btn.key)}
                        className={
                          isActive
                            ? 'preset-btn min-h-[44px] font-mono text-xs px-3 py-2 rounded-[8px] border border-z-ink bg-z-ink text-white transition-colors'
                            : 'preset-btn min-h-[44px] font-mono text-xs px-3 py-2 rounded-[8px] border border-z-light-border bg-z-outer text-z-light-muted hover:text-z-ink transition-colors'
                        }
                      >
                        {btn.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div
                id="panel-paste"
                className={mode === 'paste' ? 'space-y-3' : 'hidden space-y-3'}
              >
                <label htmlFor="scanner-textarea" className="sr-only">
                  Job post text
                </label>
                <textarea
                  id="scanner-textarea"
                  rows={7}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full rounded-[12px] bg-z-dark text-zinc-100 border border-zinc-800 p-4 font-mono text-[15px] leading-[1.65] focus:outline-none focus:border-zinc-500 resize-y"
                />
                {highlightParts.length > 0 && (
                  <div
                    id="scanner-highlight-wrap"
                    className="rounded-[12px] bg-z-dark text-zinc-200 border border-zinc-800 p-4 space-y-2"
                  >
                    <div className="font-mono text-xs text-zinc-400 uppercase">
                      Matched Phrases Preview
                    </div>
                    <div
                      ref={previewRef}
                      id="scanner-highlight-preview"
                      className="font-mono text-[15px] leading-[1.7] whitespace-pre-wrap break-words text-zinc-200"
                    >
                      {highlightParts.map((part) => {
                        if (part.type === 'text') {
                          return <span key={part.key}>{part.text}</span>
                        }
                        markIdx += 1
                        const currentMarkIdx = markIdx
                        const isSwept = currentMarkIdx < sweptCount
                        const isLifted = currentMarkIdx === liftedIdx
                        const cls =
                          part.level === 'danger'
                            ? 'sweep-danger'
                            : 'sweep-warn'
                        return (
                          <mark
                            key={`${verdictCycle}-${part.key}-${
                              isLifted ? liftCycle : 0
                            }`}
                            data-sweep-idx={currentMarkIdx}
                            className={`marker-sweep ${cls}${
                              isSwept ? ' swept' : ''
                            }${isLifted ? ' marker-lift' : ''}`}
                          >
                            {part.text}
                          </mark>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div
                id="panel-pdf"
                className={`${
                  mode === 'pdf' ? '' : 'hidden '
                }rounded-[12px] bg-z-dark text-zinc-200 border border-dashed border-zinc-700 p-6 text-center space-y-3`}
              >
                <div className="font-mono text-xs text-zinc-400">
                  CLIENT-SIDE ONLY · ZERO SERVER UPLOAD
                </div>
                <p className="text-[15px] text-zinc-300">
                  Select an offer letter .pdf or .txt from your device to
                  inspect locally in-browser.
                </p>
                <input
                  ref={fileInputRef}
                  id="local-file-input"
                  type="file"
                  accept=".pdf,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  id="pick-file-btn"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary-dark min-h-[44px] text-[15px] font-semibold px-5 py-2.5 inline-flex items-center gap-1.5"
                >
                  Choose Local File ↗
                </button>
                <div
                  id="picked-file-status"
                  className="font-mono text-[14px] text-zinc-300"
                >
                  {pickedFileStatus}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {auditProgress && (
                <div
                  id="audit-progress-wrap"
                  className="rounded-[10px] bg-z-outer border border-z-light-border px-4 py-3 space-y-2"
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span id="stage-label" className="text-z-ink font-medium">
                      {auditProgress.label}
                    </span>
                    <span id="stage-pct" className="text-z-light-muted tabular">
                      {auditProgress.pct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                    <div
                      id="stage-bar"
                      className="h-full bg-z-ink transition-all duration-300"
                      style={{ width: `${auditProgress.pct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-z-light-muted">
                  Runs locally · Text signals only
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    id="download-report-btn"
                    onClick={handleDownloadReport}
                    className="min-h-[44px] text-[15px] font-medium px-4 py-2.5 rounded-full border border-z-light-border bg-z-outer hover:border-zinc-400 text-z-ink transition-colors"
                  >
                    Download .txt
                  </button>
                  <button
                    type="button"
                    id="run-audit-btn"
                    onClick={handleRunAudit}
                    className="min-h-[44px] bg-z-ink hover:bg-zinc-800 text-white text-[15px] font-semibold px-5 py-2.5 rounded-full transition-colors"
                  >
                    Run Audit <span className="cta-arrow">↗</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            ref={resultsRef}
            id="scanner-results"
            className="lg:col-span-5 flex flex-col justify-between gap-5 lg:border-l lg:border-z-light-border lg:pl-8 scroll-mt-24"
          >
            <div className="space-y-5">
              {RISK_ROWS.map((row) => {
                const targetScore = result[row.key]
                const shownScore = displayScores[row.key]
                const badge = getBadgeInfo(targetScore)
                const filledCount = filledCells[row.key]
                return (
                  <div key={row.key}>
                    <div className="flex items-baseline justify-between mb-2">
                      <span className="font-mono text-xs text-z-light-muted uppercase">
                        {row.label}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span
                          id={`${row.key}-val`}
                          className="font-mono text-2xl font-semibold tabular text-z-ink"
                        >
                          {shownScore}
                        </span>
                        <span className="font-mono text-xs text-z-light-muted">
                          / 100
                        </span>
                        <span
                          id={`${row.key}-pill`}
                          className={badge.className}
                        >
                          {badge.text}
                        </span>
                      </div>
                    </div>
                    <div id={`${row.key}-bar`} className="seg-bar">
                      {SEGMENTS.map((i) => (
                        <div
                          key={i}
                          className="seg-cell"
                          style={
                            i < filledCount
                              ? { backgroundColor: badge.color }
                              : undefined
                          }
                        />
                      ))}
                    </div>
                  </div>
                )
              })}

              <p className="text-[15px] text-z-light-muted pt-1">
                Risk signals, not proof. Always verify the company.
              </p>

              <div className="space-y-2.5 pt-2">
                <div className="font-mono text-xs text-z-light-muted uppercase">
                  Detected Evidence
                </div>
                {result.noSignals ? (
                  <p
                    id="evidence-empty-msg"
                    className="text-[15px] text-z-light-muted leading-relaxed"
                  >
                    No risk signals found in this text. Still verify the company
                    before applying.
                  </p>
                ) : result.insufficient || !result.evidence.length ? (
                  <p
                    id="evidence-empty-msg"
                    className="text-[15px] text-z-light-muted leading-relaxed"
                  >
                    Not enough information. Paste the full post.
                  </p>
                ) : (
                  <div id="evidence-list" className="space-y-2">
                    {result.evidence.map((ev, idx) => {
                      const borderCol =
                        ev.level === 'danger'
                          ? 'border-l-z-danger'
                          : 'border-l-z-warn'
                      const tagCol =
                        ev.level === 'danger'
                          ? 'text-z-danger'
                          : 'text-z-warn'
                      return (
                        <button
                          key={`${ev.tag}-${idx}`}
                          type="button"
                          data-finding-idx={idx}
                          onClick={() => handleEvidenceClick(idx)}
                          className={`finding-card min-h-[44px] w-full text-left rounded-[10px] border border-z-light-border border-l-2 ${borderCol} bg-z-outer/50 hover:border-zinc-400 p-3.5 cursor-pointer`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-[11px] font-medium ${tagCol}`}
                            >
                              {ev.tag}
                            </span>
                            <span className="font-mono text-[11px] text-z-light-muted">
                              View line ↗
                            </span>
                          </div>
                          <p className="font-mono text-[14px] text-z-ink mt-1 break-words [overflow-wrap:anywhere]">
                            &ldquo;{ev.phrase}&rdquo;
                          </p>
                          <p className="text-[15px] text-z-light-muted mt-1 leading-relaxed">
                            {ev.text}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            <div
              key={`verdict-${verdictCycle}`}
              id="verdict-footer"
              className={`${
                verdictCycle > 0 ? 'stamp-pop ' : ''
              }rounded-[10px] bg-z-outer border border-z-light-border px-3.5 py-3 font-mono text-xs text-z-ink flex items-center justify-between gap-2`}
            >
              <span id="verdict-summary">{verdict}</span>
              <span className="text-z-light-muted shrink-0">LOCAL AUDIT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
})

export default Scanner
