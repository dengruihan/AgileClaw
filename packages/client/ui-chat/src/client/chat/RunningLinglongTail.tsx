/** Linglong badge and its running animation for the Chat status. */
import { useEffect, useRef } from 'react'
import badge from '../assets/linglong-badge.png'
import badge2x from '../assets/linglong-badge@2x.png'
import css from './ChatView.module.css'

/** Transform tracks of the running breath: a slow tilt with a matching swell. */
const BREATH_KEYFRAMES: Keyframe[] = [
  { transform: 'rotate(-5deg) scale(0.97)' },
  { transform: 'rotate(5deg) scale(1.03)' },
  { transform: 'rotate(-5deg) scale(0.97)' },
]

/** One breath cycle; the badge is small enough that a slower turn reads as idle motion. */
const BREATH_DURATION_MS = 3200

/**
 * Whether the platform asks for motion. Environments without `matchMedia`
 * (jsdom) report no preference, so they keep the still badge.
 */
function prefersMotion(): boolean {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
}

/**
 * Render the decorative running badge. The animation is driven on the image
 * element so the stylesheet keeps owning the icon's box; reduced-motion readers
 * keep the still badge.
 * @returns the badge seat the status row renders.
 */
export function RunningLinglongTail() {
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const node = image.current
    if (node === null || !prefersMotion()) return
    const animation = node.animate(BREATH_KEYFRAMES, {
      duration: BREATH_DURATION_MS,
      iterations: Number.POSITIVE_INFINITY,
      easing: 'ease-in-out',
    })
    return () => { animation.cancel() }
  }, [])
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <img
        ref={image}
        src={badge}
        srcSet={`${badge2x} 2x`}
        alt=""
        draggable={false}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
    </span>
  )
}
