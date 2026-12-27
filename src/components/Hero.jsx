import HeroInbox from './HeroInbox'

export default function Hero({ onOpenInScanner }) {
  return (
    <section
      id="hero-section"
      className="hero-surface text-z-ivory pt-16 pb-20 lg:pt-24 lg:pb-28"
    >
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="hero-stagger-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 font-mono text-xs text-zinc-300">
            <span>JOB &amp; OFFER VERIFICATION · INDIA</span>
          </div>

          <h1 className="hero-stagger-2 text-[40px] sm:text-[54px] lg:text-[68px] font-semibold tracking-[-0.03em] leading-[1.06]">
            <span className="text-z-dark-muted">Verify the job post</span>
            <br />
            <span className="text-z-ivory">before you trust it.</span>
          </h1>

          <p className="hero-stagger-3 text-[16px] sm:text-lg text-zinc-300 leading-relaxed max-w-xl mx-auto">
            Paste any Internshala listing, LinkedIn DM, WhatsApp offer, or
            take-home assignment. Zhalviro checks for upfront fee traps, ghost
            jobs, and unpaid assignment traps in your browser.
          </p>

          <div className="hero-stagger-4 flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <a
              href="#scanner"
              className="btn-primary-dark min-h-[44px] text-[15px] font-semibold px-6 py-3 inline-flex items-center gap-2"
            >
              <span>Scan a Post Now</span>
              <span className="cta-arrow">↗</span>
            </a>
            <a
              href="#process"
              className="btn-secondary-dark min-h-[44px] text-[15px] font-medium px-6 py-3 inline-flex items-center"
            >
              See How It Works
            </a>
          </div>
        </div>

        <HeroInbox onOpenInScanner={onOpenInScanner} />
      </div>
    </section>
  )
}
