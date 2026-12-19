// Service Worker: يخزّن أصول Next.js ذات البصمة بالمحتوى فقط (سرعة + عمل جزئي بلا إنترنت).
// الصفحات (navigation) والأيقونات تُجلب دائماً من الشبكة حتى لا تُعرض نسخة قديمة.
const CACHE = 'game-rooms-v3'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  // نخزّن فقط ملفات Next.js المبنية لأن أسماءها تحمل بصمة المحتوى (immutable).
  // أي ملف تاني (أيقونات، manifest) مساره ثابت، فتخزينه يمنع تحديثه على الأجهزة.
  if (!url.pathname.startsWith('/_next/static/')) return

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone()
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {})
      }
      return res
    }))
  )
})
