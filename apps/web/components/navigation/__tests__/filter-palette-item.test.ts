import { filterPaletteItem } from '@/components/navigation/filter-palette-item'

describe('filterPaletteItem', () => {
  it('keeps a rule matched by Fuse on its description alone', () => {
    const title = 'Declare UTF-8 character encoding html'
    expect(filterPaletteItem(title, 'charset', ['rule'])).toBe(1)
  })

  it('filters unrelated actions but keeps matching actions', () => {
    expect(filterPaletteItem('all rules browse', 'charset')).toBe(0)
    expect(filterPaletteItem('all rules browse', 'browse')).toBeGreaterThan(0)
  })
})
