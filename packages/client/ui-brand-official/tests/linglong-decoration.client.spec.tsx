// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react'
import { createPortal } from 'react-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LinglongDecoration } from '../src/client/home-linglong/LinglongDecoration.tsx'

afterEach(() => {
  cleanup()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function reduceMotion(matches: boolean): void {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches })))
}

/** jsdom has no AnimationEvent, so React listens to the prefixed animation name there. */
function endMotion(stage: Element): void {
  for (const type of ['animationend', 'webkitAnimationEnd']) fireEvent(stage, new Event(type, { bubbles: true }))
}

describe('Linglong home decoration', () => {
  it('renders the shipped badge as a hidden layer before the scroll body', () => {
    reduceMotion(false)
    const view = render(<LinglongDecoration hero><p>content</p></LinglongDecoration>)
    const stage = view.container.querySelector('[data-home-linglong]')!
    expect(stage.getAttribute('aria-hidden')).toBe('true')
    expect(stage.hasAttribute('data-playing')).toBe(false)
    expect(stage.nextElementSibling?.textContent).toBe('content')
    expect(stage.querySelector('img')?.getAttribute('src')).toContain('linglong-decoration')
    expect(stage.querySelector('canvas')).toBeNull()
  })

  it('wraps its content without decoration outside the blank home', () => {
    reduceMotion(false)
    const view = render(<LinglongDecoration hero><p>content</p></LinglongDecoration>)
    view.rerender(<LinglongDecoration hero={false}><p>content</p></LinglongDecoration>)
    expect(view.container.querySelector('[data-home-linglong]')).toBeNull()
    expect(view.getByText('content')).toBeTruthy()
    fireEvent.click(view.getByText('content'))
    expect(view.container.querySelector('[data-home-linglong]')).toBeNull()
  })

  it('plays only for primary clicks on blank space inside its own frame', () => {
    reduceMotion(false)
    const overlay = document.createElement('div')
    document.body.append(overlay)
    const view = render(
      <LinglongDecoration hero>
        <section data-testid="blank">
          <button type="button">control</button>
          <div data-composer-card=""><span>card</span></div>
          {createPortal(<span>overlay</span>, overlay)}
        </section>
      </LinglongDecoration>,
    )
    const stage = view.container.querySelector('[data-home-linglong]')!
    fireEvent.click(view.getByText('control'))
    fireEvent.click(view.getByText('card'))
    fireEvent.click(view.getByText('overlay'))
    fireEvent.click(view.getByTestId('blank'), { button: 2 })
    expect(stage.hasAttribute('data-playing')).toBe(false)
    fireEvent.click(view.getByTestId('blank'))
    expect(stage.hasAttribute('data-playing')).toBe(true)
  })

  it('does not play when the click ends a text selection made inside its frame', () => {
    reduceMotion(false)
    const outside = document.createElement('p')
    outside.textContent = 'elsewhere'
    document.body.append(outside)
    const view = render(<LinglongDecoration hero><p data-testid="text">selectable headline</p></LinglongDecoration>)
    const stage = view.container.querySelector('[data-home-linglong]')!
    const text = view.getByTestId('text')
    const selection = window.getSelection()!
    selection.selectAllChildren(text)
    fireEvent.click(text)
    expect(stage.hasAttribute('data-playing')).toBe(false)
    // A selection left elsewhere in the document does not block playback.
    selection.selectAllChildren(outside)
    fireEvent.click(text)
    expect(stage.hasAttribute('data-playing')).toBe(true)
  })

  it('does not play when the document exposes no selection', () => {
    reduceMotion(false)
    vi.spyOn(window, 'getSelection').mockReturnValue(null)
    const view = render(<LinglongDecoration hero><p data-testid="text">headline</p></LinglongDecoration>)
    fireEvent.click(view.getByTestId('text'))
    expect(view.container.querySelector('[data-home-linglong]')?.hasAttribute('data-playing')).toBe(true)
  })

  it('leaves a running motion uninterrupted and accepts the next click after it ends', () => {
    reduceMotion(false)
    const view = render(<LinglongDecoration hero><p>content</p></LinglongDecoration>)
    const stage = view.container.querySelector('[data-home-linglong]')!
    fireEvent.click(view.getByText('content'))
    endMotion(stage)
    expect(stage.hasAttribute('data-playing')).toBe(false)
    fireEvent.click(view.getByText('content'))
    expect(stage.hasAttribute('data-playing')).toBe(true)
    fireEvent.click(view.getByText('content'))
    endMotion(stage)
    expect(stage.hasAttribute('data-playing')).toBe(false)
  })

  it('drops a motion left in flight when the blank home is left', () => {
    reduceMotion(false)
    const view = render(<LinglongDecoration hero><p>content</p></LinglongDecoration>)
    fireEvent.click(view.getByText('content'))
    expect(view.container.querySelector('[data-home-linglong]')?.hasAttribute('data-playing')).toBe(true)
    view.rerender(<LinglongDecoration hero={false}><p>content</p></LinglongDecoration>)
    expect(view.container.querySelector('[data-home-linglong]')).toBeNull()
    view.rerender(<LinglongDecoration hero><p>content</p></LinglongDecoration>)
    expect(view.container.querySelector('[data-home-linglong]')?.hasAttribute('data-playing')).toBe(false)
  })

  it('does not play when the visitor asked for reduced motion', () => {
    reduceMotion(true)
    const view = render(<LinglongDecoration hero><p>content</p></LinglongDecoration>)
    fireEvent.click(view.getByText('content'))
    expect(view.container.querySelector('[data-home-linglong]')?.hasAttribute('data-playing')).toBe(false)
  })
})
