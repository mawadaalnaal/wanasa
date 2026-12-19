'use client'

import { useEffect, useState } from 'react'

/** حدث تثبيت PWA (غير موجود بالأنواع القياسية) */
type BIPEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const isStandalone = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as unknown as { standalone?: boolean }).standalone === true

/** زر الزاوية لتنزيل الموقع كتطبيق على الموبايل */
export default function InstallButton() {
  const [evt, setEvt] = useState<BIPEvent | null>(null)
  const [ios, setIos] = useState(false)
  const [tip, setTip] = useState(false)

  useEffect(() => {
    if (isStandalone()) return

    const ua = navigator.userAgent
    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    if (isIOS) {
      setIos(true)
      return
    }

    const onPrompt = (e: Event) => {
      e.preventDefault()
      setEvt(e as BIPEvent)
    }
    const onInstalled = () => setEvt(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!evt && !ios) return null

  const click = async () => {
    if (evt) {
      await evt.prompt()
      const choice = await evt.userChoice
      if (choice.outcome === 'accepted') setEvt(null)
      return
    }
    setTip(t => !t)
  }

  return (
    <div className="install">
      {tip && <p className="install-tip">اضغط زر المشاركة في Safari ← «إضافة إلى الشاشة الرئيسية».</p>}
      <button type="button" className="install-btn" onClick={click}>
        <span aria-hidden="true">⤓</span> نزّل التطبيق
      </button>
    </div>
  )
}
