'use client'

import type { LiarQuestion, RoomState } from '../types'
import { nameOf, Sending, Wait } from './parts'

type Props = { S: RoomState; me: string; send: (v: string | number) => void }

export default function LiarRound({ S, me, send }: Props) {
  const q = S.q as LiarQuestion
  const mine = S.ans[me]

  if (S.phase === 'write') {
    return (
      <>
        <h2>{q.q}</h2>
        <p className="sub">اكتب جواباً مزيفاً يبدو حقيقي. اللي يصدّقوه ياخدوا منك نقاط.</p>
        <Sending key={'w' + S.i} placeholder="جوابك المزيف" done={!!mine} onSubmit={send} />
      </>
    )
  }

  const revealed = S.phase === 'reveal'

  return (
    <>
      <h2>{q.q}</h2>
      <div className="games">
        {S.list.map((item, k) => (
          <button
            key={k}
            className={'opt' + (revealed ? (item.id === null ? ' right' : '') : mine?.v === k ? ' on' : '')}
            disabled={revealed || !!mine || item.id === me}
            onClick={() => send(k)}
          >
            {item.text}{item.id === me ? ' (جوابك)' : ''}
            {revealed && <small>{item.id === null ? 'الجواب الحقيقي' : 'كتبها ' + nameOf(S, item.id)}</small>}
          </button>
        ))}
      </div>
      {!revealed && (mine ? <Wait /> : <p className="note">اختار الجواب الحقيقي.</p>)}
    </>
  )
}
