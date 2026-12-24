// RED EYE 푸시 알림 전용. 화면이나 자료를 저장하지 않으며, 알림을 켠 기기에만 등록된다.
self.addEventListener('push', (event) => {
  let d = {}
  try { d = event.data ? event.data.json() : {} } catch { /* 내용을 읽지 못해도 알림은 표시한다 */ }
  event.waitUntil(self.registration.showNotification(d.title || 'RED EYE', {
    body: d.body || '새 신호가 왔습니다.', tag: d.tag, icon: 'brand/redeye-192.png', data: { hash: d.hash || '#/redeye' },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const hash = String(event.notification.data?.hash || '#/redeye')
  const url = new URL(hash.startsWith('#/redeye') ? hash : '#/redeye', self.registration.scope).href
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const open = list.find((c) => c.url.startsWith(self.registration.scope))
    if (!open) return self.clients.openWindow(url)
    await open.focus()
    open.postMessage({ type: 'redeye-open', hash: new URL(url).hash })
  })())
})
