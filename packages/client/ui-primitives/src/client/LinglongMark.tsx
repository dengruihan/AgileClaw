import type { IconProps } from './icons/props.ts'

/** Native viewBox of the Linglong mark (square, in user units). */
export const LINGLONG_MARK_VIEWBOX = { width: 24, height: 24 }

/** The curled tail plume; `EmptyHero` rotates this subpath around its base for the hover wag. */
export const LINGLONG_TAIL_PATH = 'M3.20 2.20L1.70 7.20C1.56 8.59 1.91 11.14 2.20 12.40C2.49 13.66 3.31 15.63 3.80 16.40C4.29 17.17 5.12 17.56 5.80 18.00C6.48 18.44 8.50 19.71 8.80 19.60C9.10 19.49 8.38 17.61 8.00 17.20C7.62 16.79 6.40 17.20 6.00 16.60C5.60 16.00 5.09 13.89 5.10 12.80C5.11 11.71 6.36 10.05 6.10 8.60L3.20 2.20Z'

/**
 * Subpaths of the Linglong mark in drawing order: the tail plume, then the head
 * and seated body that cradle the jade bead. Both are solid `currentColor`
 * fills, so the mark reads as one silhouette at 16 px.
 * Exported for consumers that compose their own svg (hero hover, masks) around the same geometry.
 */
export const LINGLONG_MARK_PATHS = [
  LINGLONG_TAIL_PATH,
  'M7.50 9.60L11.20 7.20C11.94 6.63 12.53 6.30 12.90 5.40L13.90 0.60L16.60 6.40L19.60 1.60L18.60 9.80C18.60 11.28 19.49 11.55 19.60 12.40C19.71 13.25 19.63 15.08 19.40 16.00C19.17 16.92 18.53 18.39 17.90 19.10C17.27 19.81 15.77 20.89 14.80 21.20C13.83 21.51 11.89 21.54 10.80 21.40C9.71 21.26 7.07 20.64 6.80 20.20C6.53 19.76 8.28 18.72 8.80 18.20C9.32 17.68 10.08 17.11 10.60 16.40C11.12 15.69 12.68 13.66 12.60 13.00C12.52 12.34 10.70 12.06 10.00 11.60L7.50 9.60Z',
] as const

/**
 * Render the Linglong fox mark.
 * @param props.size - rendered width and height in px (default 24; the mark is square).
 * @param props.className - extra class for layout placement.
 * @returns the mark svg (aria-hidden; pair with the wordmark for accessibility).
 */
export function LinglongMark({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox={`0 0 ${String(LINGLONG_MARK_VIEWBOX.width)} ${String(LINGLONG_MARK_VIEWBOX.height)}`}
      fill="none"
      aria-hidden="true"
    >
      <g fill="currentColor">
        {LINGLONG_MARK_PATHS.map(path => <path key={path} d={path} />)}
      </g>
    </svg>
  )
}
