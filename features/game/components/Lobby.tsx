'use client'

import { useState } from 'react'
import Button from '@/shared/ui/Button'
import { MAX_BOTS } from '../bots'
import type { ChannelStatus } from '../channel'
import { levelById, type GameDef } from '../games'
import type { RosterEntry } from '../types'
import { GameInfo, LevelPicker } from './GameInfo'

const COLORS = ['#FFD23F', '#FF5C8A', '#3DDBB1', '#7CC4FF', '#FF9F5C', '#C79BFF']

type Props = {
  code: string
  status: ChannelStatus
  game?: GameDef
  roster: RosterEntry[]
  isHost: boolean
  /** كم لاعب ناقص للحد الأدنى */
  need: number
  bots: number
  /** المستوى المختار */
  lvl: number
  onAddBot: () => void
  onRemoveBot: () => void
  onPickLvl: (n: number) => void
  onStart: () => void
}

/** ردهة الغرفة: الكود، اللاعبون الحاضرون، شرح اللعبة، والمستوى ثم البدء عند القائد */
export default function Lobby({
  code, status, game, roster, isHost, need, bots, lvl, onAddBot, onRemoveBot, onPickLvl, onStart,
}: Props) {
  const L = levelById(lvl)

  return (
    <main className="wrap">
      <h2>كود الغرفة</h2>
      <div className="code" aria-label={'كود الغرفة ' + code}>
        {[...code].map((c, i) => <span key={i}>{c}</span>)}
      </div>
      <div className="row"><CopyLink /></div>

      {status === 'local' && (
        <p className="note">وضع محلي (بدون مفاتيح Supabase): يشتغل فقط بين تبويبات نفس المتصفح. للعب عبر الأجهزة أضف مفاتيح Supabase في .env.local.</p>
      )}
      {status === 'local-blocked' && (
        <p className="note" style={{ color: 'var(--pink)' }}>المتصفح مانع التخزين المحلي (غالباً لأن الغرفة داخل معاينة مدمجة). افتح الرابط في متصفح حقيقي، أو أضف مفاتيح Supabase في .env.local.</p>
      )}

      {game && (
        <p className="sub" style={{ marginTop: 24 }}>
          اللعبة: <b style={{ color: game.color }}>{game.name}</b>. {game.desc}
        </p>
      )}

      {game && (
        <>
          <h2>شرح اللعبة</h2>
          <GameInfo game={game} />
        </>
      )}

      <h2>المستوى</h2>
      {isHost ? (
        <LevelPicker value={lvl} onChange={onPickLvl} />
      ) : (
        <p className="note">
          المستوى يختاره القائد عند البدء. المستوى الحالي: <b>{L.name}</b> — {L.desc}
        </p>
      )}

      <h2>اللاعبين ({roster.length})</h2>
      <div className="players">
        {roster.map((p, i) => (
          <div className="p" key={p.id}>
            <i style={{ background: COLORS[i % COLORS.length] }}>{p.name[0]}</i>
            {p.name}{p.game ? ' (القائد)' : p.bot ? ' (تجريبي)' : ''}
          </div>
        ))}
      </div>

      {isHost && (
        <div className="row">
          <Button variant="ghost" disabled={bots >= MAX_BOTS} onClick={onAddBot}>أضف لاعب تجريبي</Button>
          {bots > 0 && <Button variant="ghost" onClick={onRemoveBot}>احذف لاعب تجريبي</Button>}
        </div>
      )}

      {isHost ? (
        <>
          <Button disabled={!game || need > 0} onClick={onStart}>ابدأ اللعبة</Button>
          {need > 0 && (
            <p className="note">لازم {need} لاعب إضافي. ابعت الرابط لأصحابك، أو أضف لاعبين تجريبيين لتجرّب لحالك.</p>
          )}
        </>
      ) : (
        <p className="note">بانتظار القائد ليبدأ اللعبة.</p>
      )}
    </main>
  )
}

/** زر نسخ رابط الدعوة — يحتفظ بحالته داخلية */
function CopyLink() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return <Button variant="ghost" onClick={copy}>{copied ? 'تم النسخ' : 'نسخ رابط الدعوة'}</Button>
}
