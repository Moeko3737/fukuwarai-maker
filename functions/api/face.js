// できた顔を1つ残す。番号と位置だけで、だれが作ったかは残さない
import { FACE } from '../../lib/face.js'

const last = new Map()
const say = (ok, status = 200) => Response.json({ ok }, { status, headers: { 'cache-control': 'no-store' } })

export async function onRequestPost({ request, env, waitUntil }) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return say(false, 403)
  let code
  try { code = JSON.parse((await request.text()).slice(0, 200)).c } catch { return say(false, 400) }
  if (typeof code !== 'string' || !FACE.test(code)) return say(false, 400)
  // 連打よけ（5秒に1回）。サーバーのメモリの中だけで見て、保存はしない
  const who = request.headers.get('cf-connecting-ip') || '-', now = Date.now()
  if (now - (last.get(who) || 0) < 5000) return say(false, 429)
  if (last.size > 5000) last.clear()
  last.set(who, now)
  const { meta } = await env.DB.prepare('INSERT INTO faces (code, at) VALUES (?, ?)').bind(code, now).run()
  if (meta.last_row_id % 50 === 0) waitUntil(env.DB.prepare('DELETE FROM faces WHERE id <= ?').bind(meta.last_row_id - 200).run())
  return say(true)
}
