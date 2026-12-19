import type { Answer, GameState, RaceQuestion } from './types'

export const MAX_BOTS = 5

const NAMES = ['سامر', 'ليلى', 'جميل', 'هالة', 'زيد']
const LINES = ['ما بعرف بصراحة', 'شي غريب', 'القهوة', 'على البحر', 'ولا شي', 'بالصدفة']

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

/** هل هذا اللاعب بوت تجريبي؟ (معرّفاته تبدأ بـ bot) */
export const isBot = (id: string): boolean => id.startsWith('bot')

export const botName = (k: number): string => NAMES[k] ?? 'لاعب ' + (k + 1)

/** جواب البوت حسب المرحلة الحالية، أو null إذا ما إله دور بهاي المرحلة */
export function botAnswer(S: GameState, id: string): Answer | null {
  const t = Date.now()
  if (S.phase === 'play') {
    const q = S.q as RaceQuestion
    return { v: Math.random() < 0.55 ? q.c : Math.floor(Math.random() * q.o.length), t }
  }
  if (S.phase === 'answer') {
    const q = S.q as RaceQuestion
    return { v: Math.random() < 0.6 ? q.c : Math.floor(Math.random() * q.o.length), t }
  }
  if (S.phase === 'write') return { v: pick(LINES), t }
  if (S.phase === 'vote') {
    const options = S.list.map((_, k) => k).filter(k => S.list[k].id !== id)
    return options.length ? { v: pick(options), t } : null
  }
  if (S.phase === 'guess') {
    const others = Object.keys(S.names).filter(x => x !== id)
    return others.length ? { v: pick(others), t } : null
  }
  return null
}
