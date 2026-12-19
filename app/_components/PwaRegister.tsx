'use client'

import { useEffect } from 'react'

/** يسجّل ملف الـ service worker حتى يصير الموقع قابل للتثبيت على الموبايل (PWA) */
export default function PwaRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    const register = () => {
      // updateViaCache: none — لا نستخدم نسخة قديمة مخزّنة من ملف الـ service worker
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        .then(reg => reg.update().catch(() => { /* تجاهل */ }))
        .catch(() => { /* تجاهل — ما نكسر الواجهة */ })
    }

    if (document.readyState === 'complete') register()
    else {
      window.addEventListener('load', register, { once: true })
      return () => window.removeEventListener('load', register)
    }
  }, [])

  return null
}
