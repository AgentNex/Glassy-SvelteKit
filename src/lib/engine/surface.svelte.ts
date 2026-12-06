// Glass surface: registers a DOM host with the shared WebGL2 engine and draws its glass.
// The Svelte 5 replacement for glass-layer.tsx's React lifecycle. The lens math is the
// kit's own; the engine is framework-agnostic.
//
//   <button use:glassSurface={{ material: 'clear' }}>Get started</button>
//
// The host keeps its own CSS look until the first glass frame is drawn, then the action
// sets `data-glass-ready` and the host drops its background, border and shadow.
// Without WebGL2 nothing changes: the CSS look stays.

import { drawAround, drawDom } from './dom-snapshot'
import {
  BUD,
  DESIGN_HEIGHT,
  PULL,
  SPRINGS,
  clamp,
  cohesionSoftness,
  getGlassEngine,
  lerp,
  mixRgb,
  rgbCss,
  smooth,
  stepSpring,
  surfaceColorOf,
  type GlassEngine,
  type GlassView,
  type Rgb,
  type Spring,
} from './engine'

export type GlassMaterial = 'clear' | 'tinted'
export type GlassDroplet = 'none' | 'apart' | 'merged'

/** Fine-tuning of the glass. Read on every frame: changing a value redraws without rebuilding. */
export type GlassOptics = {
  tintColor?: string
  borderColor?: string
  borderAlpha?: number
  borderWidth?: number
  outlineColor?: string
  outlineAlpha?: number
  outlineWidth?: number
  frostMix?: number
  frostEdge?: number
  saturation?: number
  clearBlur?: number
  clearBlurEdge?: number
  refraction?: number
  bendMode?: 'edge' | 'radial' | 'bezel'
  bendDepth?: number
  bendCurve?: number
  dispersion?: number
  magnify?: number
  zoom?: number
  rimShine?: number
  light?: number
  rim?: number
  rimWidth?: number
  bevel?: number
  fresnel?: number
  inner?: number
  reflection?: number
  caustic?: number
  mirror?: number
  cursorLight?: boolean
  shadow?: number
  shadowSoftness?: number
  shadowOffset?: number
  shadowFlush?: boolean
  dark?: { tint?: number; tintColor?: string; borderColor?: string; borderAlpha?: number; outlineColor?: string; outlineAlpha?: number }
}

export type GlassSurfaceOptions = {
  material?: GlassMaterial
  droplet?: GlassDroplet
  tint?: number
  blur?: number
  backdrop?: string
  live?: boolean
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  except?: string
  trigger?: string
  disabled?: boolean
  swell?: boolean
  pull?: boolean
  restHeight?: number
  optics?: GlassOptics
}

const PRESS_SCALE = 1.08
const HOVER_SCALE = 1.04
const HOVER_GROW = 0.08
const MAX_GROW_PX = 6
const DROPLET_GAP = 0.25
const PULSE = 0.16
const NOD_AT = 0.15
const PULSE_KICK = { x: 24, y: 20 }
const PULSE_BEND = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 }
const SETTLE = { after: 120, apart: 50 }
const GROW = 24
const GROW_WIDE = 128

let settleFrom = 0
let movedAt = 0

/** Asks for a picture of the page once things have come to rest. */
export function whenSettled(hold: (timer: number) => void, take: () => void) {
  const settle = () => {
    const wait = Math.max(settleFrom, movedAt + SETTLE.after) - performance.now()
    if (wait > 0) return hold(window.setTimeout(settle, wait))
    settleFrom = performance.now() + SETTLE.apart
    hold(0)
    take()
  }
  hold(window.setTimeout(settle, SETTLE.after))
}

export const GLASS_CSS = `
@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}
[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}
[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
@keyframes glass-marquee{to{transform:translateX(-50%)}}
[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}
@keyframes glass-in{from{opacity:0;filter:blur(3px);transform:translateY(4px)}}
[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-draw{from{stroke-dashoffset:25}}
[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}
@keyframes glass-spin{to{transform:rotate(1turn)}}
[data-glass-spin]{animation:glass-spin .8s linear infinite}
[data-glass-ready] [data-glass-fallback]{visibility:hidden}
[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}
@keyframes glass-fade{from{opacity:0}}
@keyframes glass-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}
`

let stylesInjected = false
function ensureGlassStyles() {
  if (typeof document === 'undefined') return
  if (stylesInjected || document.querySelector('style[data-liquid-glass]')) {
    stylesInjected = true
    return
  }
  stylesInjected = true
  const style = document.createElement('style')
  style.dataset.liquidGlass = ''
  style.textContent = GLASS_CSS
  document.head.appendChild(style)
}

const surfaces = new WeakMap<Element, GlassSurface>()
const lightOf = new WeakMap<Element, () => void>()

/** Lights the glass of this host once, at its centre, with no press behind it. */
export function lightGlass(host: Element) {
  lightOf.get(host)?.()
}

/** Asks the host's glass to measure again on its next frame. */
export function measureGlass(host: Element) {
  surfaces.get(host)?.dirty()
}

/** Plays the host's pulse (a swell as if hovered and pressed for a moment). */
export function pulseGlass(host: Element, hold?: number) {
  surfaces.get(host)?.pulse(hold)
}

