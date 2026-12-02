/** Animated tail mask and static SVG fallback for the Linglong running Chat status. */
import css from './ChatView.module.css'

/** The Linglong tail plume, in the same crop the animation frames use. */
const TAIL_PATH = 'M13 22.6C9.2 22.4 5.8 20.4 4.8 16.8 3.8 12.8 4.6 10 6.8 8.8 7.8 11.4 8.6 14.4 9 17.2 9.3 19.6 10.2 21.8 13 22.6Z'

/** The tail crop the 60 animation frames share, in mark user units. */
const TAIL_VIEWBOX = '4.2 8 9.2 14.8'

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
