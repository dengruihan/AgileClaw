/** Animated tail mask and static SVG fallback for the Linglong running Chat status. */
import css from './ChatView.module.css'

/** The Linglong tail plume, in the same crop the animation frames use. */
const TAIL_PATH = 'M3.20 2.20L1.70 7.20C1.56 8.59 1.91 11.14 2.20 12.40C2.49 13.66 3.31 15.63 3.80 16.40C4.29 17.17 5.12 17.56 5.80 18.00C6.48 18.44 8.50 19.71 8.80 19.60C9.10 19.49 8.38 17.61 8.00 17.20C7.62 16.79 6.40 17.20 6.00 16.60C5.60 16.00 5.09 13.89 5.10 12.80C5.11 11.71 6.36 10.05 6.10 8.60L3.20 2.20Z'

/** The tail crop the 60 animation frames share, in mark user units. */
const TAIL_VIEWBOX = '1.5 2 7.4 17.7'

/**
 * Render the decorative running icon; the APNG asset owns its animation timing.
 * @returns mask and static SVG selected by browser capabilities and accessibility preferences.
 */
export function RunningLinglongTail() {
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <span className={css.runningMarkAnimated} />
      <svg className={css.runningMarkStill} width="100%" height="100%" viewBox={TAIL_VIEWBOX} fill="none">
        <path d={TAIL_PATH} fill="currentColor" />
      </svg>
    </span>
  )
}
