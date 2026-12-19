'use client'

import Button from '@/shared/ui/Button'
import { levelById } from '../games'
import type { RoomState } from '../types'
import Board from './Board'
import LiarRound from './LiarRound'
import RaceRound from './RaceRound'
import RoundFrame from './RoundFrame'
import TrapRound from './TrapRound'
import WhowroteRound from './WhowroteRound'

type Props = {
  S: RoomState
  me: string
  isHost: boolean
  send: (v: string | number) => void
  onEnd: () => void
}

/** موجّه الشاشات: شاشة الفائز، أو الجولة المناسبة حسب اللعبة */
export default function Game({ S, me, isHost, send, onEnd }: Props) {
  if (S.phase === 'end') {
    const winner = Object.entries(S.scores).sort((a, b) => b[1] - a[1])[0]
    return (
      <main className="wrap">
        <h1>{winner ? 'الفائز: ' + (S.names[winner[0]] ?? '؟') : 'خلصت اللعبة'}</h1>
        <p className="sub">المستوى: {levelById(S.lvl).name} • النتيجة النهائية</p>
        <Board S={S} me={me} />
        {isHost
          ? <Button onClick={onEnd}>العب مرة ثانية</Button>
          : <p className="note">القائد يقرر الجولة القادمة.</p>}
      </main>
    )
  }

  return (
    <RoundFrame S={S} me={me} showBoard={S.phase === 'reveal'}>
      {(S.game === 'race' || S.game === 'verse') && <RaceRound S={S} me={me} send={send} />}
      {S.game === 'trap' && <TrapRound S={S} me={me} send={send} />}
      {S.game === 'liar' && <LiarRound S={S} me={me} send={send} />}
      {S.game === 'whowrote' && <WhowroteRound S={S} me={me} send={send} />}
    </RoundFrame>
  )
}
