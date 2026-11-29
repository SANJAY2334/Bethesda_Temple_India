import { useEffect, useMemo, useState } from 'react'

function getParts(target, currentTimestamp) {
  if (!target) return { days: 0, hours: 0, mins: 0 }
  const targetTime = new Date(target).getTime()
  if (isNaN(targetTime)) return { days: 0, hours: 0, mins: 0 }
  const diff = Math.max(targetTime - currentTimestamp, 0)
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    mins: Math.floor((diff / 60000) % 60),
  }
}

export function EventCountdown({ date }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const parts = useMemo(() => getParts(date, now), [date, now])
  const items = useMemo(() => Object.entries(parts), [parts])

  return (
    <div className="mt-5 grid grid-cols-3 gap-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-[#fff9d2]/70 p-3 text-center">
          <div className="text-xl font-bold text-[#18324a]">{value}</div>
          <div className="text-xs uppercase tracking-[0.18em] text-[#6d7d8a]">{label}</div>
        </div>
      ))}
    </div>
  )
}
