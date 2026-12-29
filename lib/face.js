// 顔は「性別1文字＋番号8けた＋-＋位置36けた」だけで表す。絵も名前も送られてこない
export const FACE = /^[mf][1-6]{8}-\d{36}$/

// シェア用は、うしろに表の並びの種（6けた）がつく
export const SHARE = /^[mf][1-6]{8}-\d{36}(-\d{6})?$/
export const KEYS = ['face', 'bang', 'hair', 'color', 'brow', 'eye', 'nose', 'mouth']

export function decode(code) {
  if (!SHARE.test(code)) return null
  const [sex, face, bang, hair, color, brow, eye, nose, mouth] = code
  const at = {}
  ;['eyeR', 'browL', 'mouth', 'eyeL', 'nose', 'browR'].forEach((k, i) => {
    at[k] = [+code.substr(10 + i * 6, 3), +code.substr(13 + i * 6, 3)]
  })
  return { sex, face, bang, hair, color: +color, brow, eye, nose, mouth, at, seed: +(code.slice(47) || 0) }
}

// 番号と絵の並び。アプリ（public/index.html の deal）と同じ計算
export function deal(s) {
  const out = {}, shuffle = s !== 0
  const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  for (const k of KEYS) {
    const d = [1, 2, 3, 4, 5, 6]
    if (shuffle) for (let i = 5; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]] }
    out[k] = d
  }
  return out
}
