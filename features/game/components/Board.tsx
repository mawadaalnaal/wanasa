import type { RoomState } from '../types'

/** لوحة الترتيب الحالية مع النقاط المكتسبة في المرحلة */
export default function Board({ S, me }: { S: RoomState; me: string }) {
  const rows = Object.entries(S.scores).sort((a, b) => b[1] - a[1])

  return (
    <ol className="board">
      {rows.map(([id, score]) => (
        <li key={id} className={id === me ? 'me' : ''}>
          <b>{S.names[id] ?? '؟'}</b>
          <span>{score}{S.gain?.[id] ? <em> +{S.gain[id]}</em> : null}</span>
        </li>
      ))}
    </ol>
  )
}
