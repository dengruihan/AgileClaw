// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { RunningLinglongTail } from '../src/client/chat/RunningLinglongTail.tsx'

afterEach(cleanup)

/** Decoded edge of a PNG file, read from its IHDR chunk. */
function pngEdge(path: string): [number, number] {
  const png = readFileSync(path)
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  expect(png.toString('ascii', 12, 16)).toBe('IHDR')
  return [png.readUInt32BE(16), png.readUInt32BE(20)]
}

describe('RunningLinglongTail', () => {
  it('renders the badge image inside the decorative seat', () => {
    const view = render(<RunningLinglongTail />)
    const seat = view.container.firstElementChild!
    expect(seat.tagName).toBe('SPAN')
    expect(seat.getAttribute('aria-hidden')).toBe('true')
    const image = seat.querySelector('img')!
    expect(seat.children).toHaveLength(1)
    expect(image.getAttribute('alt')).toBe('')
    expect(image.getAttribute('src')).toContain('linglong-badge')
    expect(image.getAttribute('srcset')).toContain('2x')
    expect(view.container.querySelector('svg')).toBeNull()
  })

  it('ships badge bitmaps derived from the master at 2x for the 14px seat', () => {
    const base = resolve(import.meta.dirname, '../src/client/assets')
    expect(pngEdge(`${base}/linglong-badge.png`)).toEqual([28, 28])
    expect(pngEdge(`${base}/linglong-badge@2x.png`)).toEqual([56, 56])
  })
})
