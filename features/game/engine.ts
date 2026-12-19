import { levelById } from './games'
import { ISLAMIC, LIAR, PROMPTS, RACE, VERSES } from './questions'
import type { GameId, GameState, ListItem, LiarQuestion, Player, Question, RaceQuestion } from './types'

const shuffle = <T,>(a: T[]): T[] => [...a].sort(() => Math.random() - 0.5)

/** مدة كل مرحلة بالثواني (تُضرب بمضاعف سرعة المستوى) */
const T: Record<GameState['phase'], number> = { play: 15, write: 45, vote: 20, guess: 15, buzz: 10, answer: 8, reveal: 6, end: 0 }

/** المرحلة الأولى حسب اللعبة: استباق الخيرات يبدأ بالضغط، والسباق/أكمل الآية سؤال مباشر، والباقي كتابة */
const firstPhase = (g: GameId): GameState['phase'] =>
  g === 'trap' ? 'buzz' : g === 'race' || g === 'verse' ? 'play' : 'write'

function go(S: GameState, phase: GameState['phase']): GameState {
  S.phase = phase
  S.ans = {}
  // مضاعف السرعة حسب المستوى: أكبر = وقت أطول وأسهل
  S.dur = Math.round(T[phase] * 1000 * S.speed)
  S.endsAt = phase === 'end' ? 0 : Date.now() + S.dur
  return S
}

function round(S: GameState): GameState {
  S.q = S.bank[S.i]
  S.sub = 0
  S.list = []
  S.gain = {}
  S.hit = null
  return go(S, firstPhase(S.game))
}

const next = (S: GameState): GameState => (++S.i >= S.total ? go(S, 'end') : round(S))

const addGain = (S: GameState) => {
  for (const [id, g] of Object.entries(S.gain)) S.scores[id] = (S.scores[id] || 0) + g
}

const plus = (S: GameState, id: string, n: number) => {
  // مضاعف النقاط حسب المستوى
  S.gain[id] = (S.gain[id] || 0) + Math.round(n * S.mult)
}

/** اللاعب المستثنى من التخمين: صاحب الجواب المعروض حالياً في مرحلة guess */
export const skipId = (S: GameState): string | null => (S.phase === 'guess' ? S.list[S.sub]?.id ?? null : null)

export function create(game: GameId, players: Player[], lvl = 2): GameState {
  const L = levelById(lvl)
  const pool: Question[] =
    game === 'race' ? [...RACE, ...ISLAMIC]
    : game === 'trap' ? ISLAMIC
    : game === 'verse' ? VERSES
    : game === 'liar' ? LIAR
    : PROMPTS
  const bank = shuffle(pool).slice(0, Math.min(L.rounds, pool.length))
  const state: GameState = {
    game, bank, i: 0, total: bank.length,
    names: Object.fromEntries(players.map(p => [p.id, p.name])),
    scores: Object.fromEntries(players.map(p => [p.id, 0])),
    // الحقول التالية تُضبط مباشرة داخل round()
    phase: 'reveal', ans: {}, dur: 0, endsAt: 0, q: bank[0], sub: 0, list: [], gain: {}, hit: null,
    // ضبط المستوى: عدد الجولات + مضاعفا الوقت والنقاط
    lvl: L.id, speed: L.speed, mult: L.mult,
  }
  return round(state)
}

/** عدد اللاعبين الذين لم يجيبوا بعد، من قائمة الغرفة الثابتة (لا من الحضور الحيّ) */
export function pending(S: GameState): number {
  if (S.phase === 'reveal' || S.phase === 'end' || S.phase === 'buzz') return Infinity
  // استباق الخيرات: صاحب الدور فقط هو اللي عليه يجيب
  if (S.phase === 'answer') return S.hit ? 1 : 0
  const skip = skipId(S)
  return Object.keys(S.names).filter(id => id !== skip).length
}

export function advance(S: GameState): GameState {
  const { game, phase } = S
  S.gain = {}

  if (phase === 'play') {
    const q = S.q as RaceQuestion
    for (const [id, a] of Object.entries(S.ans))
      if (a.v === q.c) plus(S, id, 500 + Math.round((500 * Math.max(0, S.endsAt - a.t)) / S.dur))
    addGain(S)
    return go(S, 'reveal')
  }

  if (phase === 'write') {
    const texts: ListItem[] = Object.entries(S.ans)
      .map(([id, a]) => ({ id: id as string | null, text: String(a.v).trim() }))
      .filter(x => x.text)
    if (game === 'liar') {
      const answer = (S.q as LiarQuestion).a
      S.list = shuffle([...texts.filter(x => x.text !== answer), { id: null, text: answer }])
      return go(S, 'vote')
    }
    S.list = shuffle(texts)
    S.sub = 0
    return S.list.length ? go(S, 'guess') : next(S)
  }

  if (phase === 'vote') {
    for (const [id, a] of Object.entries(S.ans)) {
      const pick = S.list[Number(a.v)]
      if (!pick) continue
      if (pick.id === null) plus(S, id, 500)
      else plus(S, pick.id, 300)
    }
    addGain(S)
    return go(S, 'reveal')
  }

  if (phase === 'guess') {
    const cur = S.list[S.sub]
    for (const [id, a] of Object.entries(S.ans)) {
      if (a.v === cur.id) plus(S, id, 300)
      else if (cur.id) plus(S, cur.id, 100)
    }
    addGain(S)
    return go(S, 'reveal')
  }

  if (phase === 'buzz') {
    // استباق الخيرات: أول ضغطة تأخذ الدور للجواب، وإذا ما حد ضغط نروح للكشف بدون نقاط
    return go(S, S.hit ? 'answer' : 'reveal')
  }

  if (phase === 'answer') {
    const q = S.q as RaceQuestion
    const hit = S.hit ?? null
    const a = hit ? S.ans[hit] : undefined
    if (hit && a) {
      if (a.v === q.c) plus(S, hit, 500)
      else plus(S, hit, -250) // خسارة نقاط عند الجواب الخاطئ
    }
    addGain(S)
    return go(S, 'reveal')
  }

  // مرحلة reveal: ننتقل للجواب التالي في "مين كتبها"، أو للجولة القادمة
  if (game === 'whowrote' && S.sub + 1 < S.list.length) {
    S.sub++
    return go(S, 'guess')
  }
  return next(S)
}
