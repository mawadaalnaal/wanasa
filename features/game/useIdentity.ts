'use client'

import { useCallback, useEffect, useState } from 'react'
import { getItem, getSession, setItem, setSession } from './storage'

const PID_KEY = 'pid'
const NAME_KEY = 'name'

export type Identity = {
  /** معرّف مؤقت للاعب داخل الجلسة */
  id: string
  name: string
  /** معرّف اللعبة إذا كان هذا اللاعب قائد الغرفة */
  game: string | null
  isHost: boolean
}

const newId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'u' + Date.now() + Math.random().toString(36).slice(2)

/**
 * هوية اللاعب بالغرفة (معرّف + اسم) وعلم القيادة.
 * تُخزَّن في sessionStorage لأنها بيانات عرض غير حساسة — ما في أي توكنات هنا.
 */
export function useIdentity(roomCode: string) {
  const [identity, setIdentity] = useState<Identity | null>(null)

  useEffect(() => {
    // المعرّف في جلسة التبويب (كل تبويب لاعب مستقل)، وعلم القيادة/الاسم يبقيان محفوظين
    let id = getSession(PID_KEY)
    if (!id) {
      id = newId()
      setSession(PID_KEY, id)
    }
    // القائد فقط من كتب game في مفتاح host:CODE — نص فاضي يعني لاعب داخل بكود
    const hosted = getItem('host:' + roomCode)
    setIdentity({
      id,
      name: getItem(NAME_KEY) ?? '',
      game: hosted || null,
      isHost: !!hosted,
    })
  }, [roomCode])

  const saveName = useCallback((name: string) => {
    setItem(NAME_KEY, name)
    setIdentity(p => (p ? { ...p, name } : p))
  }, [])

  return { identity, saveName }
}
