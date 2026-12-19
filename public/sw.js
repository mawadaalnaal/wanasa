// Service Worker: يخزّن الأصول الثابتة فقط (سرعة + عمل جزئي بلا إنترنت).
// الصفحات (navigation) تُجلب دائماً من الشبكة حتى لا تُعرض نسخة قديمة من التطبيق.
const CACHE = 'game-rooms-v2'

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
  // لا نخزّن صفحات HTML: تجيبها الشبكة دائماً، فما يصير المستخدم على نسخة قديمة
  if (req.mode === 'navigate') return

  // أصول Next.js الثابتة تحمل بصمة بالمحتوى (immutable) — آمنة للكاش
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
