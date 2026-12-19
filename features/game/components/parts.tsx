'use client'

import { useState } from 'react'
import Button from '@/shared/ui/Button'
import type { RoomState } from '../types'

export const nameOf = (S: RoomState, id: string | null): string => (id ? S.names[id] ?? '؟' : '؟')

export function Wait({ t = 'تم الإرسال. بانتظار الباقي...' }: { t?: string }) {
  return <p className="note">{t}</p>
}

/** حقل إرسال جواب نصي. يُعاد تركيبه (key) مع كل جولة حتى يفرغ النص. */
export function Sending({ placeholder, done, onSubmit }: {
  placeholder: string
  done: boolean
  onSubmit: (v: string) => void
}) {
  const [text, setText] = useState('')

  if (done) return <Wait />

  return (
    <div className="row">
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        maxLength={60}
        placeholder={placeholder}
        style={{ flex: 1, margin: 0 }}
      />
      <Button disabled={!text.trim()} onClick={() => onSubmit(text)}>إرسال</Button>
    </div>
  )
}
