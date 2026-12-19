'use client'

import type { RaceQuestion, RoomState } from '../types'
import { Wait } from './parts'

type Props = { S: RoomState; me: string; send: (v: string | number) => void }

export default function RaceRound({ S, me, send }: Props) {
  const q = S.q as RaceQuestion
  const mine = S.ans[me]
  const revealed = S.phase === 'reveal'

  return (
    <>
      <h2>{q.q}</h2>
      <div className="games">
        {q.o.map((option, k) => (
          <button
            key={k}
            className={'opt' + (revealed ? (k === q.c ? ' right' : '') : mine?.v === k ? ' on' : '')}
            disabled={revealed || !!mine}
            onClick={() => send(k)}
          >
            {option}
          </button>
        ))}
      </div>
      {revealed && q.src && <p className="note">المصدر: {q.src}</p>}
      {!revealed && mine && <Wait />}
    </>
  )
}
