import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from './supabase'
import type { GameState } from './types'

/** وضع الاتصال الحالي للغرفة */
export type ChannelStatus = 'connecting' | 'supabase' | 'error' | 'local' | 'local-blocked'

/** بيانات اللاعب اللي تُبثّ مع الـ Presence */
export type PresenceMeta = { id: string; name: string; game: string | null; at: number }

export type ActPayload = { id: string; v: string | number }
export type StatePayload = GameState | { phase: 'lobby' }

export type RoomChannel = {
  send: (event: 'state' | 'act', payload: unknown) => void
  close: () => void
}

type Handlers = {
  code: string
  me: string
  meta: PresenceMeta
  onState: (s: StatePayload) => void
  onAct: (a: ActPayload) => void
  onPresence: (list: PresenceMeta[]) => void
  onStatus?: (s: ChannelStatus) => void
}

/** اللعبة تشتغل محلياً لما ما يكون في مفاتيح Supabase */
export const isLocal = !supabase

export function createRoomChannel(h: Handlers): RoomChannel {
  return supabase ? supabaseBackend(h) : localBackend(h)
}

function supabaseBackend({ code, me, meta, onState, onAct, onPresence, onStatus }: Handlers): RoomChannel {
  let ch: RealtimeChannel | null = null
  let closed = false

  const list = (): PresenceMeta[] => {
    const state = ch?.presenceState() ?? {}
    return (Object.values(state).flat() as unknown as PresenceMeta[]).sort((a, b) => a.at - b.at)
  }

  const connect = () => {
    onStatus?.('connecting')
    const c = supabase!.channel('room:' + code, { config: { presence: { key: me } } })
    ch = c
    c.on('presence', { event: 'sync' }, () => onPresence(list()))
    c.on('broadcast', { event: 'state' }, ({ payload }) => onState(payload as StatePayload))
    c.on('broadcast', { event: 'act' }, ({ payload }) => onAct(payload as ActPayload))
    c.subscribe(status => {
      if (status === 'SUBSCRIBED') {
        onStatus?.('supabase')
        c.track({ ...meta, at: Date.now() })
        return
      }
      // إعادة الاتصال تلقائياً عند انقطاع القناة
      if (!closed && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
        onStatus?.('error')
        setTimeout(() => {
          if (closed) return
          supabase!.removeChannel(c)
          connect()
        }, 1500)
      }
    })
  }
  connect()

  return {
    send(event, payload) {
      try { ch?.send({ type: 'broadcast', event, payload }) } catch { /* القناة مقطوعة مؤقتاً */ }
    },
    close() {
      closed = true
      try { if (ch) supabase!.removeChannel(ch) } catch { /* تجاهل */ }
    },
  }
}

function localBackend({ code, me, meta, onState, onAct, onPresence, onStatus }: Handlers): RoomChannel {
  const PKEY = 'gpresence:' + code
  const TTL = 8000
  const at = Date.now()

  let bc: BroadcastChannel | null = null
  try { bc = new BroadcastChannel('game-rooms:' + code) } catch { /* غير مدعوم */ }

  const storageOk = (() => {
    try {
      localStorage.setItem('__gr', '1')
      localStorage.removeItem('__gr')
      return true
    } catch { return false }
  })()

  const usable = !!bc && storageOk
  onStatus?.(usable ? 'local' : 'local-blocked')
  if (!usable || !bc) return { send() {}, close() {} }

  const read = (): PresenceMeta[] => {
    let m: Record<string, { meta: PresenceMeta; ts: number }> = {}
    try { m = JSON.parse(localStorage.getItem(PKEY) || '{}') } catch { /* قراءة فاشلة */ }
    const now = Date.now()
    return Object.values(m).filter(e => now - e.ts < TTL).map(e => e.meta).sort((a, b) => a.at - b.at)
  }

  const edit = (fn: (m: Record<string, { meta: PresenceMeta; ts: number }>) => void) => {
    let m: Record<string, { meta: PresenceMeta; ts: number }> = {}
    try { m = JSON.parse(localStorage.getItem(PKEY) || '{}') } catch { /* قراءة فاشلة */ }
    fn(m)
    try { localStorage.setItem(PKEY, JSON.stringify(m)) } catch { /* تخزين ممنوع */ }
  }

  const announce = () => edit(m => { m[me] = { meta: { ...meta, at }, ts: Date.now() } })
  const leave = () => edit(m => { delete m[me] })
  const emit = () => onPresence(read())

  bc.onmessage = e => {
    const d = (e.data ?? {}) as { t?: string; payload?: unknown }
    if (d.t === 'sync') emit()
    else if (d.t === 'state') onState(d.payload as StatePayload)
    else if (d.t === 'act') onAct(d.payload as ActPayload)
  }

  const beat = setInterval(() => {
    announce()
    bc!.postMessage({ t: 'sync' })
    emit()
  }, 2500)

  announce()
  bc.postMessage({ t: 'sync' })
  emit()
  window.addEventListener('pagehide', leave)

  return {
    send(event, payload) { bc!.postMessage({ t: event, payload }) },
    close() {
      clearInterval(beat)
      window.removeEventListener('pagehide', leave)
      leave()
      bc!.postMessage({ t: 'sync' })
      bc!.close()
    },
  }
}
