const rules = [
  {
    category: 'scam',
    weight: 68,
    tag: 'RULE #04 · UPFRONT FEE',
    level: 'danger',
    negationCheck: true,
    requirePaymentContext: true,
    regex:
      /\b(?:security\s+deposit|onboarding\s+(?:&\s+laptop\s+verification\s+)?deposit|laptop\s+verification\s+deposit|refundable\s+(?:(?:₹|rs\.?|inr)\s*[\d,]+\s+)?(?:onboarding|security|registration|training|verification|processing)?\s*(?:fee|fees|deposit|charges?)?|registration\s+(?:fee|fees|charges?)|processing\s+(?:fee|fees|charges?)|security\s+(?:fee|fees|charges?)|training\s+(?:fee|fees|charges?)|deposit\s+is\s+required|(?:pay|send)\s+(?:₹|rs\.?|inr)\s*[\d,]+|deposit|upi|gpay|google\s+pay|paytm|phonepe|bhim|qr\s+code|scan\s+and\s+pay|scanner\s+pe\s+pay\s+karo)\b/i,
    detail:
      'Requests an upfront payment, deposit, or UPI transfer. Legitimate employers in India do not charge candidates.',
  },
  {
    category: 'scam',
    weight: 21,
    tag: 'RULE #09 · FREE DOMAIN',
    level: 'danger',
    negationCheck: false,
    regex: /[a-z0-9._%+-]+@(?:gmail|yahoo|outlook|hotmail)\.com\b/i,
    detail:
      'Uses a free personal email address instead of a verified company domain.',
  },
  {
    category: 'scam',
    weight: 14,
    tag: 'RULE #11 · URGENCY / ID',
    level: 'warn',
    negationCheck: false,
    regex:
      /\b(?:without\s+interview|before\s+\d+\s*(?:am|pm)|aadhaar(?:\s+copy)?|pan\s+card\s+copy|urgent\s+joining)\b/i,
    detail:
      'Uses high-pressure deadlines, skips interviews, or asks for Aadhaar/ID before verification.',
  },
  {
    category: 'ghost',
    weight: 45,
    tag: 'RULE #17 · GHOST LOOP',
    level: 'warn',
    negationCheck: false,
    regex:
      /\b(?:continuously\s+accepting|future\s+roles|reposted\s+\d+\s*(?:times|x|×)|1,200\+?\s*applicants|talent\s+pool\s+only)\b/i,
    detail:
      'Signals an evergreen talent pool or repeatedly reposted listing with low reply probability.',
  },
  {
    category: 'ghost',
    weight: 32,
    tag: 'RULE #18 · VAGUE COMPENSATION',
    level: 'warn',
    negationCheck: false,
    regex:
      /\b(?:compensation\s+discussed\s+later|stipend\s+decided\s+later|salary\s+not\s+disclosed)\b/i,
    detail:
      'Withholds stipend or compensation details until late in the hiring loop.',
  },
  {
    category: 'assignment',
    weight: 38,
    tag: 'RULE #21 · LIVE PRODUCT WORK',
    level: 'danger',
    negationCheck: false,
    regex:
      /\b(?:redesign\s+(?:our\s+)?live\s+(?:product|checkout|app|website|landing\s+page)|fix\s+(?:our\s+)?live\s+production|work\s+will\s+be\s+used\s+by\s+(?:the\s+)?company)\b/i,
    detail:
      'Asks candidates to build or redesign live company product features as a screening task.',
  },
  {
    category: 'assignment',
    weight: 32,
    tag: 'RULE #22 · UNREALISTIC DEADLINE',
    level: 'danger',
    negationCheck: false,
    regex:
      /\b(?:deploy\s+by\s+tomorrow|full\s+app\s+in\s+2\s+days|full\s+app\s+in\s+48\s+hours|build\s+a\s+complete\s+app\s+in\s+2\s+days)\b/i,
    detail:
      'Demands production deployment or a full application under an unreasonable 24–48 hour deadline.',
  },
  {
    category: 'assignment',
    weight: 28,
    tag: 'RULE #23 · UNPAID TRIAL / SOURCE CODE',
    level: 'warn',
    negationCheck: false,
    regex:
      /\b(?:unpaid\s+trial\s+work|no\s+stipend\s+for\s+trial\s+task|source\s+code\s+submission|unpaid\s+assignment\s+rounds?)\b/i,
    detail:
      'Requests unpaid trial labor or full source code handover without compensation.',
  },
]