/** Plays the host's nod (a hover swell alone). */
export function nodGlass(host: Element) {
  surfaces.get(host)?.nod()
}

export class GlassSurface {
  host: HTMLElement
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  engine: GlassEngine
  opts: GlassSurfaceOptions
  view: GlassView
  private cleanup: (() => void)[] = []
  private page = {
    canvas: document.createElement('canvas'),
    ctx: null as CanvasRenderingContext2D | null,
    key: '',
    at: 0,
    stale: true,
    fill: '',
    size: '',
    lx: 0,
    ly: 0,
    sx: 0,
    sy: 0,
    pinned: [] as Element[],
    painted: [] as Element[],
    pins: [] as { left: number; top: number; right: number; bottom: number }[],
    rigid: false,
    ex: 0,
    ey: 0,
    a: 1,
    d: 1,
    e: 0,
    f: 0,
    box: { left: 0, top: 0, right: 0, bottom: 0 },
    read: '',
    scrolled: false,
    timer: 0,
    near: undefined as Element[] | undefined,
  }
  private w = 0
  private h = 0
  private hasDroplet = false
  private corner: number | null = null
  private corners: [number, number, number, number] | null = null
  private surface: Rgb = [1, 1, 1]
  private color: [Rgb, Rgb] = [
    [1, 1, 1],
    [1, 1, 1],
  ]
  private border: [Rgb, Rgb] | null = null
  private borderAlpha = 1
  private outline: { color: Rgb; alpha: number } | null = null
  private darkGlass = false
  private colorT = 1
  private unpaintable = false
  private sampled = false
  private pressed = false
  private hovered = false
  private ready = false
  private press: Spring = { x: 0, v: 0 }
  private growX: Spring = { x: 0, v: 0 }
  private growY: Spring = { x: 0, v: 0 }
  private scale: Spring = { x: 1, v: 0 }
  private drop: Spring = { x: 0, v: 0 }
  private buds: { x: number; y: number; r: number; el: HTMLElement }[] = []
  private rode: string[] = []
  private budPull = 0
  private budClock = 0
  private budSprings: Spring[] = []
  private closing = 0
  private settle = 0
  private nodLeft = 0
  private nodDue = false
  private bend = 0
  private bendFrom = 0
  private bent = ''
  private unstretched = ''
  private unstretchedAt = ''
  private destroyed = false
  private io?: IntersectionObserver
  private ro?: ResizeObserver
  private mo?: MutationObserver
  private target!: HTMLElement
  private onDown!: () => void
  private onUp!: () => void
  private onEnter!: (e: PointerEvent) => void
  private onLeave!: () => void
  private onScroll?: (e: Event) => void
  private onMeasure!: () => void

  constructor(host: HTMLElement, options: GlassSurfaceOptions = {}) {
    this.host = host
    this.opts = options
    ensureGlassStyles()
    host.dataset.glassHost = ''
    const computed = getComputedStyle(host)
    if (computed.position === 'static') host.style.position = 'relative'
    if (computed.isolation !== 'isolate') host.style.isolation = 'isolate'
    this.canvas = document.createElement('canvas')
    this.canvas.setAttribute('aria-hidden', 'true')
    Object.assign(this.canvas.style, {
      position: 'absolute',
      zIndex: '-1',
      maxWidth: 'none',
      pointerEvents: 'none',
      width: '0',
      height: '0',
    } as CSSStyleDeclaration)
    host.insertBefore(this.canvas, host.firstChild)
    this.ctx = this.canvas.getContext('2d')!
    const engine = getGlassEngine()
    if (!engine || !this.ctx) throw new Error('liquid glass: no WebGL2 or 2D context')
    this.engine = engine
    this.view = this.createView()
    this.mount()
  }

  update(next: GlassSurfaceOptions) {
    const prev = this.opts
    this.opts = next
    if (
      prev.disabled !== next.disabled ||
      prev.material !== next.material ||
      prev.backdrop !== next.backdrop ||
      prev.live !== next.live ||
      prev.except !== next.except ||
      prev.trigger !== next.trigger ||
      prev.swell !== next.swell ||
      prev.pull !== next.pull
    ) {
      this.rebuild()
      return
    }
    this.dirty()
  }

  private rebuild() {
    this.teardown()
    this.view = this.createView()
    this.engine.add(this.view)
    this.mount()
  }

  dirty() {
    this.view.dirty = true
    this.engine.wake()
  }

  pulse(hold?: number) {
    if (!this.opts.swell || this.host.matches(':disabled')) return
    if (this.hovered) {
      this.growX.v += PULSE_KICK.x
      this.growY.v += PULSE_KICK.y
    }
    this.settle = Math.max(0, hold ?? PULSE)
    this.engine.light(this.view)
    this.dirty()
  }

  nod() {
    if (!this.opts.swell || this.host.matches(':disabled')) return
    if (this.hasDroplet && this.opts.droplet === 'merged' && this.drop.x >= NOD_AT) this.nodDue = true
    else this.playNod()
    this.dirty()
  }

  private playNod() {
    this.nodDue = false
    if (this.hovered) {
      this.growX.v += PULSE_KICK.x
      this.growY.v += PULSE_KICK.y
    } else this.nodLeft = PULSE
  }

