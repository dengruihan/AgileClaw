import type { IconProps } from './icons/props.ts'
import badge from './assets/linglong-badge.png'
import badge2x from './assets/linglong-badge@2x.png'
import badge3x from './assets/linglong-badge@3x.png'

/**
 * Render the Linglong badge: the master artwork, resized to 24, 48 and 72 px so
 * the browser picks the density. The badge keeps its own deep-green ground, so
 * it reads the same on light and dark chrome.
 * @param props.size - rendered width and height in px (default 24; the badge is square).
 * @param props.className - extra class for layout placement.
 * @returns the badge image (decorative; pair it with the wordmark for the name).
 */
export function LinglongMark({ size = 24, className }: IconProps) {
  return (
    <img
      src={badge}
      srcSet={`${badge2x} 2x, ${badge3x} 3x`}
      width={size}
      height={size}
      className={className}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  )
}
