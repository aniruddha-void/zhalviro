import { describe, expect, it } from 'vitest'
import { analyzeText, getVerdict } from './analyzeText'
import { presets } from './presets'

describe('analyzeText', () => {
  it('1. scores fee preset as 100 / 0 / 0', () => {
    const res = analyzeText(presets.fee)
    expect(res.scam).toBe(100)
    expect(res.ghost).toBe(0)
    expect(res.assignment).toBe(0)
    expect(res.evidence).toHaveLength(3)
    expect(getVerdict(res)).toBe('DO NOT PAY · REPORT 1930')
  })

  it('2. scores ghost preset as 0 / 77 / 0', () => {
    const res = analyzeText(presets.ghost)
    expect(res.scam).toBe(0)
    expect(res.ghost).toBe(77)
    expect(res.assignment).toBe(0)
    expect(res.evidence).toHaveLength(2)
    expect(getVerdict(res)).toBe('LIKELY GHOST LISTING · SKIP')
  })

  it('3. scores assignment preset as 0 / 0 / 98', () => {
    const res = analyzeText(presets.assignment)
    expect(res.scam).toBe(0)
    expect(res.ghost).toBe(0)
    expect(res.assignment).toBe(98)
    expect(res.evidence).toHaveLength(3)
    expect(getVerdict(res)).toBe('LIKELY FREE-WORK TRAP · PUSH BACK')
  })

  it('4. scores safe preset as 0 / 0 / 0', () => {
    const res = analyzeText(presets.safe)
    expect(res.scam).toBe(0)
    expect(res.ghost).toBe(0)
    expect(res.assignment).toBe(0)
    expect(res.evidence).toEqual([])
    expect(res.noSignals).toBe(true)
    expect(getVerdict(res)).toBe('NO RISK SIGNALS FOUND · VERIFY COMPANY')
  })

  it('5. does not create fee evidence for "No deposit required."', () => {
    const res = analyzeText('No deposit required.')
    expect(res.scam).toBe(0)
    expect(res.evidence.some((e) => e.tag === 'RULE #04 · UPFRONT FEE')).toBe(
      false
    )
  })

  it('6. does not create fee evidence for "We never ask for any registration fee."', () => {
    const res = analyzeText('We never ask for any registration fee.')
    expect(res.scam).toBe(0)
    expect(res.evidence.some((e) => e.tag === 'RULE #04 · UPFRONT FEE')).toBe(
      false
    )
  })

  it('7. does not trigger RULE #04 for "Payment via GPay is accepted for the course."', () => {
    const res = analyzeText('Payment via GPay is accepted for the course.')
    expect(res.scam).toBe(0)
    expect(res.evidence.some((e) => e.tag === 'RULE #04 · UPFRONT FEE')).toBe(
      false
    )
  })

  it('8. triggers RULE #04 for "Send the registration fee via GPay."', () => {
    const res = analyzeText('Send the registration fee via GPay.')
    expect(res.scam).toBe(68)
    expect(res.evidence.some((e) => e.tag === 'RULE #04 · UPFRONT FEE')).toBe(
      true
    )
  })

  it('9. returns insufficient true and 0/0/0 for short input "hello"', () => {
    const res = analyzeText('hello')
    expect(res.scam).toBe(0)
    expect(res.ghost).toBe(0)
    expect(res.assignment).toBe(0)
    expect(res.evidence).toEqual([])
    expect(res.insufficient).toBe(true)
  })
})
