// さっきできた顔。混んでもデータベースを読みすぎないよう、10秒は同じ答えを返す
export async function onRequestGet({ request, env, waitUntil }) {
  const key = new Request(new URL('/api/recent', request.url)), hit = await caches.default.match(key)
  if (hit) return hit
  const { results } = await env.DB.prepare('SELECT code FROM faces ORDER BY id DESC LIMIT 12').all()
  const res = Response.json({ faces: results.map(r => r.code) }, { headers: { 'cache-control': 'public, max-age=10' } })
  waitUntil(caches.default.put(key, res.clone()))
  return res
}
