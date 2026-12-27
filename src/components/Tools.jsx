import { useEffect, useRef, useState } from 'react'

const TRACKER_KEY = 'zhalviro_app_tracker_v1'

const STATUS_OPTIONS = [
  'Applied',
  'No Reply',
  'Interviewing',
  'Offer',
  'Rejected',
]

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'reminder', label: '14d+ Reminder' },
]

function isValidApp(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.company === 'string' &&
    typeof item.date === 'string' &&
    typeof item.status === 'string'
  )
}

function loadApps() {
  try {
    const saved = localStorage.getItem(TRACKER_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.filter(isValidApp) : []
  } catch {
    return []
  }
}

function saveApps(nextApps) {
  try {
    localStorage.setItem(TRACKER_KEY, JSON.stringify(nextApps))
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function daysSince(dateStr) {
  if (!dateStr) return 0
  const applied = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(applied.getTime())) return 0
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.floor((today - applied) / 86400000))
}

function isReminderDue(app) {
  return (
    (app.status === 'Applied' || app.status === 'No Reply') &&
    daysSince(app.date) >= 14
  )
}

function getTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function Tools({ onTestAssignment }) {
  const sectionRef = useRef(null)
  const [apps, setApps] = useState(loadApps)
  const [filter, setFilter] = useState('all')
  const [company, setCompany] = useState('')
  const [date, setDate] = useState(getTodayIso)
  const [status, setStatus] = useState('Applied')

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

  const updateApps = (nextApps) => {
    setApps(nextApps)
    saveApps(nextApps)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmedCompany = company.trim()
    if (!trimmedCompany || !date) return
    const nextItem = {
      id: `${String(Date.now())}-${Math.random().toString(36).slice(2, 6)}`,
      company: trimmedCompany,
      date,
      status,
    }
    updateApps([nextItem, ...apps])
    setCompany('')
  }

  const handleStatusChange = (id, nextStatus) => {
    const nextApps = apps.map((item) =>
      item.id === id ? { ...item, status: nextStatus } : item
    )
    updateApps(nextApps)
  }

  const handleDelete = (id) => {
    const nextApps = apps.filter((item) => item.id !== id)
    updateApps(nextApps)
  }

  const visibleApps = apps.filter((a) => {
    if (filter === 'all') return true
    if (filter === 'reminder') return isReminderDue(a)
    return a.status === 'Applied' || a.status === 'Interviewing'
  })

  return (
    <section
      ref={sectionRef}
      id="tools"
      className="bg-z-black text-z-ivory py-20 lg:py-28 border-t border-zinc-800"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-12">
        <div className="fade-in-scroll max-w-2xl space-y-3">
          <h2 className="text-[30px] sm:text-[40px] lg:text-[46px] font-semibold tracking-[-0.025em] leading-[1.12]">
            <span className="text-z-dark-muted">Built for Indian students</span>
            <span className="text-z-ivory"> and early-career builders.</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="fade-in-scroll clean-dark-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-z-ivory">
                  Assignment Checker
                </h3>
                <span className="font-mono text-[11px] text-zinc-400">
                  FREE-WORK GUARD
                </span>
              </div>
              <p className="text-[15px] text-zinc-300 leading-relaxed">
                Spot disguised production tasks before you burn a weekend
                building free features.
              </p>
              <div className="space-y-2.5 text-[15px]">
                <div className="p-3.5 rounded-[10px] bg-zinc-900 border border-zinc-800">
                  <div className="font-mono text-[11px] text-emerald-400 mb-1">
                    ✓ REAL TEST
                  </div>
                  <div className="text-zinc-200">
                    2–4 hr cap, mock data, repo stays yours.
                  </div>
                </div>
                <div className="p-3.5 rounded-[10px] bg-zinc-900 border border-zinc-800">
                  <div className="font-mono text-[11px] text-red-400 mb-1">
                    ✕ FREE WORK TRAP
                  </div>
                  <div className="text-zinc-200">
                    &ldquo;Redesign our live checkout &amp; deploy by
                    tomorrow.&rdquo;
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              id="test-assignment-btn"
              onClick={onTestAssignment}
              className="btn-secondary-dark min-h-[44px] text-[15px] font-medium px-4 py-2.5 inline-flex items-center justify-center gap-1.5 w-full"
            >
              Test an Assignment Brief <span className="cta-arrow">↗</span>
            </button>
          </div>

          <div className="fade-in-scroll lg:col-span-2 clean-dark-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-z-ivory">
                    Application Tracker
                  </h3>
                  <p className="font-mono text-xs text-zinc-400 mt-0.5">
                    14-DAY NO-REPLY REMINDER · SAVED IN YOUR BROWSER
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTERS.map((f) => {
                    const isActive = filter === f.key
                    return (
                      <button
                        key={f.key}
                        type="button"
                        data-filter={f.key}
                        onClick={() => setFilter(f.key)}
                        className={
                          isActive
                            ? 'trk-filter min-h-[44px] font-mono text-xs px-3.5 py-2 rounded-[8px] bg-white text-z-black font-semibold'
                            : 'trk-filter min-h-[44px] font-mono text-xs px-3.5 py-2 rounded-[8px] border border-zinc-700 text-zinc-300 hover:text-white'
                        }
                      >
                        {f.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div
                id="tracker-list"
                className="divide-y divide-zinc-800 border-t border-b border-zinc-800"
              >
                {!visibleApps.length ? (
                  <div className="py-5 text-[15px] text-zinc-400">
                    {apps.length
                      ? 'No tracked applications match this filter.'
                      : 'No applications tracked yet. Add a company, date applied, and status below.'}
                  </div>
                ) : (
                  visibleApps.map((a) => {
                    const days = daysSince(a.date)
                    const reminder = isReminderDue(a)
                    return (
                      <div
                        key={a.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-[15px] font-medium text-z-ivory">
                            {a.company}
                          </div>
                          <div className="font-mono text-xs text-zinc-400">
                            Applied {a.date} · {days}d ago
                          </div>
                          {reminder && (
                            <div className="inline-block font-mono text-xs text-amber-300 bg-amber-950 border border-amber-800 px-2.5 py-1 rounded mt-1">
                              14+ days with no reply — follow up or move on
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            data-id={a.id}
                            value={a.status}
                            onChange={(e) =>
                              handleStatusChange(a.id, e.target.value)
                            }
                            className="trk-row-status min-h-[44px] rounded-[8px] bg-z-black border border-zinc-700 px-2.5 py-1.5 text-[14px] text-z-ivory"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            data-del={a.id}
                            onClick={() => handleDelete(a.id)}
                            className="trk-del-btn min-h-[44px] px-3 rounded-[8px] border border-zinc-700 text-xs font-mono text-zinc-300 hover:text-white hover:border-zinc-500"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <form
              id="tracker-form"
              onSubmit={handleSubmit}
              className="grid sm:grid-cols-12 gap-2.5"
            >
              <input
                id="trk-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company name"
                className="sm:col-span-5 min-h-[44px] rounded-[10px] bg-z-black border border-zinc-700 px-3.5 py-2 text-[15px] text-z-ivory placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400"
              />
              <input
                id="trk-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Date applied"
                className="sm:col-span-3 min-h-[44px] rounded-[10px] bg-z-black border border-zinc-700 px-3 py-2 font-mono text-[14px] text-z-ivory focus:outline-none focus:border-zinc-400"
              />
              <select
                id="trk-status"
                aria-label="Application status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="sm:col-span-2 min-h-[44px] rounded-[10px] bg-z-black border border-zinc-700 px-2.5 py-2 text-[15px] text-z-ivory focus:outline-none focus:border-zinc-400"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="sm:col-span-2 btn-primary-dark min-h-[44px] text-[15px] font-semibold px-4 py-2"
              >
                + Add
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
