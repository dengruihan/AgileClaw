import type { IconProps } from './icons/props.ts'

/** Native viewBox of the Linglong mark (square, in user units). */
export const LINGLONG_MARK_VIEWBOX = { width: 24, height: 24 }

/**
 * Subpaths of the Linglong mark in drawing order: the curled tail plume, the
 * seated body, the head, and the two tall ears. The proportions follow the
 * rendered hero: narrow upright body, ears about half a head tall, and a plume
 * that reaches shoulder height on the left.
 * Exported for consumers that compose their own svg (hero hover, masks) around the same geometry.
 */
export const LINGLONG_MARK_PATHS = [
  'M13 22.6C9.2 22.4 5.8 20.4 4.8 16.8 3.8 12.8 4.6 10 6.8 8.8 7.8 11.4 8.6 14.4 9 17.2 9.3 19.6 10.2 21.8 13 22.6Z',
  'M12.6 12.2C11.6 14.4 11.2 17.4 11.3 19.8 11.4 21.6 12 22.4 13.1 22.6L16.6 22.6C17.7 22.4 18.3 21.6 18.4 19.8 18.5 17.4 18.1 14.4 17.1 12.2Z',
  'M11.2 9.8C11.2 7.2 12.6 5.4 14.7 5.4 16.8 5.4 18.2 7.2 18.2 9.8 18.2 11.5 17.2 12.6 16 13.2 15.5 13.6 15 14 14.7 14.8 14.4 14 13.9 13.6 13.4 13.2 12.2 12.6 11.2 11.5 11.2 9.8Z',
  'M11.6 8.6C11.5 5.4 11.6 2.8 12 1 12.9 2.8 13.7 4.8 14.2 6.6Z',
  'M17.8 8.6C17.9 5.4 17.8 2.8 17.4 1 16.5 2.8 15.7 4.8 15.2 6.6Z',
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
