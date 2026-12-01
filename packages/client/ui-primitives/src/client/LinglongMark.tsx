import type { IconProps } from './icons/props.ts'

/** Native viewBox of the Linglong mark (square, in user units). */
export const LINGLONG_MARK_VIEWBOX = { width: 24, height: 24 }

/**
 * Subpaths of the Linglong mark: curled tail, seated body, head, and the two ears.
 * Exported for consumers that compose their own svg (hero hover, masks) around the same geometry.
 */
export const LINGLONG_MARK_PATHS = [
  'M16.2 21.4C20.2 21.2 22.8 18.6 22.8 15 22.8 11.9 21.3 9.4 18.9 8.2 20.7 10.5 21.4 13.1 20.9 15.6 20.4 18.2 18.8 20 16.2 20.6Z',
  'M7.6 13.4h8.8c1.9 0 3.4 1.6 3.2 3.5l-.6 3.4c-.2 1.3-1.3 2.3-2.6 2.3H7.6c-1.3 0-2.4-1-2.6-2.3l-.6-3.4c-.2-1.9 1.3-3.5 3.2-3.5Z',
  'M12 3.6c-3.9 0-7 2.5-7 6.1 0 2.7 1.7 5 4.1 5.9L12 17l2.9-1.4c2.4-.9 4.1-3.2 4.1-5.9 0-3.6-3.1-6.1-7-6.1Z',
  'M6.5 9 4.4 1.4c-.1-.5.4-.87.84-.57L11 5.2Z',
  'M17.5 9 19.6 1.4c.1-.5-.4-.87-.84-.57L13 5.2Z',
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
