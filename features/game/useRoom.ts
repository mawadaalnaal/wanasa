'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { botAnswer, botName, isBot, MAX_BOTS } from './bots'
import {
  createRoomChannel,
  isLocal,
  type ChannelStatus,
  type PresenceMeta,
  type RoomChannel,
} from './channel'
import { advance, create as createGame, pending, skipId } from './engine'
import type { Identity } from './useIdentity'
import type { GameId, GameState, Player, RoomState, RosterEntry } from './types'

/** كل قديش يفحص القائد انتهاء المرحلة ويحرّك البوتات */
const TICK_MS = 400
/** احتمال أن يجب أحد البوتات في كل نبضة */
const BOT_CHANCE = 0.35

/**
 * يدير غرفة واحدة: القناة (Supabase أو محلية)، قائمة اللاعبين، حالة اللعبة،
 * ومؤقت المرحلة الذي يدار كاملاً عند القائد (نموذج "القائد = السيرفر").
 */
export function useRoom(code: string, identity: Identity | null) {
  const [status, setStatus] = useState<ChannelStatus>(isLocal ? 'local' : 'connecting')
  const [players, setPlayers] = useState<PresenceMeta[]>([])
  const [state, setState] = useState<RoomState | null>(null)
  const [bots, setBots] = useState(0)

  const channel = useRef<RoomChannel | null>(null)
  /** الحالة الرسمية للعبة — عند القائد فقط */
  const game = useRef<GameState | null>(null)
  const hostRef = useRef(false)

  const me = identity?.id ?? ''
  const isHost = !!identity?.isHost
  hostRef.current = isHost

  /** يحدّث الحالة الرسمية محلياً، ويعرضها، ويبثّها لكل اللاعبين */
  const push = useCallback((s: GameState | null) => {
    if (s) s.left = s.endsAt ? s.endsAt - Date.now() : 0
    game.current = s
    setState(s ? { ...s, _r: Date.now() } : null)
    channel.current?.send('state', s ?? { phase: 'lobby' })
  }, [])

  /** تسجيل جواب لاعب — يُنفَّذ عند القائد فقط (سواء جوابه أو جواب وصل من لاعب) */
  const submit = useCallback((id: string, v: string | number) => {
    const s = game.current
    if (!s || !(id in s.names) || s.phase === 'reveal' || s.phase === 'end') return
    // استباق الخيرات — مرحلة الضغط: أول لاعب يضغط يأخذ الدور
    if (s.phase === 'buzz') {
      if (s.hit) return
      s.hit = id
      push(advance(s))
      return
    }
    // استباق الخيرات — مرحلة الجواب: صاحب الدور فقط يحق له الإجابة
    if (s.phase === 'answer') {
      if (s.hit !== id || s.ans[id] !== undefined) return
      s.ans[id] = { v, t: Date.now() }
      push(s)
      return
    }
    if (s.ans[id] !== undefined) return
    s.ans[id] = { v, t: Date.now() }
    push(s)
  }, [push])

  useEffect(() => {
    if (!identity) return
    const ch = createRoomChannel({
      code,
      me: identity.id,
      meta: { id: identity.id, name: identity.name, game: identity.game, at: Date.now() },
      onState: p => setState(p.phase === 'lobby' ? null : { ...p, _r: Date.now() }),
      onAct: ({ id, v }) => submit(id, v),
      onPresence: list => {
        setPlayers(list)
        // مزامنة المتأخرين والمحدّثين: القائد يعيد بثّ حالته الحالية
        if (game.current && hostRef.current) push(game.current)
      },
      onStatus: setStatus,
    })
    channel.current = ch
    return () => {
      ch.close()
      channel.current = null
    }
  }, [code, identity, push, submit])

  // القائد: يحسم نهاية المرحلة ويحرّك اللاعبين التجريبيين
  useEffect(() => {
    if (!isHost) return
    const t = setInterval(() => {
      const s = game.current
      if (!s || s.phase === 'end') return

      const skip = skipId(s)

      // استباق الخيرات: بوت يضغط الزر أولاً فيأخذ الدور للجواب
      if (s.phase === 'buzz') {
        if (!s.hit && Math.random() < BOT_CHANCE) {
          const bots = Object.keys(s.names).filter(isBot)
          if (bots.length) {
            s.hit = bots[Math.floor(Math.random() * bots.length)]
            push(advance(s))
            return
          }
        }
      } else {
        const idle = Object.keys(s.names).filter(
          id => isBot(id) && !(id in s.ans) && id !== skip && (s.phase !== 'answer' || id === s.hit),
        )
        if (idle.length && Math.random() < BOT_CHANCE) {
          const id = idle[Math.floor(Math.random() * idle.length)]
          const answer = botAnswer(s, id)
          if (answer) {
            s.ans[id] = answer
            push(s)
          }
        }
      }

      const answered = Object.keys(s.names).filter(id => id in s.ans).length
      if (Date.now() >= s.endsAt || answered >= pending(s)) push(advance(s))
    }, TICK_MS)
    return () => clearInterval(t)
  }, [isHost, push])

  const roster = useMemo<RosterEntry[]>(() => [
    ...players.map(p => ({ id: p.id, name: p.name, game: p.game })),
    ...Array.from({ length: bots }, (_, k) => ({ id: 'bot' + k, name: botName(k), bot: true })),
  ], [players, bots])

  /** اللعبة المختارة — يعلنها القائد عبر الـ Presence (مع رجوع لاختيار القائد نفسه فوراً) */
  const gameId = useMemo<GameId | null>(
    () => ((players.find(p => p.game)?.game ?? identity?.game) as GameId | undefined) ?? null,
    [players, identity],
  )

  const start = useCallback((id: GameId, lvl = 2) => {
    const list: Player[] = roster.map(p => ({ id: p.id, name: p.name }))
    // ضمان وجود القائد دائماً — حتى لو بدأ قبل مزامنة الحضور، فيقدر يلعب
    if (identity && !list.some(p => p.id === identity.id)) {
      list.unshift({ id: identity.id, name: identity.name })
    }
    push(createGame(id, list, lvl))
  }, [push, roster, identity])

  /** إرسال جواب اللاعب: القائد يسجّله محلياً، والباقي يرسله للقائد */
  const send = useCallback((v: string | number) => {
    if (hostRef.current) submit(me, v)
    else channel.current?.send('act', { id: me, v })
  }, [me, submit])

  const end = useCallback(() => push(null), [push])
  const addBot = useCallback(() => setBots(b => Math.min(MAX_BOTS, b + 1)), [])
  const removeBot = useCallback(() => setBots(b => Math.max(0, b - 1)), [])

  return { me, isHost, status, players, roster, gameId, bots, state, send, start, end, addBot, removeBot }
}
