import { shortDate, todayVn, weekStart } from '../lib/schedule.ts'

export default function WeekNotice({ days, assigning = false }: { days: string[]; assigning?: boolean }) {
  if (days[0] === weekStart(todayVn())) return null

  return (
    <p className="hrm-message hrm-message-warning" role="status">
      {assigning ? 'Đang phân ca cho tuần' : 'Đang xem tuần'} {shortDate(days[0])} – {shortDate(days[6])}, không phải tuần hiện tại.
    </p>
  )
}
