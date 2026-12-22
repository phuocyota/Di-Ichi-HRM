import { saveSession, SUPER_HRM } from './session.ts'

const expiredCookie = 'di_ichi_sso=; Domain=di-ichi.edu.vn; Path=/; Max-Age=0; Secure; SameSite=Strict'

export function consumeSsoHandoff() {
  try {
    const cookie = document.cookie.split('; ').find((item) => item.startsWith('di_ichi_sso='))
    if (!cookie) return

    let data
    try {
      data = JSON.parse(decodeURIComponent(cookie.slice('di_ichi_sso='.length)))
    } catch {
      document.cookie = expiredCookie
      return
    }
    if (data?.userType !== 'HRM' && data?.userType !== SUPER_HRM) return

    document.cookie = expiredCookie
    if (typeof data.accessToken !== 'string' || !data.accessToken.trim()) return
    if (!data.branchId && data.userType !== SUPER_HRM) return
    saveSession({
      accessToken: data.accessToken,
      userId: data.userId || '',
      userType: data.userType,
      branchId: data.branchId || null,
      fullName: data.fullName || '',
    }, false)
  } catch {
    // Trình duyệt có thể chặn cookie hoặc bộ nhớ phiên.
  }
}
