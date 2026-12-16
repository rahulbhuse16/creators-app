export type Slot = { start: number; end: number }
export type Block = { start: string; end: string; note: string }
export type Settings = {
  hours: Slot[][]
  blocks: Block[]
  zone: string
  rules: number[]
  rates: number[]
}
export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const defaults: Settings = {
  hours: [
    [
      [10, 13],
      [15, 18],
    ],
    [
      [10, 13],
      [14, 18],
    ],
    [[10, 18]],
    [
      [11, 13],
      [14, 18],
    ],
    [[10, 16]],
    [[11, 14]],
    [],
  ].map((day) => day.map(([start, end]) => ({ start, end }))),
  blocks: [{ start: '2026-10-15', end: '2026-10-18', note: 'Travelling' }],
  zone: 'Asia/Kolkata (IST)',
  rules: [15, 24, 30],
  rates: [1500, 800],
}
export const time = (hour: number) =>
  (Math.floor(hour) % 12 || 12) +
  (hour % 1 ? ':30' : ':00') +
  (hour >= 12 && hour < 24 ? ' PM' : ' AM')
export const hoursText = (s: Slot) => time(s.start) + ' – ' + time(s.end)
export const dateKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export const dateLabel = (key: string) =>
  new Date(key + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
export type Booking = {
  name: string
  handle: string
  date: string
  start: string
  video: boolean
  message: string
  status: 'request' | 'upcoming' | 'declined' | 'canceled' | 'completed'
  accepted?: boolean
  reply?: string
  sendLink?: boolean
}
export const initialCalls: Booking[] = [
  {
    name: 'Priya Sharma',
    handle: 'priya.wellness',
    date: '2026-10-08',
    start: '4:00 PM',
    video: true,
    message:
      'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
    status: 'request',
  },
  {
    name: 'Rohan Mehta',
    handle: 'rohan.films',
    date: '2026-10-09',
    start: '11:00 AM',
    video: false,
    message: 'Quick fitness Q&A, following up on your last reel.',
    status: 'request',
  },
  {
    name: 'Kabir Singh',
    handle: 'kabir',
    date: '2026-10-05',
    start: '4:00 PM',
    video: true,
    message: 'Looking forward to our session.',
    status: 'upcoming',
  },
  {
    name: 'Ananya Rao',
    handle: 'ananya',
    date: '2026-10-07',
    start: '6:00 PM',
    video: false,
    message: '',
    status: 'upcoming',
  },
  {
    name: 'Meera Iyer',
    handle: 'meera',
    date: '2026-10-10',
    start: '10:00 AM',
    video: true,
    message: '',
    status: 'upcoming',
  },
]
export const price = (call: Booking) => (call.video ? '₹1,500' : '₹800')
export const medium = (call: Booking) => (call.video ? 'Video · 30 min' : 'Voice · 15 min')
export function timeRange(call: Booking) {
  return call.start.split(' ')[0] + ' – ' + call.start.replace(':00', call.video ? ':30' : ':15')
}
