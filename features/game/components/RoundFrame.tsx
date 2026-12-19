'use client'

import type { ReactNode } from 'react'
import { useNow } from '../useNow'
import type { RoomState } from '../types'
import Board from './Board'

type Props = {
  S: RoomState
  me: string
  /** يُعرض الترتيب في مرحلة كشف الجواب */
  showBoard?: boolean
  children: ReactNode
}

/** الإطار المشترك لأي جولة: رقم الجولة، شريط الوقت، وتنبيه الداخل متأخراً */
export default function RoundFrame({ S, me, showBoard = false, children }: Props) {
  const now = useNow()
  const left = Math.max(0, S._r + (S.left ?? 0) - now)

  return (
    <main className="wrap">
      <p className="note">الجولة {S.i + 1} من {S.total}</p>
      {S.dur > 0 && <div className="bar"><i style={{ width: (left / S.dur) * 100 + '%' }} /></div>}
      {!(me in S.names) && <p className="note">دخلت متأخراً، رح تلعب من اللعبة الجاية.</p>}
      {children}
      {showBoard && <Board S={S} me={me} />}
    </main>
  )
}
