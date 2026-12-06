import { describe, expect, it } from 'vitest'
import { within } from './spring'

describe('within', () => {
  it('is true for a time less than span ago', () => {
    expect(within(Date.now() - 10, 250)).toBe(true)
  })

  it('is false for a time longer ago', () => {
    expect(within(Date.now() - 10_000, 250)).toBe(false)
  })

  it('treats a clock set back as long ago', () => {
    expect(within(Date.now() + 5_000, 250)).toBe(false)
  })
})
