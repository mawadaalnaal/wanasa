import Link from 'next/link'
import { GAMES, LEVELS } from '@/features/game/games'

export const metadata = { title: 'كيف ألعب؟ — وناسة' }

/** شاشة الشرح: الفكرة العامة، المستويات، وشرح تفصيلي لكل لعبة */
export default function HowPage() {
  return (
    <main className="wrap">
      <h1>كيف ألعب؟</h1>
      <p className="sub">افهم الفكرة بسرعة، اختاروا لعبة ومستوى، وبعدين انطلقوا.</p>

      <h2>الفكرة باختصار</h2>
      <div className="info">
        <ol className="steps">
          <li>واحد منكم بعمل غرفة، وبيصير «القائد» — متصفحه هو اللي يدير اللعبة والمؤقت والنقاط ويبثّها للباقي.</li>
          <li>ابعتوا كود الغرفة (4 حروف) أو رابط الدعوة لباقي الأصحاب، وكل واحد يكتب اسمه ويدخل.</li>
          <li>القائد يختار اللعبة والمستوى من الردهة، وبعدين يضغط «ابدأ اللعبة».</li>
          <li>كل جولة تُلعب، وبعدها تُحتسب النقاط، وفي النهاية تظهر لوحة الترتيب واسم الفائز.</li>
        </ol>
        <p className="note">للتجربة لحالك: القائد يقدر يضيف لاعبين تجريبيين (بوتات) من الردهة.</p>
      </div>

      <h2>المستويات</h2>
      <div className="info">
        <p style={{ marginBottom: 12 }}>المستوى يغيّر الإيقاع: وقت كل مرحلة، وعدد الجولات، ومضاعف النقاط.</p>
        <ul className="score">
          {LEVELS.map(l => (
            <li key={l.id}>
              <b style={{ color: 'var(--mint)' }}>{l.name}</b> ({l.tag}): {l.desc}
              {' — '}الجولات: {l.rounds} • مضاعف الوقت: ×{l.speed} • مضاعف النقاط: ×{l.mult}
            </li>
          ))}
        </ul>
        <p className="note">مضاعف الوقت أكبر = وقت أطول وأسهل. مضاعف النقاط أعلى = نتيجتك تكبر أسرع.</p>
      </div>

      <h2>الألعاب</h2>
      {GAMES.map(g => (
        <div className="info" key={g.id}>
          <h3 style={{ color: g.color, fontFamily: 'var(--display)', fontWeight: 400, fontSize: '1.35rem' }}>{g.name}</h3>
          <p className="note" style={{ marginTop: 4 }}>{g.desc} — أقل عدد لاعبين: {g.min}.</p>
          <h3>خطوات اللعب</h3>
          <ol className="steps">
            {g.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          <h3>النقاط</h3>
          <ul className="score">
            {g.score.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      ))}

      <div className="row" style={{ marginTop: 32 }}>
        <Link className="btn" href="/">رجوع للصفحة الرئيسية</Link>
      </div>
    </main>
  )
}
