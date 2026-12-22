import { afterEach, expect, it, vi } from 'vitest'
import { saveSession } from './session.ts'
import { consumeSsoHandoff } from './ssoHandoff.ts'

vi.mock('./session.ts', () => ({ saveSession: vi.fn(), SUPER_HRM: 'SUPER_HRM' }))

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

function handoff(value: string) {
  const doc = { cookie: 'other=1; di_ichi_sso=' + encodeURIComponent(value) }
  vi.stubGlobal('document', doc)
  consumeSsoHandoff()
  return doc.cookie
}

it('saves a HRM session and expires the cookie', () => {
  const cookie = handoff(JSON.stringify({ userType: 'HRM', accessToken: 'new', branchId: 'b', email: 'a@example.org' }))
  expect(cookie).toContain('Max-Age=0')
  expect(saveSession).toHaveBeenCalledWith({ accessToken: 'new', userType: 'HRM', branchId: 'b', userId: '', fullName: '' }, false)
})

it('leaves another portal’s cookie untouched', () => {
  const value = JSON.stringify({ userType: 'ADMIN', accessToken: 'new' })
  expect(handoff(value)).toBe('other=1; di_ichi_sso=' + encodeURIComponent(value))
  expect(saveSession).not.toHaveBeenCalled()
})

it('discards malformed JSON', () => {
  expect(handoff('{')).toContain('Max-Age=0')
  expect(saveSession).not.toHaveBeenCalled()
})

it('requires a branch only for HRM', () => {
  handoff(JSON.stringify({ userType: 'HRM', accessToken: 'new' }))
  expect(saveSession).not.toHaveBeenCalled()
  handoff(JSON.stringify({ userType: 'SUPER_HRM', accessToken: 'new' }))
  expect(saveSession).toHaveBeenCalledWith(expect.objectContaining({ branchId: null }), false)
})
