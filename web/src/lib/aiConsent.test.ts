import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AIConsentHost } from '../components/AIConsentHost'
import { aiConsentStorageKey, hasAIConsent } from './aiConsent'

vi.mock('../components/LocalizedText', () => ({ default: ({ source }: { source: string }) => source }))

describe('AI consent disclosure', () => {
  beforeEach(() => {
    const values = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    })
  })

  it('asks again when consent was saved under the text that did not disclose voice replication', () => {
    localStorage.setItem(aiConsentStorageKey(), JSON.stringify({ version: '2026-09-21', timestamp: 1 }))
    expect(hasAIConsent()).toBe(false)
  })

  it('names every processor and discloses Gemini voice replication', () => {
    const text = renderToStaticMarkup(createElement(AIConsentHost))
    for (const processor of ['Luna', '阿里云百炼', 'OpenAI', 'Google Gemini']) expect(text).toContain(processor)
    expect(text).toContain('译音将复刻您的声音')
  })
})