export function findNonNegatedMatch(
  raw,
  regex,
  negationCheck,
  requirePaymentContext
) {
  const flags = regex.flags.includes('g') ? regex.flags : regex.flags + 'g'
  const re = new RegExp(regex.source, flags)
  const negRe =
    /\b(?:no|not|never|without|zero|free\s+of)\s+(?:(?:ask|asks|asking|charge|charges|charging|require|requires|requiring|collect|collects|collecting|pay|paying|take|taking|demand|demands|demanding|need|needs|needing)\s+)?(?:(?:for|to|of)\s+)?(?:(?:any|a|an|the|upfront|refundable|hidden|extra|prior|advance)\s+)*$/i
  const paymentRailRe =
    /^(?:upi|gpay|google\s+pay|paytm|phonepe|bhim|qr\s+code|scan\s+and\s+pay|scanner\s+pe\s+pay\s+karo)$/i
  const paymentDemandRe =
    /\b(?:fee|fees|deposit|charges?|pay|send\s+(?:money|₹|rs\.?|inr|\d)|transfer\s+(?:money|₹|rs\.?|inr|\d)|refundable|registration|processing|security|onboarding)\b/i
  let m
  while ((m = re.exec(raw)) !== null) {
    if (negationCheck) {
      const sliceBefore = raw.slice(Math.max(0, m.index - 60), m.index)
      const clauseBefore = sliceBefore.split(/[.!?\n;,]/).pop().toLowerCase()
      if (negRe.test(clauseBefore)) {
        continue
      }
    }
    if (requirePaymentContext && paymentRailRe.test(m[0])) {
      const sentStart = Math.max(
        0,
        raw.lastIndexOf('.', m.index),
        raw.lastIndexOf('!', m.index),
        raw.lastIndexOf('?', m.index),
        raw.lastIndexOf('\n', m.index)
      )
      const nextBreaks = [
        raw.indexOf('.', m.index),
        raw.indexOf('!', m.index),
        raw.indexOf('?', m.index),
        raw.indexOf('\n', m.index),
      ].filter((i) => i !== -1)
      const sentEnd = nextBreaks.length ? Math.min(...nextBreaks) : raw.length
      const sentence = raw.slice(sentStart, sentEnd)
      if (!paymentDemandRe.test(sentence)) {
        continue
      }
    }
    return { phrase: m[0], index: m.index, end: m.index + m[0].length }
  }
  return null
}

export function analyzeText(raw) {
  const trimmed = String(raw || '').trim()
  let scam = 0
  let ghost = 0
  let assignment = 0
  const evidence = []

  if (trimmed.length < 12) {
    return {
      scam: 0,
      ghost: 0,
      assignment: 0,
      evidence: [],
      insufficient: true,
      noSignals: false,
      raw: trimmed,
    }
  }

  rules.forEach((rule) => {
    const hit = findNonNegatedMatch(
      raw,
      rule.regex,
      rule.negationCheck,
      rule.requirePaymentContext
    )
    if (hit) {
      if (rule.category === 'scam') scam += rule.weight
      if (rule.category === 'ghost') ghost += rule.weight
      if (rule.category === 'assignment') assignment += rule.weight
      evidence.push({
        tag: rule.tag,
        level: rule.level,
        phrase: hit.phrase,
        index: hit.index,
        end: hit.end,
        text: rule.detail,
      })
    }
  })

  const noSignals = evidence.length === 0 && trimmed.length > 200
  const insufficient = evidence.length === 0 && trimmed.length <= 200
  return {
    scam: Math.min(100, scam),
    ghost: Math.min(100, ghost),
    assignment: Math.min(100, assignment),
    evidence,
    insufficient,
    noSignals,
    raw,
  }
}

export function getVerdict(res) {
  return res.scam >= 65
    ? 'DO NOT PAY · REPORT 1930'
    : res.assignment >= 65
      ? 'LIKELY FREE-WORK TRAP · PUSH BACK'
      : res.ghost >= 65
        ? 'LIKELY GHOST LISTING · SKIP'
        : res.noSignals
          ? 'NO RISK SIGNALS FOUND · VERIFY COMPANY'
          : res.insufficient
            ? 'NOT ENOUGH INFORMATION · PASTE FULL POST'
            : 'RISK SIGNALS DETECTED · VERIFY COMPANY'
}
