'use client'

import type { RoomState } from '../types'
import { nameOf, Sending, Wait } from './parts'

type Props = { S: RoomState; me: string; send: (v: string | number) => void }

export default function WhowroteRound({ S, me, send }: Props) {
  const prompt = S.q as string
  const mine = S.ans[me]

  if (S.phase === 'write') {
    return (
      <>
        <h2>{prompt}</h2>
        <p className="sub">الكل يجاوب بدون اسم، وبعدين نخمّن مين كتب إيش.</p>
        <Sending key={'w' + S.i} placeholder="جوابك" done={!!mine} onSubmit={send} />
      </>
    )
  }

  const cur = S.list[S.sub]
  const guessing = S.phase === 'guess'

  return (
    <>
      <p className="note">{prompt}</p>
      <h2>«{cur.text}»</h2>
      {guessing && (cur.id === me
        ? <Wait t="هذا جوابك. استنى تخمين أصحابك." />
        : mine
          ? <Wait t="تم التخمين." />
          : (
            <div className="games">
              {Object.keys(S.names).filter(id => id !== me).map(id => (
                <button key={id} className="opt" onClick={() => send(id)}>{nameOf(S, id)}</button>
              ))}
            </div>
          ))}
      {S.phase === 'reveal' && <p className="sub">كتبها <b>{nameOf(S, cur.id)}</b></p>}
    </>
  )
}
