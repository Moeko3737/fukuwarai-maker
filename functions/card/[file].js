import { card } from '../../lib/card.js'
import { SHARE } from '../../lib/face.js'

// 住所は /card/(顔の文字).v3.png。カードの見た目を変えたら、f/[code].js の数字を上げる
// XなどはGETの前にHEADで「画像かどうか」を確かめに来るので、どちらにも答える
export async function onRequest({ request, params, env, waitUntil }) {
  const head = request.method === 'HEAD', m = /^(.+?)(\.v\d+)?\.png$/.exec(params.file), url = new URL(request.url)
  if (!head && request.method !== 'GET') return new Response(null, { status: 405 })
  if (!m || !SHARE.test(m[1])) return new Response('Not found', { status: 404 })
  const key = new Request(url.origin + url.pathname), hit = await caches.default.match(key)
  if (hit) return head ? new Response(null, hit) : hit
  const png = await (await card(m[1], env, url.origin)).arrayBuffer()
  const headers = { 'content-type': 'image/png', 'content-length': String(png.byteLength), 'cache-control': 'public, max-age=31536000, immutable' }
  waitUntil(caches.default.put(key, new Response(png, { headers })))
  return new Response(head ? null : png, { headers })
}
