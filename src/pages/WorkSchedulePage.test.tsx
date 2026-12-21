import { Children, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AssignDialog from '../components/AssignDialog.tsx'
import { weekDays } from '../lib/schedule.ts'
import WorkSchedulePage from './WorkSchedulePage.tsx'

// Vitest chạy trong Node. Giữ state của trang giữa các lần gọi handler, bỏ qua effect tải API.
const state = vi.hoisted(() => ({ values: [] as unknown[], index: 0 }))
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  useEffect: () => {},
  useRef: (current: unknown) => ({ current }),
  useCallback: (callback: unknown) => callback,
  useState(initial: unknown) {
    const index = state.index++
    if (!(index in state.values)) {
      state.values[index] = typeof initial === 'function' ? initial() : initial
    }
    return [state.values[index], (next: unknown) => {
      state.values[index] = typeof next === 'function' ? next(state.values[index]) : next
    }]
  },
}))

const branches = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]
const session = { userId: 'hr', branchId: 'a', userType: 'SUPER_HRM', fullName: 'HR', accessToken: '' }

function calendar() {
  state.index = 0
  const page = WorkSchedulePage({ session, onLogout: vi.fn() })
  type Props = { children?: ReactNode; 'aria-label'?: string; onClick?: () => void; onChange?: (event: { target: { value: string } }) => void }
  const controls = new Map<string, Props>()
  function visit(nodes: ReactNode) {
    Children.forEach(nodes, (node) => {
      if (!isValidElement<Props>(node)) return
      const label = node.props['aria-label'] ?? node.props.children
      if (typeof label === 'string') controls.set(label, node.props)
      visit(node.props.children)
    })
  }
  visit(page.props.children)
  return { controls, html: renderToStaticMarkup(page.props.children) }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', { setItem: vi.fn() })
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-20T10:00:00+07:00'))
  state.values = [session.branchId, branches, true]
  state.index = 0
  WorkSchedulePage({ session, onLogout: vi.fn() }).props.onViewChange('calendar')
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('lịch tuần', () => {
  it('trở về tuần hiện tại khi đổi cơ sở', () => {
    calendar().controls.get('Tuần sau')!.onClick!()
    const next = calendar()
    expect(next.html).toContain('value="2026-12-21"')
    next.controls.get('Cơ sở đang xem')!.onChange!({ target: { value: 'b' } })
    const current = calendar().html
    expect(current).toContain('Lịch tuần · B')
    expect(current).toContain('value="2026-12-14"')
    expect(current).not.toContain('không phải tuần hiện tại')
  })

  it('hiện cảnh báo khi bấm Tuần sau và ẩn khi bấm Tuần này', () => {
    calendar().controls.get('Tuần sau')!.onClick!()
    const next = calendar()
    expect(next.html).toContain('role="status">Đang xem tuần 21/12 – 27/12, không phải tuần hiện tại.')
    next.controls.get('Tuần này')!.onClick!()
    expect(calendar().html).not.toContain('không phải tuần hiện tại')
  })

  it('cảnh báo theo tuần phân ca trong dialog và vẫn cho lưu', () => {
    const html = renderToStaticMarkup(<AssignDialog days={weekDays('2026-12-21')} initial={{ date: '2026-12-23', shiftId: 's' }}
      employees={[]} shifts={[]} existing={[]} onSubmit={vi.fn()} onClose={vi.fn()} />)
    expect(html).toContain('role="status">Đang phân ca cho tuần 21/12 – 27/12, không phải tuần hiện tại.')
    expect(html).toContain('type="submit">Lưu phân lịch')
  })
})
