'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useParams } from 'next/navigation'
import Lobby from '@/features/game/components/Lobby'
import NamePrompt from '@/features/game/components/NamePrompt'
import { GAMES } from '@/features/game/games'
import { getItem, setItem } from '@/features/game/storage'
import { useIdentity } from '@/features/game/useIdentity'
import { useRoom } from '@/features/game/useRoom'

// تحميل شاشة اللعب بشكل منفصل (code-splitting) لأنها الأثقل
const LazyGame = dynamic(() => import('@/features/game/components/Game'), {
  loading: () => <main className="wrap"><p className="note">جاري تحميل اللعبة...</p></main>,
})

export default function RoomPage() {
  const params = useParams<{ code: string }>()
  const code = String(params.code ?? '').toUpperCase()

  const { identity, saveName } = useIdentity(code)
  const room = useRoom(code, identity)

  // المستوى المختار: القائد يختاره في الرئيسية أو الردهة، ونحفظه بالجلسة
  const [lvl, setLvl] = useState(2)

  useEffect(() => {
    const saved = Number(getItem('lvl:' + code))
    if (saved >= 1) setLvl(saved)
  }, [code])

  const pickLvl = useCallback((n: number) => {
    setLvl(n)
    setItem('lvl:' + code, String(n))
  }, [code])

  // حالة تحميل: لسا ما قرأنا هوية اللاعب من المتصفح
  if (!identity) return <main className="wrap"><p className="note">جاري التحضير...</p></main>
  if (!identity.name) return <NamePrompt code={code} onDone={saveName} />

  if (room.state) {
    return <LazyGame S={room.state} me={room.me} isHost={room.isHost} send={room.send} onEnd={room.end} />
  }

  const game = GAMES.find(g => g.id === room.gameId)
  const need = game ? Math.max(0, game.min - room.roster.length) : 0

  return (
    <Lobby
      code={code}
      status={room.status}
      game={game}
      roster={room.roster}
      isHost={room.isHost}
      need={need}
      bots={room.bots}
      lvl={lvl}
      onAddBot={room.addBot}
      onRemoveBot={room.removeBot}
      onPickLvl={pickLvl}
      onStart={() => game && room.start(game.id, lvl)}
    />
  )
}