  private setBend(next: string) {
    if (this.bent === next) return
    this.bent = next
    if (next) this.host.style.setProperty('--glass-bend', next)
    else this.host.style.removeProperty('--glass-bend')
  }

  private maxScale() {
    return 1 + (2 * MAX_GROW_PX) / Math.max(this.w, 1)
  }

  private createView(): GlassView {
    const host = this.host
    const ctx = this.ctx
    const clear = (this.opts.material ?? 'clear') === 'clear'
    const swell = this.opts.swell ?? true
    const pull = this.opts.pull ?? true
    const view: GlassView = {
      canvas: this.canvas,
      ctx,
      dirty: true,
      visible: false,
      button: swell,
      pull: pull && swell,
      grow: 1,
      step: (dt, still) => {
        if (still) {
          this.press.x = this.growX.x = this.growY.x = this.press.v = this.growX.v = this.growY.v = 0
          this.drop.x = this.hasDroplet && this.opts.droplet === 'apart' ? 1 : 0
          this.drop.v = 0
          for (const b of this.budSprings) {
            b.x = this.drop.x
            b.v = 0
          }
          this.closing = this.drop.x ? 0 : 1
          this.bendFrom = this.hovered ? 1 : 0
          this.settle = this.nodLeft = this.bend = 0
          this.nodDue = false
          this.setBend('')
          this.scale.x = 1
          view.grow = 1
          if (this.colorT !== 1) view.dirty = true
          this.colorT = 1
          return false
        }
        const greeting = this.settle > 0
        this.settle = Math.max(0, this.settle - dt)
        const nodding = this.nodLeft > 0
        this.nodLeft = Math.max(0, this.nodLeft - dt)
        const hov = this.hovered || greeting || nodding ? 1 : 0
        const down = this.pressed || (swell && view.held === true) || greeting
        const target = down ? Math.min(PRESS_SCALE, this.maxScale()) : hov ? Math.min(HOVER_SCALE, this.maxScale()) : 1
        const a = stepSpring(this.press, down ? 1 : 0, SPRINGS.press, dt)
        const b = stepSpring(this.growX, hov, SPRINGS.hoverX, dt)
        const c = stepSpring(this.growY, hov, SPRINGS.hoverY, dt)
        const d = stepSpring(this.scale, target, SPRINGS.press, dt)
        const apart = this.opts.droplet === 'apart' && view.visible && !this.pressed
        const row = this.buds.length > 0
        let e = this.hasDroplet
          ? stepSpring(this.drop, apart ? 1 : 0, row ? (apart ? SPRINGS.budBody : SPRINGS.budIn) : apart ? SPRINGS.dropletOut : SPRINGS.dropletIn, dt)
          : false
        this.budClock = row && apart ? this.budClock + dt : 0
        for (let i = 0; i < this.buds.length; i++) {
          const out = apart && this.budClock >= BUD.wait + (i ? BUD.lead + (i - 1) * BUD.stagger : 0)
          if (stepSpring((this.budSprings[i] ??= { x: 0, v: 0 }), out ? 1 : 0, out ? SPRINGS.budOut : SPRINGS.budIn, dt) || (apart && !out)) e = true
        }
        this.closing = clamp(this.closing + (apart ? -1 : 1) * dt * 12)
        if (this.nodDue && (apart || this.drop.x < NOD_AT)) this.playNod()
        this.bend = clamp(this.bend + ((greeting ? 1 : 0) - this.bend) * Math.min(1, dt * (greeting ? PULSE_BEND.in : PULSE_BEND.out)))
        if (!greeting && this.bend < 0.004) this.bend = 0
        this.bendFrom = clamp(this.bendFrom + (hov - this.bendFrom) * Math.min(1, dt * (hov > this.bendFrom ? PULSE_BEND.even : PULSE_BEND.back)))
        const by = this.bend * PULSE_BEND.amount * 2 * HOVER_GROW
        this.setBend(
          this.bend
            ? `${(1 + (by * (this.growX.x - this.bendFrom) * this.h) / Math.max(this.w, 1)).toFixed(4)} ${(1 + by * (this.growY.x - this.bendFrom)).toFixed(4)}`
            : '',
        )
        view.grow = this.scale.x
        const fading = 1 - this.colorT > 0.004
        this.colorT = fading ? this.colorT + (1 - this.colorT) * Math.min(1, dt * 14) : 1
        return Boolean(a || b || c || d || e || greeting || nodding || this.nodDue || this.bend > 0 || fading || (clear && this.opts.live && view.visible))
      },
      lens: (refresh) => this.lens(refresh),
      drawn: () => {
        if (this.ready) return
        this.ready = true
        host.dataset.glassReady = ''
      },
      lost: () => {
        delete host.dataset.glassReady
        view.grow = 1
      },
    }
    return view
  }

