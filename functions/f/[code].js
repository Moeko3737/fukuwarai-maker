// Xなどでシェアしたときに開くページ。その人の顔カードを出す
import { SHARE } from '../../lib/face.js'

export function onRequest({ request, params }) {
  const { origin } = new URL(request.url), c = params.code
  if (!SHARE.test(c)) return Response.redirect(origin + '/', 302)
  const img = `${origin}/card/${c}.v3.png`, title = 'へんてこなお顔が、できました｜ふくわらいメーカー', desc = '笑う門には、福来たる。へんてこなお顔で、初笑い。'
  return new Response(`<!doctype html><html lang=ja><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name=description content="${desc}"><meta name=robots content=noindex>
<meta property=og:type content=website><meta property=og:site_name content="ふくわらいメーカー"><meta property=og:title content="${title}"><meta property=og:description content="${desc}">
<meta property=og:url content="${origin}/f/${c}"><meta property=og:image content="${img}"><meta property=og:image:width content=800><meta property=og:image:height content=420><meta name=twitter:card content=summary_large_image><meta name=twitter:title content="${title}"><meta name=twitter:description content="${desc}"><meta name=twitter:image content="${img}"><meta name=twitter:image:alt content="ふくわらいメーカーでできた顔と、選んだパーツの表">
<link rel=icon type=image/png href=/favicon.png>
<link rel=stylesheet href=/app.css>
<main id=app><h2>へんてこなお顔が、<br>できました。</h2></main><script>SHARED="${c}"</script><script src=/app.js></script></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } })
}
