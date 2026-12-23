import { describe, expect, it } from 'vitest'
import { cameFrom, isHistoryMove } from './navigation'

describe('isHistoryMove', () => {
  it('is Back or Forward when the history is already at the page being opened', () => {
    expect(isHistoryMove({ fullPath: '/settings' }, { current: '/settings' })).toBe(true)
  })

  it('is not a push or a replace, which move the history after the guards', () => {
    expect(isHistoryMove({ fullPath: '/a' }, { back: '/', current: '/b' })).toBe(false)
  })

  it('is not, with no entry', () => {
    expect(isHistoryMove({ fullPath: '/' }, null)).toBe(false)
  })
})

describe('cameFrom', () => {
  it('knows the page before this one', () => {
    expect(cameFrom('/settings', { back: '/settings', current: '/settings/profile' })).toBe(true)
    expect(cameFrom('/items', { back: '/settings', current: '/items/1' })).toBe(false)
  })

  it('is false on the first page', () => {
    expect(cameFrom('/settings', { back: null, current: '/settings/profile' })).toBe(false)
    expect(cameFrom('/settings', undefined)).toBe(false)
  })
})
