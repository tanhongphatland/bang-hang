// Vỏ app: chỉ lưu sẵn trang vỏ + icon để mở nhanh. Dữ liệu app luôn lấy mới từ Google.
const CACHE = 'vo-app-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192-v2.png', 'icon-512-v2.png', 'apple-touch-icon-v2.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // không đụng tới Google
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// Thông báo: tin gửi tới chỉ có loại tin + mã yêu cầu. Chữ hiện ra luôn chung chung, không có mã căn, giá, tên người.
const CHU = {
  hen: ['Có sale cần hẹn xem nhà', 'Bạn có căn khớp. Mở app để xem chi tiết'],
  gia: ['Có sale cần làm giá', 'Bạn có căn khớp. Mở app để xem chi tiết'],
  tim: ['Có sale cần tìm căn', 'Mở app để xem chi tiết'],
  tl: ['Đầu chủ đã trả lời', 'Yêu cầu của bạn có trả lời mới. Mở app để xem'],
  thu: ['Thông báo đã hoạt động', 'Từ giờ có hẹn hoặc trả lời, máy sẽ báo như thế này']
};
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() || {}; } catch (x) {}
  const c = CHU[d.t] || ['THP - Bảng hàng', 'Có tin mới. Mở app để xem'], id = /^YC[A-Z0-9]{6,20}$/.test(d.id || '') ? d.id : '', im = !!d.im;
  e.waitUntil(self.registration.showNotification(c[0], { body: c[1], icon: 'icon-192-v2.png', lang: 'vi', tag: (CHU[d.t] ? d.t : 'tin') + id, renotify: !im, silent: im, data: { id: id } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const id = (e.notification.data || {}).id || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ds => {
    const w = ds.find(x => x.url.indexOf(self.registration.scope) === 0);
    if (!w) return self.clients.openWindow('./' + (id ? '?yc=' + id : ''));
    if (id) w.postMessage({ thpYC: id }); return w.focus();
  }));
});
