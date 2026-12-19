'use client'

import { useState } from 'react'
import Button from '@/shared/ui/Button'

/** شاشة إدخال الاسم لمن فتح رابط الغرفة مباشرة بدون المرور بالرئيسية */
export default function NamePrompt({ onDone }: { onDone: (name: string) => void }) {
  const [value, setValue] = useState('')

  return (
    <main className="wrap">
      <h2>اكتب اسمك لتدخل الغرفة</h2>
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="اسم مستعار"
        maxLength={14}
      />
      <Button disabled={!value.trim()} onClick={() => onDone(value.trim())}>دخول</Button>
    </main>
  )
}
