/** Animated tail mask and static SVG fallback for the Linglong running Chat status. */
import css from './ChatView.module.css'

/** The Linglong tail, in the same crop the animation frames use. */
const TAIL_PATH = 'M16.5 22.2C20.6 21.8 23.2 18.9 23.2 15.2 23.2 11.8 21.4 9.2 18.8 8.1 21 9.3 22.2 11.5 22.2 13.7 22.2 15.8 21.4 17.7 20.1 19.1 19 20.2 17.8 21.2 16.5 22.2Z'

/**
 * Render the decorative running icon; the APNG asset owns its animation timing.
 * @returns mask and static SVG selected by browser capabilities and accessibility preferences.
 */
export function RunningLinglongTail() {
  return (
    <span className={css.runningIcon} aria-hidden="true">
      <span className={css.runningMarkAnimated} />
      <svg className={css.runningMarkStill} width="100%" height="100%" viewBox="15.6 7.4 8 15.5" fill="none">
        <path d={TAIL_PATH} fill="currentColor" />
      </svg>
    </span>
  )
}
