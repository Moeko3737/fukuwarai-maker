import { card } from '../../lib/card.js'
import { SHARE } from '../../lib/face.js'

export async function onRequestGet({ request, params, env, waitUntil }) {
  const m = /^(.+)\.png$/.exec(params.file), url = new URL(request.url)
  if (!m || !SHARE.test(m[1])) return new Response('Not found', { status: 404 })
  const key = new Request(url.origin + url.pathname + '?v=2') // カードの見た目を変えたら数字を上げる（f/[code].js も）
  const hit = await caches.default.match(key)
  if (hit) return hit
  const res = new Response(await card(m[1], env, url.origin), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=31536000, immutable' } })
  waitUntil(caches.default.put(key, res.clone()))
  return res
}
