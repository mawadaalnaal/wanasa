'use client'

import { useEffect } from 'react'
import Button from '@/shared/ui/Button'
import type { GameDef } from '../games'
import { GameInfo, LevelPicker } from './GameInfo'

type Props = {
  game: GameDef
  lvl: number
  onPickLvl: (n: number) => void
  /** اسم اللاعب — يُكتب هنا مباشرة ضمن نفس التدفّق */
  name: string
  onName: (v: string) => void
  /** هل الاسم مكتوب؟ (شرط إنشاء الغرفة) */
  canCreate: boolean
  onCreate: () => void
  onClose: () => void
}

/** نافذة تفاصيل اللعبة: الاسم + الشرح + المستوى، وبعدها زر إنشاء الغرفة */
export default function GameDetail({ game, lvl, onPickLvl, name, onName, canCreate, onCreate, onClose }: Props) {
  // إغلاق بمفتاح Escape + منع تمرير الصفحة تحت النافذة
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="overlay" role="presentation" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={game.name}
        onClick={e => e.stopPropagation()}
      >
        <div className="sheet-inner">
          <div className="sheet-head">
            <h2 style={{ color: game.color, marginBottom: 0 }}>{game.name}</h2>
            <button className="close" onClick={onClose} aria-label="إغلاق">×</button>
          </div>

          <label className="h3" htmlFor="player-name">اسمك بالغرفة</label>
          <input
            id="player-name"
            value={name}
            onChange={e => onName(e.target.value)}
            placeholder="اسم مستعار"
            maxLength={14}
            autoFocus
          />

          <p className="sub" style={{ margin: '8px 0 4px' }}>{game.desc}</p>
          <p className="note" style={{ marginTop: 0 }}>أقل عدد لاعبين: {game.min}.</p>

          <h3 className="h3">شرح اللعبة</h3>
          <GameInfo game={game} />

          <h3 className="h3">اختار المستوى</h3>
          <LevelPicker value={lvl} onChange={onPickLvl} />

          <Button disabled={!canCreate} onClick={onCreate}>إنشاء غرفة والبدء</Button>
          {!canCreate && <p className="note">اكتب اسمك بالأعلى أولاً.</p>}
        </div>
      </div>
    </div>
  )
}