  private lens(refresh: boolean) {
    const host = this.host
    const view = this.view
    const clear = (this.opts.material ?? 'clear') === 'clear'
    const o = this.opts.optics
    const tintCover = this.opts.tint ?? 0.6
    const blur = this.opts.blur ?? 0
    const live = this.opts.live ?? false
    const backdrop = this.opts.backdrop
    const except = this.opts.except
    const swell = this.opts.swell ?? true
    const roomX = Math.max(0, typeof this.opts.slack === 'number' ? this.opts.slack : (this.opts.slack?.x ?? 0))
    const roomY = Math.max(0, typeof this.opts.slack === 'number' ? this.opts.slack : (this.opts.slack?.y ?? 0))
    const fixedWidth = typeof this.opts.slack === 'object' && !!this.opts.slack.fixedWidth

    if (refresh) {
      this.w = host.offsetWidth
      this.h = host.offsetHeight
      const style = getComputedStyle(host)
      const pxOf = (rounding: string) => (rounding.endsWith('%') ? (Math.min(this.w, this.h) * parseFloat(rounding)) / 100 : parseFloat(rounding) || 0)
      const px = pxOf(style.borderTopLeftRadius)
      this.corner = px >= Math.min(this.w, this.h) / 2 - 0.5 ? null : px
      const four: [number, number, number, number] = [px, pxOf(style.borderTopRightRadius), pxOf(style.borderBottomRightRadius), pxOf(style.borderBottomLeftRadius)]
      this.corners = this.corner !== null && four.some((r) => Math.abs(r - px) > 0.01) ? four : null
      const had = this.hasDroplet
      const marked = this.opts.droplet === 'none' || this.opts.droplet === undefined ? [] : ([...host.children].filter((c) => c.hasAttribute('data-glass-drop')) as HTMLElement[])
      this.hasDroplet = marked.length > 0
      this.buds =
        marked.length > 1
          ? marked
              .map((el) => ({ x: el.offsetLeft + host.clientLeft + el.offsetWidth / 2 - this.w / 2, y: el.offsetTop + host.clientTop + el.offsetHeight / 2 - this.h / 2, r: el.offsetWidth / 2, el }))
              .sort((a, b) => a.x - b.x)
              .slice(0, 4)
          : []
      this.rode.length = 0
      this.budPull = this.buds.length ? Math.max(0, this.w / 2 - (this.buds[0].x - this.buds[0].r - Math.max(0, this.buds[1].x - this.buds[1].r - this.buds[0].x - this.buds[0].r))) : 0
      if (this.hasDroplet !== had) this.engine.wake()
      const s = this.engine.resolveColor(surfaceColorOf(host.parentElement))
      this.surface = [s[0], s[1], s[2]]
      if (clear) {
        const luminance = 0.2126 * this.surface[0] + 0.7152 * this.surface[1] + 0.0722 * this.surface[2]
        const custom = o?.tintColor || getComputedStyle(host).getPropertyValue('--glass-tint').trim() || (luminance > 0.5 ? '' : (o?.dark?.tintColor ?? ''))
        const tc = custom ? this.engine.resolveColor(custom) : null
        const rgb: Rgb = tc ? [tc[0], tc[1], tc[2]] : luminance > 0.5 ? [1, 1, 1] : [0, 0, 0]
        const tone = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] > 0.5 ? 'light' : 'dark'
        if (host.dataset.glassTone !== tone) host.dataset.glassTone = tone
        this.darkGlass = tone === 'dark'
        this.color = [rgb, rgb]
        const line = this.darkGlass ? { ...o, ...o?.dark } : o
        const bc = line?.borderColor && (line.borderAlpha ?? 0) > 0 ? this.engine.resolveColor(line.borderColor) : null
        this.border = bc ? [[bc[0], bc[1], bc[2]], [bc[0], bc[1], bc[2]]] : null
        this.borderAlpha = bc ? clamp((line?.borderAlpha ?? 0) * bc[3]) : 1
        const oc = (line?.outlineAlpha ?? 0) > 0 ? this.engine.resolveColor(line?.outlineColor || '#000000') : null
        this.outline = oc ? { color: [oc[0], oc[1], oc[2]], alpha: clamp((line?.outlineAlpha ?? 0) * oc[3]) } : null
        this.colorT = 1
        this.sampled = true
      } else {
        const hadReady = 'glassReady' in host.dataset
        const transition = host.style.transition
        host.style.transition = 'none'
        if (hadReady) delete host.dataset.glassReady
        const st = getComputedStyle(host)
        const fill = this.engine.resolveColor(st.backgroundColor)
        const bw = st.borderTopStyle === 'solid' ? parseFloat(st.borderTopWidth) || 0 : 0
        const bc = this.engine.resolveColor(st.borderTopColor)
        const cannot = st.backgroundImage !== 'none' || (st.borderTopStyle !== 'solid' && st.borderTopStyle !== 'none')
        if (hadReady) {
          host.dataset.glassReady = ''
          void getComputedStyle(host).backgroundColor
        }
        host.style.transition = transition
        const next = mixRgb(this.surface, [fill[0], fill[1], fill[2]], fill[3])
        const nextBorder: Rgb | null = bw > 0 && bc[3] > 0.02 ? mixRgb(next, [bc[0], bc[1], bc[2]], bc[3]) : null
        this.unpaintable = cannot || (fill[3] < 0.02 && !nextBorder)
        const now = this.sampled ? mixRgb(this.color[0], this.color[1], this.colorT) : next
        const nowBorder = this.sampled && this.border ? mixRgb(this.border[0], this.border[1], this.colorT) : (nextBorder ?? next)
        const changed = this.sampled && (now.some((v, i) => Math.abs(v - next[i]) > 0.004) || !!this.border !== !!nextBorder)
        this.color = [now, next]
        this.border = nextBorder ? [nowBorder, nextBorder] : null
        this.colorT = changed ? 0 : 1
        this.sampled = true
        if (changed) this.engine.wake()
      }
    }
    if (this.w < 2 || this.h < 2) return null
    if (this.unpaintable) {
      if (this.ready) {
        this.ready = false
        delete host.dataset.glassReady
      }
      return null
    }
    const p = clamp(this.press.x, -0.12, 1.15)
    const s = Math.max(0.5, this.scale.x)
    const k = lerp(1, Math.min(PRESS_SCALE, this.maxScale()), p) / s
    const grow = (this.h * HOVER_GROW) / s
    const row = this.buds.length > 0
    const t = this.hasDroplet ? clamp(this.drop.x, 0, row ? 1.2 : 1.06) : 0
    const pull = row ? this.budPull * t : this.h * (1 + DROPLET_GAP) * t
    const sh = Math.max(1, this.opts.restHeight ?? this.h)
    const hy = (this.h / 2) * k + grow * this.growY.x
    const dropX = (this.w / 2 - this.h / 2) * k + grow * lerp(this.growX.x - this.growY.x, this.growX.x * 0.5, smooth(0, 0.15, t))
    const swing = row ? Math.ceil((this.buds[this.buds.length - 1].x - (this.w / 2 - this.budPull)) * BUD.overshoot) + 2 : 0
    const reach = Math.max((this.w / 2) * k + grow * this.growX.x, !row && t > 0.001 ? dropX + hy : 0)
    const px = view.pulled?.sx ?? 1
    const py = view.pulled?.sy ?? 1
    const most = px === 1 && py === 1 ? 0 : Math.max(this.w, this.h) <= PULL.smallUntil ? PULL.smallStretchMax : PULL.stretchMax
    const melt = swell ? Math.ceil(cohesionSoftness(this.h) / 4) + 3 : 0
    const cast = (o?.shadow ?? 1) > 0
    const softly = (swell ? 34 : 34 * 0.6) * Math.max(0.05, o?.shadowSoftness ?? 1) * 1.5
    const below = ((swell ? 22 : 22 * 0.5) * Math.max(0, o?.shadowOffset ?? 1) * 1.6 + softly) / DESIGN_HEIGHT
    const beside = cast && (o?.shadowSoftness ?? 1) > 1 ? Math.ceil((sh * softly) / DESIGN_HEIGHT) + 8 : 0
    const bevelWidth = o?.bendMode !== 'bezel' ? 0 : o.bendDepth === undefined ? Math.min(0.3 * Math.min(this.w, this.h), 36) : (clamp(o.bendDepth) * Math.min(this.w, this.h)) / 2
    const bezel = bevelWidth > 0 ? { depth: bevelWidth, bend: (o?.refraction ?? 2) * 0.5 * bevelWidth, zoom: o?.zoom, split: 0.2 * Math.max(0, o?.dispersion ?? 0.6), shine: o?.rimShine } : undefined
    const outward = bezel && bezel.bend < 0 ? Math.ceil(-bezel.bend) + 2 : 0
    const padX = Math.max(8, Math.ceil(reach * (1 + most) - this.w / 2 + 2), melt, swing, beside, outward)
    const above = Math.max(10, Math.ceil(hy * (1 + most) - this.h / 2 + 2), melt, Math.ceil(beside / 3), outward)
    const padBottom = Math.max(!cast ? above : Math.round(sh * Math.max(0.8, below + 0.08) + 4) + (beside ? 8 : 0), outward)
    const padTop = above + (roomX > 0 || roomY > 0 ? (GROW - ((Math.ceil(this.h) + above + padBottom) % GROW)) % GROW : 0)
    const spare = roomX > 0 && !fixedWidth ? (GROW_WIDE - ((Math.ceil(this.w) + 2 * padX) % GROW_WIDE)) % GROW_WIDE : 0
    const origin = `${padX + this.w / 2}px ${padTop + this.h / 2}px`
    const undo = px === 1 && py === 1 ? '' : `${(1 / px).toFixed(6)} ${(1 / py).toFixed(6)}`
    if (undo !== this.unstretched || (undo && origin !== this.unstretchedAt)) {
      this.canvas.style.transformOrigin = this.unstretchedAt = origin
      this.canvas.style.scale = this.unstretched = undo
    }
    const rect = host.getBoundingClientRect()
    const pc = clamp(this.press.x)
    const unit = sh / DESIGN_HEIGHT
    const bevel = lerp(DESIGN_HEIGHT * 0.42, 62, pc)
    const radius = this.corner === null ? 999 : this.corner * (hy / (this.h / 2))
    const each = this.corners ? (this.corners.map((r) => r * (hy / (this.h / 2))) as [number, number, number, number]) : undefined
    const strength = Math.max(clamp(o?.light ?? 1, 0, 3), 1e-4)
    const bridge = this.h * 0.34 * py * smooth(0, 0.15, t) * (1 - smooth(0.8, 1, t))
    const dip = Math.hypot(hy * py, (pull * k * px) / 2) - hy * py
    const droplets = !row
      ? undefined
      : this.buds.flatMap((b, i) => {
          const d = Math.min(this.budSprings[i]?.x ?? 0, 1 + BUD.overshoot)
          const size = lerp(BUD.seed, 1, smooth(0, Math.min(1, BUD.grown + i * BUD.grownStep), d))
          const x = lerp(lerp(this.buds[0].x, b.x, clamp(BUD.from)), b.x, d)
          this.ride(i, x - b.x, size, clamp(d))
          if (d <= 0.001) return []
          const soft = sh * BUD.softness * smooth(0, 0.15, d) * (1 - smooth(0.8, 1, d))
          return [{ x, y: b.y, r: b.r * size, k: soft * (1 - 0.6 * this.closing) }]
        })
    return {
      left: -padX - host.clientLeft,
      top: -padTop - host.clientTop,
      width: this.w + 2 * padX + spare,
      height: this.h + padTop + padBottom,
      unit,
      cx: padX + this.w / 2,
      cy: padTop + this.h / 2,
      hx: ((this.w / 2 - pull / 2) * k + grow * this.growX.x) * px,
      hy: hy * py,
      radius,
      corners: each,
      bodyX: (-pull / 2) * k * px,
      droplets,
      droplet: !row && t > 0.001 ? { x: dropX * px, r: hy * py, k: lerp(bridge, Math.min(bridge, 4 * dip), this.closing) } : undefined,
      bevel: (this.corner === null ? bevel : Math.min(bevel, (radius / unit) * 1.2)) * Math.max(0.05, o?.bevel ?? 1),
      band: this.corner === null || this.hasDroplet ? undefined : bevel * 0.35 * Math.max(0.05, o?.bendDepth ?? 1),
      shadow: (0.12 * lerp(0.55, 1, pc) * Math.max(0, o?.shadow ?? 1)) / strength,
      shadowSoftness: 34 * lerp(0.6, 1, pc) * Math.max(0.05, o?.shadowSoftness ?? 1),
      shadowOffset: 22 * lerp(0.5, 1, pc) * Math.max(0, o?.shadowOffset ?? 1),
      shadowFlush: o?.shadowFlush,
      strength,
      tune: o && {
        rim: o.rim,
        rimWidth: o.rimWidth,
        fresnel: o.fresnel,
        inner: o.inner,
        reflection: o.reflection,
        caustic: o.caustic,
        mirror: o.mirror,
        bendCurve: o.bendCurve,
        bendDepth: o.bendDepth,
        saturation: o.saturation,
        frostEdge: o.frostEdge,
      },
      color: mixRgb(this.color[0], this.color[1], this.colorT),
      border: this.border ? mixRgb(this.border[0], this.border[1], this.colorT) : undefined,
      borderAlpha: clear ? this.borderAlpha : undefined,
      borderWidth: clear ? o?.borderWidth : undefined,
      outline: clear && this.outline ? { ...this.outline, width: Math.max(0, o?.outlineWidth ?? 1) } : undefined,
      surface: this.surface,
      edgeClear: 0.2,
      cursorLight: o?.cursorLight ?? true,
      pointerLight: true,
      reflection: !clear
        ? undefined
        : {
            height: sh,
            live,
            paint: (around: CanvasRenderingContext2D, reach: number) => {
              const r = host.getBoundingClientRect()
              const box = { left: r.left + (r.width - this.w) / 2 - padX, top: r.top + (r.height - this.h) / 2 - padTop, width: this.w + 2 * padX + spare, height: this.h + padTop + padBottom }
              drawAround(around, (backdrop ? host.closest(backdrop) : null) ?? document.body, box, reach, {
                skip: (el) => el === host || el.hasAttribute('data-glass-skip') || (!!except && el.matches(except)),
                onStale: () => this.dirty(),
              })
            },
          },
      refraction: clear
        ? {
            paint: (back: CanvasRenderingContext2D) => {
              back.translate(padX, padTop)
              const fill = rgbCss(this.surface)
              const recoloured = fill !== this.page.fill
              this.page.fill = fill
              back.fillStyle = fill
              back.fillRect(-padX, -padTop, this.w + 2 * padX + spare, this.h + padTop + padBottom)
              const root = (backdrop ? host.closest(backdrop) : null) ?? document.body
              const r = host.getBoundingClientRect()
              const lx = r.left + (r.width - this.w) / 2
              const ly = r.top + (r.height - this.h) / 2
              const target = back.canvas
              const key = `${target.width}:${target.height}:${Math.round(lx * 2)}:${Math.round(ly * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`
              const now = performance.now()
              if (!this.page.ctx) this.page.ctx = this.page.canvas.getContext('2d')
              const region = { left: lx - padX, top: ly - padTop, right: lx + this.w + padX, bottom: ly + this.h + padBottom }
              const dx = lx - this.page.lx + scrollX - this.page.sx
              const dy = ly - this.page.ly + scrollY - this.page.sy
              const touching = this.page.pinned.filter((el) => {
                const b = el.getBoundingClientRect()
                return b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom
              })
              const still =
                scrollX === this.page.sx && scrollY === this.page.sy
                  ? touching.every((el) => this.page.painted.includes(el))
                  : this.page.rigid && !touching.length && !this.page.pins.some((b) => b.right > dx - padX && b.left < dx + this.w + padX && b.bottom > dy - padTop && b.top < dy + this.h + padBottom)
              const rides = !live && still && this.page.size === `${target.width}:${target.height}` && Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05
              const at = back.getTransform()
              const moved = key !== this.page.key
              const holds =
                !live && this.page.ex + this.page.ey > 0 && still && at.a === this.page.a && at.d === this.page.d &&
                dx - padX > this.page.box.left - 0.05 && dy - padTop > this.page.box.top - 0.05 &&
                dx + this.w + padX < this.page.box.right + 0.05 && dy + this.h + padBottom < this.page.box.bottom + 0.05
              const byScroll = this.page.scrolled
              this.page.scrolled = false
              if (this.page.near !== view.near) {
                this.page.near = view.near
                this.page.stale = true
              }
              const aged = now - this.page.at > (live ? 12 : 120)
              const carried = rides && byScroll
              const again = !!this.page.ctx && (this.page.stale || (holds ? recoloured : (moved && !rides) || (aged && !carried)))
              clearTimeout(this.page.timer)
              this.page.timer = 0
              if (this.page.ctx && again) {
                this.page.stale = false
                this.page.key = key
                this.page.at = now
                this.page.size = `${target.width}:${target.height}`
                this.page.lx = lx
                this.page.ly = ly
                this.page.sx = scrollX
                this.page.sy = scrollY
                const rx = live ? 0 : roomX
                const ry = live ? 0 : roomY
                const ex = Math.round(rx * at.a)
                const ey = Math.round(ry * at.d)
                this.page.ex = ex
                this.page.ey = ey
                this.page.a = at.a
                this.page.d = at.d
                this.page.e = at.e
                this.page.f = at.f
                this.page.box = { left: -padX - rx, top: -padTop - ry, right: this.w + padX + rx, bottom: this.h + padBottom + ry }
                const reach = { left: region.left - rx, top: region.top - ry, right: region.right + rx, bottom: region.bottom + ry }
                if (this.page.canvas.width !== target.width + 2 * ex || this.page.canvas.height !== target.height + 2 * ey) {
                  this.page.canvas.width = target.width + 2 * ex
                  this.page.canvas.height = target.height + 2 * ey
                }
                const pc2 = this.page.ctx
                pc2.setTransform(1, 0, 0, 1, 0, 0)
                pc2.clearRect(0, 0, this.page.canvas.width, this.page.canvas.height)
                pc2.setTransform(at.a, at.b, at.c, at.d, at.e + ex, at.f + ey)
                const found = { pinned: [] as Element[], touched: false, loose: false }
                drawDom(pc2, root, {
                  origin: { left: lx, top: ly },
                  region: reach,
                  pinnedIn: region,
                  skip: (el) => el === host || el.hasAttribute('data-glass-skip') || !!view.near?.includes(el) || (!!except && el.matches(except)),
                  onStale: () => {
                    this.page.stale = true
                    view.dirty = true
                    this.engine.wake()
                  },
                  found,
                })
                this.page.pinned = found.pinned
                this.page.rigid = !found.loose
                this.page.painted = []
                this.page.pins = []
                for (const el of found.touched ? found.pinned : []) {
                  const b = el.getBoundingClientRect()
                  if (!(b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom)) continue
                  this.page.painted.push(el)
                  this.page.pins.push({ left: b.left - lx, top: b.top - ly, right: b.right - lx, bottom: b.bottom - ly })
                }
              }
              back.save()
              back.setTransform(1, 0, 0, 1, 0, 0)
              const kept = holds && !again
              const ox = kept ? -Math.round(this.page.ex + this.page.a * dx + this.page.e - at.e) : -this.page.ex
              const oy = kept ? -Math.round(this.page.ey + this.page.d * dy + this.page.f - at.f) : -this.page.ey
              back.drawImage(this.page.canvas, ox, oy)
              back.restore()
              if (kept ? !rides || (!byScroll && now - this.page.at > SETTLE.after) : carried && aged && !again) {
                whenSettled(
                  (timer) => (this.page.timer = timer),
                  () => {
                    this.page.stale = true
                    view.repaint = true
                    this.engine.wake()
                  },
                )
              }
              const read = `${target.width}:${target.height}:${ox}:${oy}`
              const shifted = read !== this.page.read
              this.page.read = read
              if (kept && shifted) movedAt = now
              return again || recoloured || shifted
            },
            refract: lerp(44, 37, pc) * Math.max(0, o?.refraction ?? 1),
            magnify: Math.max(0, o?.magnify ?? 0),
            dispersion: Math.max(0, o?.dispersion ?? 0.12),
            blurCenter: Math.max(0, o?.clearBlur ?? 0.35),
            blurEdge: Math.max(0, o?.clearBlurEdge ?? 2.2),
            frost: clamp(this.darkGlass ? (o?.dark?.tint ?? tintCover) : tintCover),
            blur,
            blurMix: o?.frostMix,
            radial: o?.bendMode === 'radial' ? 0.065 * Math.max(0, o?.refraction ?? 1) : undefined,
            bezel,
          }
        : undefined,
      screenX: rect.left + rect.width / 2,
      screenY: rect.top + rect.height / 2,
      scale: rect.width / Math.max(this.w * px, 1e-3),
    }
  }

  private ride(i: number, dx: number, size: number, out: number) {
    const key = `${dx.toFixed(1)}|${size.toFixed(3)}|${out.toFixed(3)}`
    if (this.rode[i] === key) return
    this.rode[i] = key
    const style = this.buds[i].el.style
    style.setProperty('--glass-drop-x', `${dx.toFixed(1)}px`)
    style.setProperty('--glass-drop-size', size.toFixed(3))
    style.setProperty('--glass-drop-out', out.toFixed(3))
  }

  private mount() {
    const host = this.host
    const isDisabled = () => host.matches(":disabled, [aria-disabled='true']")
    lightOf.set(host, () => {
      this.engine.light(this.view)
      this.dirty()
    })
    this.onDown = () => {
      if (!(this.opts.swell ?? true) || isDisabled()) return
      this.pressed = true
      this.engine.wake()
    }
    this.onUp = () => {
      this.pressed = false
      this.engine.wake()
    }
    this.onEnter = (e: PointerEvent) => {
      if (!(this.opts.swell ?? true) || e.pointerType !== 'mouse' || isDisabled()) return
      this.hovered = true
      this.dirty()
    }
    this.onLeave = () => {
      this.pressed = false
      this.hovered = false
      this.dirty()
    }
    this.target = (this.opts.trigger ? host.closest<HTMLElement>(this.opts.trigger) : null) ?? host
    if (this.target !== host) this.view.pressArea = this.target
    this.target.addEventListener('pointerdown', this.onDown)
    this.target.addEventListener('pointerup', this.onUp)
    this.target.addEventListener('pointercancel', this.onUp)
    this.target.addEventListener('pointerenter', this.onEnter)
    this.target.addEventListener('pointerleave', this.onLeave)
    this.io = new IntersectionObserver(([entry]) => {
      this.view.visible = entry.isIntersecting
      this.dirty()
    })
    this.io.observe(host)
    this.ro = new ResizeObserver(() => this.dirty())
    this.ro.observe(host)
    this.onMeasure = () => this.dirty()
    host.addEventListener('glass-measure', this.onMeasure)
    this.mo = new MutationObserver(() => this.dirty())
    this.mo.observe(host, {
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'disabled', 'aria-pressed', 'aria-checked', 'aria-selected', 'aria-expanded', 'data-state'],
    })
    if ((this.opts.material ?? 'clear') === 'clear') {
      this.onScroll = (e: Event) => {
        const box = e.target instanceof Element ? e.target : null
        if (!box) this.page.scrolled = true
        else if (box.contains(host)) this.page.stale = true
        else {
          const a = box.getBoundingClientRect()
          const b = this.canvas.getBoundingClientRect()
          if (!(a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom)) return
        }
        this.view.repaint = true
        this.engine.wake()
      }
      addEventListener('scroll', this.onScroll, { passive: true, capture: true })
    }
    this.engine.add(this.view)
  }

  private teardown() {
    const host = this.host
    this.engine.remove(this.view)
    clearTimeout(this.page.timer)
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.io?.disconnect()
    this.ro?.disconnect()
    host.removeEventListener('glass-measure', this.onMeasure)
    this.mo?.disconnect()
    if (this.onScroll) removeEventListener('scroll', this.onScroll, { capture: true })
    this.target?.removeEventListener('pointerdown', this.onDown)
    this.target?.removeEventListener('pointerup', this.onUp)
    this.target?.removeEventListener('pointercancel', this.onUp)
    this.target?.removeEventListener('pointerenter', this.onEnter as EventListener)
    this.target?.removeEventListener('pointerleave', this.onLeave)
    delete host.dataset.glassReady
    delete host.dataset.glassTone
    host.style.removeProperty('--glass-bend')
    for (const b of this.buds) for (const name of ['--glass-drop-x', '--glass-drop-size', '--glass-drop-out']) b.el.style.removeProperty(name)
    this.canvas.style.scale = ''
    lightOf.delete(host)
  }

  destroy() {
    if (this.destroyed) return
    this.destroyed = true
    this.teardown()
    this.canvas.remove()
    delete this.host.dataset.glassHost
    surfaces.delete(this.host)
  }
}

/** Svelte action: registers this host with the shared glass engine. */
export function glassSurface(node: HTMLElement, options: GlassSurfaceOptions = {}) {
  let surface: GlassSurface | null = null
  const start = (next: GlassSurfaceOptions) => {
    if (next.disabled) return
    try {
      surface = new GlassSurface(node, next)
      surfaces.set(node, surface)
    } catch {
      // No WebGL2 (or no 2D context): the host's CSS look stays.
      surface = null
    }
  }
  start(options)
  return {
    update(next: GlassSurfaceOptions) {
      if (next.disabled) {
        surface?.destroy()
        surface = null
        return
      }
      if (!surface) start(next)
      else surface.update(next)
    },
    destroy() {
      surface?.destroy()
      surface = null
    },
  }
}

/** An attachment form, for `{@attach glassSurface(opts)}` (Svelte 5.29+). */
export function glassSurfaceAttachment(options: GlassSurfaceOptions = {}) {
  return (node: HTMLElement) => {
    const action = glassSurface(node, options)
    return () => action.destroy()
  }
}
