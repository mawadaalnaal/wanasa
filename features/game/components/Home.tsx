'use client'

import { useState, type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/shared/ui/Button'
import { GAMES, makeCode } from '../games'
import { removeItem, setItem } from '../storage'
import type { GameId } from '../types'
import GameDetail from './GameDetail'
import Spiral from '@/app/_components/Spiral'

/** الصفحة الرئيسية: الاسم، بطاقات الألعاب، والدخول بكود */
export default function Home() {
  const router = useRouter()
  const [game, setGame] = useState<GameId>(GAMES[0].id)
  const [lvl, setLvl] = useState(2)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [joinCode, setJoinCode] = useState('')

  const ok = name.trim().length > 0
  const sel = GAMES.find(g => g.id === game) ?? GAMES[0]

  // تدفّق واحد: نحفظ الاسم، والقائد يخزّن علم القيادة والمستوى، والداخل بكود يمسح علم القيادة
  const enter = (code: string, host: boolean) => {
    setItem('name', name.trim())
    if (host) {
      setItem('host:' + code, game)
      setItem('lvl:' + code, String(lvl))
    } else {
      removeItem('host:' + code)
    }
    router.push('/room/' + code)
  }

  return (
    <main className="wrap">
      <h1 className="title">
        <span>وناسة</span>
        <span className="flair" aria-hidden="true">
          <Spiral className="spiral" />
          <Spiral className="spiral yellow" />
        </span>
      </h1>
      <p className="tagline"><i aria-hidden="true" />غرفة اللعب<i aria-hidden="true" /></p>
      <p className="sub">اختار لعبة، اقرأ شرحها، وبعدين افتح غرفة وابعت الرابط لأصحابك.</p>

      <h2>اسمك بالغرفة</h2>
      <input
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="اسم مستعار"
        maxLength={14}
      />

      <h2>اختار اللعبة</h2>
      <div className="games" role="radiogroup" aria-label="اللعبة">
        {GAMES.map(g => (
          <button
            key={g.id}
            role="radio"
            aria-checked={game === g.id}
            className="game"
            style={{ '--c': g.color } as CSSProperties}
            onClick={() => { setGame(g.id); setOpen(true) }}
          >
            <b>{g.name}</b><span className="tag">{g.min} لاعبين أو أكثر</span>
            <small>{g.desc}</small>
            <span className="more">الشرح والمستويات ←</span>
          </button>
        ))}
      </div>

      <div className="join">
        <input
          value={joinCode}
          onChange={e => setJoinCode(e.target.value)}
          placeholder="كود الغرفة"
          maxLength={4}
          aria-label="كود الغرفة"
        />
        <Button
          variant="ghost"
          disabled={!ok || joinCode.length < 4}
          onClick={() => enter(joinCode.toUpperCase(), false)}
        >
          دخول
        </Button>
      </div>
      <p className="note">عندك كود غرفة؟ اكتبه بالأعلى وادخل مباشرة.</p>

      <div className="row" style={{ marginTop: 28 }}>
        <Button variant="ghost" onClick={() => router.push('/how')}>كيف ألعب؟ وشرح المستويات</Button>
      </div>

      {open && (
        <GameDetail
          game={sel}
          lvl={lvl}
          onPickLvl={setLvl}
          name={name}
          onName={setName}
          canCreate={ok}
          onCreate={() => enter(makeCode(), true)}
          onClose={() => setOpen(false)}
        />
      )}
    </main>
  )
}
