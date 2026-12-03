/** Home frame layer: a decorative Linglong badge below the Conversation content, played by clicks on blank home space. */
import { useState, type MouseEvent, type ReactNode } from 'react'
import type { HeroFrameOwnerProps } from '@agileclaw/dsh-client-ui-conversation/client'
import artwork from '../assets/linglong-decoration.png'
import css from './LinglongDecoration.module.css'

/** Interactive descendants whose clicks belong to the control, not to blank home space. */
const CONTROLS = 'button, a, input, textarea, select, label, [contenteditable], [role="button"], [role="dialog"], [role="menu"], [role="listbox"], [data-composer-card]'

/** Frame owner state and the wrapped content. */
export type LinglongDecorationProps = HeroFrameOwnerProps & { children: ReactNode }

/**
 * Classify a click that bubbled to the frame. React bubbles portaled overlays through their React parent, so a
 * target outside the frame's DOM subtree is excluded. A click that ends a text selection made inside the frame is
 * not a blank click; a selection elsewhere in the document does not block playback.
 * @param event - the click observed on the frame.
 * @returns whether the click is a primary click on blank home space.
 */
function isBlankClick(event: MouseEvent<HTMLDivElement>): boolean {
  // React reports element targets; text-node targets resolve to their parent element.
  const target = event.target as Element
  const frame = event.currentTarget
  const selection = window.getSelection()
  return event.button === 0
    && frame.contains(target)
    && target.closest(CONTROLS) === null
    && !(selection !== null && !selection.isCollapsed && frame.contains(selection.anchorNode))
}

/** Whether the visitor asked the platform for reduced motion. */
function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Wrap the Conversation scroll body; while the home is shown, float the Linglong badge below the Conversation content
 * once per blank click. The badge is the shipped artwork and CSS owns the whole motion, so no pixels are read.
 * @param props - the home state and the wrapped scroll body.
 * @returns a layout-neutral frame around the children.
 */
export function LinglongDecoration({ hero, children }: LinglongDecorationProps) {
  const [playing, setPlaying] = useState(false)
  // The stage unmounts with the blank home, so a motion left in flight must not replay on return.
  if (!hero && playing) setPlaying(false)
  const onClick = (event: MouseEvent<HTMLDivElement>): void => {
    if (hero && !playing && isBlankClick(event) && !prefersReducedMotion()) setPlaying(true)
  }
  return (
    <div className={css.layer} onClick={onClick}>
      {hero && <div className={css.stage} data-home-linglong="" data-playing={playing ? '' : undefined} aria-hidden="true"
        onAnimationEnd={() => { setPlaying(false) }}>
        <img className={css.art} src={artwork} alt="" draggable={false} />
      </div>}
      {children}
    </div>
  )
}
