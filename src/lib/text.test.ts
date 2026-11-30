import { describe, expect, it } from 'vitest'
import { foldText } from './text'

describe('foldText', () => {
  it('ignora tildes, ñ-diéresis y mayúsculas', () => {
    expect(foldText('José MARÍA Núñez Güell')).toBe('jose maria nunez guell')
  })

  it('tolera valores vacíos', () => {
    expect(foldText(null)).toBe('')
    expect(foldText(undefined)).toBe('')
  })
})
