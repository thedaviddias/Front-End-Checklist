jest.mock('@repo/storage', () => ({
  loadPreferences: jest.fn(),
  savePreferences: jest.fn()
}))

import { loadPreferences, savePreferences } from '@repo/storage'
import i18n from 'i18next'
import {
  changeLanguage,
  formatDate,
  formatRelativeTime,
  getAvailableLanguages,
  getCurrentLanguage,
  getNativeName,
  getPlural,
  initI18n,
  isRTL,
  loadTranslations
} from '../index'
import { ar, en } from '../translations'

/**
 * Collect every leaf key path of a translation bundle
 */
function collectKeys(bundle: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(bundle).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof value === 'object' && value !== null
      ? collectKeys(value as Record<string, unknown>, path)
      : [path]
  })
}

/**
 * Collect every leaf string of a translation bundle
 */
function collectStrings(bundle: Record<string, unknown>): string[] {
  return Object.values(bundle).flatMap(value =>
    typeof value === 'object' && value !== null
      ? collectStrings(value as Record<string, unknown>)
      : [String(value)]
  )
}

describe('@repo/i18n', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(loadPreferences as jest.Mock).mockResolvedValue({
      locale: 'fr',
      theme: 'dark',
      selectedCategories: [],
      selectedPriorities: [],
      showCompleted: true,
      sortBy: 'priority',
      sortOrder: 'asc'
    })
  })

  it('initializes i18n using stored preferences', async () => {
    await initI18n()
    expect(getCurrentLanguage()).toBe('fr')
    expect(getAvailableLanguages()).toContain('en')
  })

  it('changes language and persists the selection', async () => {
    await initI18n()
    await changeLanguage('es')

    expect(i18n.language).toBe('es')
    expect(savePreferences).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'es', theme: 'dark' })
    )
  })

  it('falls back to defaults when no stored preferences exist', async () => {
    ;(loadPreferences as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce(null)

    await initI18n()
    await changeLanguage('en')

    expect(savePreferences).toHaveBeenCalledWith({
      locale: 'en',
      theme: 'system',
      selectedCategories: [],
      selectedPriorities: [],
      showCompleted: false,
      sortBy: 'priority',
      sortOrder: 'asc'
    })
  })

  it('loads translations and exposes locale helpers', async () => {
    await loadTranslations('en', 'custom', { hello: 'world' })
    expect(i18n.getResourceBundle('en', 'custom')).toEqual({ hello: 'world' })

    expect(getNativeName('fr')).toBe('Français')
    expect(getNativeName('xx' as any)).toBe('xx')
    expect(isRTL('ar')).toBe(true)
    expect(isRTL('en')).toBe(false)
    expect(getPlural(2, 'en')).toBe('other')
  })

  it('offers Arabic as a complete locale', () => {
    expect(getAvailableLanguages()).toContain('ar')
    expect(getNativeName('ar')).toBe('العربية')
    expect(isRTL('ar')).toBe(true)
    // The loadTranslations test above adds a runtime 'custom' namespace to en
    const englishKeys = collectKeys(en).filter(key => !key.startsWith('custom.'))
    expect(collectKeys(ar).sort()).toEqual(englishKeys.sort())
    expect(collectStrings(ar)).toHaveLength(133)
    expect(collectStrings(ar).every(value => value.trim().length > 0)).toBe(true)
  })

  it('keeps Arabic interpolation placeholders intact', () => {
    const placeholders = (bundle: Record<string, unknown>) =>
      collectStrings(bundle)
        .flatMap(value => value.match(/\{\{\w+\}\}/g) ?? [])
        .sort()
    expect(placeholders(ar)).toEqual(placeholders(en))
  })

  it('selects all six Arabic plural categories', () => {
    expect(getPlural(0, 'ar')).toBe('zero')
    expect(getPlural(1, 'ar')).toBe('one')
    expect(getPlural(2, 'ar')).toBe('two')
    expect(getPlural(5, 'ar')).toBe('few')
    expect(getPlural(15, 'ar')).toBe('many')
    expect(getPlural(100, 'ar')).toBe('other')
  })

  it('formats dates and relative time for locales', () => {
    const date = new Date('2026-03-10T00:00:00Z')
    expect(formatDate(date, 'en')).toContain('3')
    expect(typeof formatRelativeTime(new Date(Date.now() - 60_000), 'en')).toBe('string')
    expect(typeof formatRelativeTime(new Date(), 'en')).toBe('string')
  })
})
