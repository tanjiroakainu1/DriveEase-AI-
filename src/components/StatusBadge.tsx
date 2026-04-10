import { bookingStatusClass } from '../lib/ui'

type Props = { status: string }

export function StatusBadge({ status }: Props) {
  return <span className={bookingStatusClass(status)}>{status}</span>
}
