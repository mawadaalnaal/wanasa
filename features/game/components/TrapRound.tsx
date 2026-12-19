'use client'

import Button from '@/shared/ui/Button'
import type { RaceQuestion, RoomState } from '../types'
import { nameOf, Wait } from './parts'

type Props = { S: RoomState; me: string; send: (v: string | number) => void }

/**
 * استباقُ الخيرات: سؤال إسلامي بخيارات موثّقة.
 * أسرع واحد يضغط الزر بياخد دور الجواب، جاوب صح ياخد النقاط وإلا يخسر نقاط.
 */
export default function TrapRound({ S, me, send }: Props) {
  const q = S.q as RaceQuestion
  const revealed = S.phase === 'reveal'
  const buzzing = S.phase === 'buzz'
  const answering = S.phase === 'answer'
  const iAmHit = S.hit === me
  const mine = S.ans[me]
  const gain = S.hit ? S.gain?.[S.hit] ?? 0 : 0

  return (
    <>
      <h2>{q.q}</h2>
      <div className="games">
        {q.o.map((option, k) => {
          const canPick = answering && iAmHit && !mine
          const cls = 'opt' + (revealed ? (k === q.c ? ' right' : '') : mine?.v === k ? ' on' : '')
          return (
            <button key={k} className={cls} disabled={!canPick} onClick={() => send(k)}>
              {option}
              {revealed && k === q.c && <small>الجواب الصحيح</small>}
            </button>
          )
        })}
      </div>

      {buzzing && (
        <>
          <p className="sub">أسرع واحد يضغط الزر بياخد دور الجواب. إذا غلط بيخسر نقاط.</p>
          <Button style={{ width: '100%' }} onClick={() => send(1)}>اضغط أولاً!</Button>
        </>
      )}

      {answering && (
        iAmHit
          ? <p className="note">الدور إلك! اختار الجواب الصحيح قبل ما يخلص الوقت.</p>
          : <Wait t={'الدور لـ ' + nameOf(S, S.hit ?? null) + '...'} />
      )}

      {revealed && (
        <p className="sub">
          {S.hit
            ? `${nameOf(S, S.hit)} ${gain > 0 ? `جاوب صح وحصل على ${gain} نقطة.` : 'جاوب غلط وخسر نقاط.'}`
            : 'ما حد ضغط الزر، ضاعت الفرصة بدون نقاط.'}
        </p>
      )}
      {revealed && q.src && <p className="note">المصدر: {q.src}</p>}
    </>
  )
}
