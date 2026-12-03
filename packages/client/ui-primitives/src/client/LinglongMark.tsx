import type { IconProps } from './icons/props.ts'

/**
 * Native viewBox of the Linglong mark: the emblem's artwork bounds, so the ring
 * fills the rendered box instead of carrying the 1024-unit canvas margin.
 */
export const LINGLONG_MARK_VIEWBOX = { width: 756, height: 767 }

/** Offset of the artwork inside the master canvas; the mark is drawn in master units. */
export const LINGLONG_MARK_ORIGIN = { x: 148, y: 120 }

/** Master-canvas edge the mark's path data is authored on. */
export const LINGLONG_MARK_CANVAS = 1024

/**
 * Subpaths of the Linglong mark. The fox is one closed path whose inner hollow
 * is the pearl, so a single `currentColor` fill renders the ring with the bead
 * knocked out — the shape that survives 16 px.
 * Exported for consumers that compose their own svg (hero hover, masks) around the same geometry.
 */
export const LINGLONG_MARK_PATHS = [
  'M 466 204 C 452 200 436 198 420 198 C 398 198 376 201 354 207 C 330 215 305 228 282 241 C 262 258 244 278 228 300 C 216 318 209 327 202 333 C 196 346 188 362 180 380 C 174 394 168 410 162 428 C 157 448 153 468 150 490 C 148 510 148 530 150 552 C 152 574 154 576 159 596 C 166 618 174 640 184 662 C 196 684 210 706 226 728 C 244 752 264 772 286 792 C 310 812 336 830 364 846 C 394 860 426 871 458 879 C 490 884 523 887 556 886 C 588 882 620 876 652 867 C 684 856 714 842 744 825 C 772 806 798 784 822 760 C 844 733 863 704 879 673 C 891 640 899 606 903 572 C 904 538 903 504 900 470 C 894 438 886 408 876 380 C 864 356 850 334 838 318 C 828 310 818 304 812 300 C 820 296 830 292 835 288 C 826 277 812 264 800 258 C 792 244 780 232 760 220 C 736 208 710 199 692 188 C 686 184 683 182 682 180 C 672 168 660 156 648 146 C 636 136 622 128 610 123 L 599 120 C 600 134 605 158 610 180 C 611 184 611 186 610 188 C 598 180 580 170 566 163 C 552 157 536 152 521 150 C 524 162 531 174 537 184 C 543 194 549 204 555 214 C 560 222 565 230 567 238 C 561 258 551 276 544 296 C 540 312 538 324 536 334 C 529 348 519 362 508 373 C 500 381 491 387 483 391 C 496 394 514 395 532 394 C 550 392 568 388 586 384 C 602 381 614 379 616 379 C 622 374 628 372 634 375 C 644 381 656 390 666 402 C 676 416 682 432 686 450 C 690 472 689 496 684 520 C 678 542 671 560 662 582 C 652 610 640 634 624 656 C 606 682 584 700 556 712 C 526 724 494 728 464 724 C 434 720 406 706 382 686 C 356 664 338 638 328 608 C 322 590 318 572 316 554 C 313 536 311 518 310 500 C 309 482 309 464 311 446 C 313 426 317 408 323 392 C 331 372 343 356 355 344 C 365 337 374 334 382 332 C 392 328 402 327 412 330 C 418 331 421 332 423 332 C 410 327 396 321 382 317 C 372 315 362 314 354 316 C 350 322 346 324 342 322 C 340 314 339 306 341 296 C 345 276 355 258 370 240 C 386 221 412 208 438 204 C 448 202 458 203 466 204 Z',
] as const

/**
 * Render the Linglong fox mark.
 * @param props.size - rendered width and height in px (default 24; the mark is square-ish).
 * @param props.className - extra class for layout placement.
 * @returns the mark svg (aria-hidden; pair with the wordmark for accessibility).
 */
export function LinglongMark({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox={`${String(LINGLONG_MARK_ORIGIN.x)} ${String(LINGLONG_MARK_ORIGIN.y)} ${String(LINGLONG_MARK_VIEWBOX.width)} ${String(LINGLONG_MARK_VIEWBOX.height)}`}
      fill="none"
      aria-hidden="true"
    >
      <g fill="currentColor">
        {LINGLONG_MARK_PATHS.map(path => <path key={path} d={path} />)}
      </g>
    </svg>
  )
}
