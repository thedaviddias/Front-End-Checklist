import { isPaletteShortcut } from '@/components/navigation/palette-shortcut'

describe('isPaletteShortcut', () => {
  it.each([
    { key: 'k', code: 'KeyK', ctrlKey: true },
    { key: 'л', code: 'KeyK', ctrlKey: true },
    { key: 'ל', code: 'KeyK', metaKey: true },
    { key: 'k', code: 'KeyV', metaKey: true }
  ])('opens the palette for $key on $code', options => {
    expect(isPaletteShortcut(new KeyboardEvent('keydown', options))).toBe(true)
  })

  it.each([
    { key: 't', code: 'KeyK', ctrlKey: true },
    { key: 'л', code: 'KeyK' },
    { key: 'л', code: 'KeyK', ctrlKey: true, altKey: true },
    { key: 'л', code: 'KeyK', ctrlKey: true, shiftKey: true },
    { key: 'л', code: 'KeyK', ctrlKey: true, isComposing: true },
    { key: 'Dead', code: 'KeyK', ctrlKey: true }
  ])('leaves other input alone: %j', options => {
    expect(isPaletteShortcut(new KeyboardEvent('keydown', options))).toBe(false)
  })
})
