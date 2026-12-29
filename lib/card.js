// Xなどに出る「その人の顔カード」を、番号と位置だけから描く
import { decode, deal, KEYS } from './face.js'
import { HEAD_PAL, BASE_PAL, TABLE_PAL, VIEW } from './data.js'

const W = 800, H = 420, S = 372, LEFT = 394, TOP = 24
const CELL = [78, 62, 45, 43], T = 43 // 表の左上x・y、マスの幅・高さ、絵の大きさ
const HAIR = [[138, 79, 42], [255, 143, 184], [168, 132, 224], [246, 201, 69], [217, 218, 222], [91, 191, 138]]

async function asset(env, origin, name) {
  const r = await env.ASSETS.fetch(new URL('/c/' + name + '.bin', origin))
  if (!r.ok) throw new Error('asset ' + name)
  return r.arrayBuffer()
}
const through = async (buf, stream) => new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(stream)).arrayBuffer())

export async function card(code, env, origin) {
  const f = decode(code)
  const names = [`${f.sex}${f.face}${f.bang}${f.hair}`, 'base', 'table', ...['browL', 'browR', 'eyeL', 'eyeR', 'nose', 'mouth'].map(k => k + f[k.replace(/[LR]$/, '')])]
  const [headZ, baseZ, tableZ, ...parts] = await Promise.all(names.map(n => asset(env, origin, n)))
  const [head, px, table] = await Promise.all([through(headZ, new DecompressionStream('deflate-raw')), through(baseZ, new DecompressionStream('deflate-raw')), through(tableZ, new DecompressionStream('deflate-raw'))])

  // 色の表：0〜（頭の色。髪だけ選んだ色にする）、150〜（台紙）、190〜（表の絵）、残りは目鼻口で使う色
  const pal = new Uint8Array(768), seen = new Map(), hair = HAIR[f.color - 1], N = HEAD_PAL.length
  HEAD_PAL.forEach(([h, ...c], i) => { for (let j = 0; j < 3; j++) pal[i * 3 + j] = Math.min(255, c[j] + h / 6 * hair[j]) })
  BASE_PAL.forEach((c, i) => pal.set(c, (150 + i) * 3))
  TABLE_PAL.forEach((c, i) => pal.set(c, (190 + i) * 3))
  const free = []
  for (let i = N; i < 150; i++) free.push(i)
  for (let i = 190 + TABLE_PAL.length; i < 256; i++) free.push(i)
  for (let i = 0; i < N; i++) seen.set((pal[i * 3] << 16) | (pal[i * 3 + 1] << 8) | pal[i * 3 + 2], i)
  const color = (r, g, b) => {
    const key = (((r + 6) / 12 | 0) * 12 << 16) | (((g + 6) / 12 | 0) * 12 << 8) | ((b + 6) / 12 | 0) * 12
    let i = seen.get(key)
    if (i !== undefined) return i
    const c = [key >> 16 & 255, key >> 8 & 255, key & 255]
    if (free.length) { i = free.shift(); pal.set(c, i * 3) }
    else { let best = 1e9; i = 0; for (let k = 0; k < 256; k++) { const d = Math.abs(pal[k * 3] - c[0]) + Math.abs(pal[k * 3 + 1] - c[1]) + Math.abs(pal[k * 3 + 2] - c[2]); if (d < best) { best = d; i = k } } }
    seen.set(key, i)
    return i
  }

  const RED = color(240, 53, 43)

  // 目鼻口を頭の上に重ねる
  const [z, vx, vy] = VIEW[f.sex + f.face + f.hair], k0 = S / 1000
  ;['browL', 'browR', 'eyeL', 'eyeR', 'nose', 'mouth'].forEach((k, n) => {
    const buf = parts[n], [w, h] = new Uint16Array(buf, 0, 2), p = new Uint8Array(buf, 4)
    const cx = (f.at[k][0] * z + vx) * k0, cy = (f.at[k][1] * z + vy) * k0, x0 = cx - w * z / 2, y0 = cy - h * z / 2
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(S, y0 + h * z); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(S, x0 + w * z); x++) {
      const u = (x + .5 - x0) / z - .5, v = (y + .5 - y0) / z - .5, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv
      let r = 0, g = 0, b = 0, a = 0
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const sx = iu + i, sy = iv + j
        if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue
        const q = (sy * w + sx) * 4, m = (i ? fu : 1 - fu) * (j ? fv : 1 - fv) * p[q + 3] / 255
        r += p[q] * m; g += p[q + 1] * m; b += p[q + 2] * m; a += m
      }
      if (a < .04) continue
      const o = y * S + x, c = head[o] * 3, t = 1 - a
      head[o] = color(r + pal[c] * t, g + pal[c + 1] * t, b + pal[c + 2] * t)
    }
  })

  // 表に絵を並べて、選んだマスに赤い丸をつける
  const deck = deal(f.seed), [X, Y, CW, CH] = CELL
  KEYS.forEach((k, row) => {
    const sheet = [0, 1, f.sex === 'm' ? 2 : 3, 4, 5, 6, 7, 8][row]
    for (let col = 0; col < 6; col++) {
      const part = deck[k][col], from = (sheet * 6 + part - 1) * T * T, x0 = X + CW * col + 1, y0 = Y + CH * row
      for (let y = 1; y < T - 1; y++) for (let x = 1; x < T; x++) { const v = table[from + y * T + x]; if (v !== 255) px[(y0 + y) * W + x0 + x] = v }
      if (part === +f[k]) for (let y = -2; y < CH + 3; y++) for (let x = -2; x < CW + 3; x++) { const d = Math.hypot((x + .5 - CW / 2) * .96, y + .5 - CH / 2); if (d > 18.6 && d < 22.4) px[(Y + CH * row + y) * W + X + CW * col + x] = RED }
    }
  })

  // 台紙の窓（255）のところに顔をはめて、PNGにする
  const white = color(255, 255, 255), raw = new Uint8Array((W + 1) * H)
  for (let y = 0; y < H; y++) {
    const o = y * (W + 1) + 1, fy = y - TOP, inY = fy >= 0 && fy < S
    raw.set(px.subarray(y * W, y * W + W), o)
    for (let x = LEFT - 4; x < LEFT + S + 4; x++) if (raw[o + x] === 255) { const fx = x - LEFT; raw[o + x] = inY && fx >= 0 && fx < S ? head[fy * S + fx] : white }
  }
  return png(pal, await through(raw, new CompressionStream('deflate')))
}

const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n })
function png(pal, idat) {
  const chunk = (type, data) => {
    const o = new Uint8Array(12 + data.length), d = new DataView(o.buffer)
    d.setUint32(0, data.length); for (let i = 0; i < 4; i++) o[4 + i] = type.charCodeAt(i); o.set(data, 8)
    let c = 0xffffffff
    for (let i = 4; i < 8 + data.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8)
    d.setUint32(8 + data.length, (c ^ 0xffffffff) >>> 0)
    return o
  }
  const ihdr = new Uint8Array(13), d = new DataView(ihdr.buffer)
  d.setUint32(0, W); d.setUint32(4, H); ihdr[8] = 8; ihdr[9] = 3
  return new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', pal), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))])
}
