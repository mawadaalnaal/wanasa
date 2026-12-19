/** أنواع المجال المشتركة بين منطق اللعبة والواجهة. */

export type GameId = 'race' | 'liar' | 'whowrote' | 'trap' | 'verse'

export type Phase = 'play' | 'write' | 'vote' | 'guess' | 'buzz' | 'answer' | 'reveal' | 'end'

/** سؤال سباق الأسئلة: نص + خيارات + فهرس الجواب الصحيح + مصدر موثّق (اختياري) */
export type RaceQuestion = { q: string; o: string[]; c: number; src?: string }

/** سؤال الكذّاب: نص + الجواب الحقيقي */
export type LiarQuestion = { q: string; a: string }

/** السؤال حسب اللعبة: كائن للسباق/الكذّاب، ونص لمين كتبها */
export type Question = RaceQuestion | LiarQuestion | string

export type Player = { id: string; name: string }

export type Answer = { v: string | number; t: number }

/** عنصر جواب معروض للتصويت/التخمين (id = null يعني الجواب الحقيقي) */
export type ListItem = { id: string | null; text: string }

/**
 * الحالة الرسمية للعبة.
 * مصدر الحقيقة هو القائد: يعدّلها ثم يبثّها كما هي لكل اللاعبين.
 */
export type GameState = {
  game: GameId
  bank: Question[]
  i: number
  total: number
  names: Record<string, string>
  scores: Record<string, number>
  phase: Phase
  ans: Record<string, Answer>
  dur: number
  endsAt: number
  q: Question
  sub: number
  list: ListItem[]
  gain: Record<string, number>
  /** لعبة استباق الخيرات: معرّف أول لاعب ضغط الزر فأخذ دور الجواب */
  hit?: string | null
  /** رقم المستوى المختار */
  lvl: number
  /** مضاعف زمن المراحل حسب المستوى (أكبر = وقت أطول وأسهل) */
  speed: number
  /** مضاعف النقاط حسب المستوى */
  mult: number
  /** الوقت المتبقي بالمللي ثانية (يملأه القائد قبل البث) */
  left?: number
  /** لحظة استلام الحالة عند العميل (لحساب العدّاد) */
  _r?: number
}

/** الحالة كما تعرضها الواجهة عند العميل */
export type RoomState = GameState & { _r: number }

/** عنصر في قائمة الردهة: لاعب حقيقي (عبر Presence) أو بوت تجريبي */
export type RosterEntry = { id: string; name: string; game?: string | null; bot?: boolean }
