// The optical core, framework-free: usable without any of the components.

export { createSpring, springing, prefersReducedMotion, within, type Spring } from './spring'
export { refract, findBackdrop, refractsBackdrop, GLASS, rimMap, alongRimMap, onBackdropChange } from './refraction'
export {
  createLens,
  lensField,
  lensMap,
  distance,
  depthOf,
  shapeOf,
  tuning,
  boxUnits,
  REFRACTION,
  flat,
  unseen,
  understudy,
  liftAhead,
  mask,
  type Lens,
  type LensOptions,
  type Shape,
  type LensMap,
  type Light,
} from './lens'
export { drawsLens, createDrawnLens } from './drawn'
export { drawsWhole, drawsGlass, bevel, createOpticLens, finishOf, placed, type Optic } from './optics'
export { press, stretches } from './press'
export { container, svg } from './svg'
export { insertStyles } from './styles'
export { cx } from './cx'
export { held, HOLD } from './hold'
