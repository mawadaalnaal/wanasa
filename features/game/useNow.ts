'use client'

import { useEffect, useState } from 'react'

/** يعيد الوقت الحالي بشكل دوري حتى تُعاد رسم العدّادات */
export function useNow(ms = 200): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])

  return now
}
