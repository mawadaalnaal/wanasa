'use client'

import { useEffect, useState } from 'react'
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
      <p className={'role ' + (isHost ? 'host' : 'guest')}>
        {isHost ? 'أنت القائد — انت اللي تبدأ اللعبة' : 'أنت ضيف — بينضمّيت لنفس غرفة القائد'}
      </p>

      <h2>كود الغرفة</h2>
      <div className="code" aria-label={'كود الغرفة ' + code}>
        {[...code].map((c, i) => <span key={i}>{c}</span>)}
      </div>

      <ShareLink code={code} />

      {status === 'connecting' && (
        <p className="note">جاري الاتصال بغرفة اللعب...</p>
      )}
      {status === 'error' && (
        <p className="note" style={{ color: 'var(--pink)' }}>انقطع الاتصال بالغرفة — بيعيد المحاولة تلقائياً. تأكّد من الإنترنت.</p>
      )}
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
          <Button disabled={!game} onClick={onStart}>ابدأ اللعبة</Button>
          {need > 0 && (
            <p className="note">
              اللعبة أحلى مع {need} لاعب إضافي على الأقل — ابعت الرابط لأصحابك أو أضف لاعبين تجريبيين.
              بس بقدّرك تبدأ هلق لحالك إذا بدك.
            </p>
          )}
        </>
      ) : (
        <p className="note">بانتظار القائد ليبدأ اللعبة.</p>
      )}
    </main>
  )
}

/** رابط الدعوة: نصّ واضح + نسخ + مشاركة — يضمنون إنو القائد يبعت رابط الغرفة نفسه */
function ShareLink({ code }: { code: string }) {
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => { setUrl(window.location.href) }, [])

  const copy = async () => {
    const link = url || window.location.href
    try { await navigator.clipboard.writeText(link) } catch { /* تجاهل */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const share = async () => {
    const link = url || window.location.href
    if (navigator.share) {
      try { await navigator.share({ title: 'وناسة', text: 'انضم لغرفة ' + code, url: link }) } catch { /* أُلغيت المشاركة */ }
      return
    }
    copy()
  }

  return (
    <div className="invite">
      <p className="note">ابعت هالرابط لأصحابك — لما يفتحوه بيدخلوا نفس الغرفة مباشرة:</p>
      <input
        className="link"
        readOnly
        value={url}
        onFocus={e => e.currentTarget.select()}
        aria-label="رابط الدعوة"
      />
      <div className="row">
        <Button onClick={copy}>{copied ? 'تم النسخ' : 'نسخ الرابط'}</Button>
        <Button variant="ghost" onClick={share}>مشاركة</Button>
      </div>
    </div>
  )
}
