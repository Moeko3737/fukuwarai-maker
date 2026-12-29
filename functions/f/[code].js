// Xなどでシェアしたときに開くページ。その人の顔カードを出す
import { SHARE } from '../../lib/face.js'

export function onRequestGet({ request, params }) {
  const { origin } = new URL(request.url), c = params.code
  if (!SHARE.test(c)) return Response.redirect(origin + '/', 302)
  const img = `${origin}/card/${c}.png`, title = 'へんてこなお顔が、できました｜ふくわらいメーカー', desc = '笑う門には、福来たる。へんてこなお顔で、初笑い。'
  return new Response(`<!doctype html><html lang=ja><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name=description content="${desc}"><meta name=robots content=noindex>
<meta property=og:type content=website><meta property=og:site_name content="ふくわらいメーカー"><meta property=og:title content="${title}"><meta property=og:description content="${desc}">
<meta property=og:url content="${origin}/f/${c}"><meta property=og:image content="${img}"><meta property=og:image:width content=800><meta property=og:image:height content=420><meta name=twitter:card content=summary_large_image>
<link rel=icon href=/icon.png>
<style>*{box-sizing:border-box}body{margin:0;background:#fff3c9;color:#111;font-family:"Hiragino Maru Gothic ProN","Kosugi Maru","Noto Sans JP",sans-serif;font-weight:700;text-align:center;-webkit-text-size-adjust:100%}main{max-width:560px;margin:auto;padding:26px 16px 40px}h1{font-size:25px;line-height:1.5;margin:6px 0 16px}.w{position:relative;overflow:hidden;max-width:440px;margin:0 auto}.w img{position:absolute;height:auto;max-width:none}.face{aspect-ratio:1}.face img{width:204.0816%;left:-97.9592%;top:-3.5714%}.hyou{aspect-ratio:352/408}.hyou img{width:227.2727%;left:0;top:-1.2255%}p{margin:40px 0 10px;line-height:1.7}.b{display:block;max-width:340px;margin:24px auto 0;padding:17px;font-size:20px;color:#111;text-decoration:none;background:#ff6b4a;border:5px solid #111;border-radius:22px}a:active{transform:scale(.95)}a:focus-visible{outline:4px solid #2a7bd6;outline-offset:3px}</style>
<main><h1>へんてこなお顔が、<br>できました。</h1><div class="w face"><img src="/card/${c}.png" width=800 height=420 alt="ふくわらいメーカーでできた顔"></div><a class=b href=/>わたしもつくる</a><p>この表の、丸のパーツで<br>できています。</p><div class="w hyou"><img src="/card/${c}.png" width=800 height=420 alt="選んだパーツに丸がついた表"></div><a class=b href=/>わたしもつくる</a></main></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
}
