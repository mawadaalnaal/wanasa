'use client'

import { LEVELS, type GameDef } from '../games'

/** شرح تفصيلي للعبة: خطوات اللعب وقوانين النقاط */
export function GameInfo({ game }: { game: GameDef }) {
  return (
    <div className="info">
      <h3>خطوات اللعب</h3>
      <ol className="steps">
        {game.steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <h3>النقاط</h3>
      <ul className="score">
        {game.score.map((s, i) => <li key={i}>{s}</li>)}
      </ul>
    </div>
  )
}

/** اختيار المستوى — مشترك بين كل الألعاب */
export function LevelPicker({ value, onChange, locked }: {
  value: number
  onChange: (n: number) => void
  /** تعطيل التبديل (لعرض مستوى مختار فقط) */
  locked?: boolean
}) {
  return (
    <div className="lvls" role="radiogroup" aria-label="المستوى">
      {LEVELS.map(l => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={value === l.id}
          className="lvl"
          disabled={locked}
          onClick={() => onChange(l.id)}
        >
          <b>{l.name}</b>
          <span className="tag">{l.tag}</span>
          <small>{l.desc}</small>
        </button>
      ))}
    </div>
  )
}
