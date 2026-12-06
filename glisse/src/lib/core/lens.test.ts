import { describe, expect, it } from 'vitest'
import { distance, lensField, type LensOptions, type Shape } from './lens'

const GLASS: LensOptions = { strength: 2, dispersion: 0.6, depth: 0.3, maxDepth: 36, dome: 0, splay: 1, relative: true, bezel: true, paintsLight: true }

describe('distance', () => {
  it('is the signed distance to a rounded rectangle', () => {
    // Inside the middle: negative, as deep in as the shorter half.
    expect(distance(0, 0, 50, 20, 10)).toBe(-20)
    // On the right edge: zero.
    expect(distance(50, 0, 50, 20, 10)).toBeCloseTo(0, 6)
    // Outside, past a corner: the corner's radius sets it.
    expect(distance(60, 30, 50, 20, 10)).toBeGreaterThan(0)
  })

  it('does not depend on the corner radius away from a corner', () => {
    expect(distance(0, 19, 50, 20, 2)).toBeCloseTo(distance(0, 19, 50, 20, 18), 6)
  })
})

describe('lensField', () => {
  const shape: Shape = { width: 240, height: 120, radius: 60 }

  it('gives four numbers per sample, across and down', () => {
    const field = lensField(shape, GLASS, 1)
    expect(field.data.length).toBe(field.columns * field.rows * 4)
    expect(field.columns).toBeGreaterThan(0)
    expect(field.rows).toBeGreaterThan(0)
  })

  it('is finite everywhere', () => {
    const field = lensField(shape, GLASS, 1)
    for (const value of field.data) expect(Number.isFinite(value)).toBe(true)
  })

  it('is the same for the same shape', () => {
    const a = lensField(shape, GLASS, 1)
    const b = lensField(shape, GLASS, 1)
    expect(Array.from(b.data)).toEqual(Array.from(a.data))
  })
})
