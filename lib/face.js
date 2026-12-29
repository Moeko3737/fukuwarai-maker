// 顔は「性別1文字＋番号8けた＋-＋位置36けた」だけで表す。絵も名前も送られてこない
export const FACE = /^[mf][1-6]{8}-\d{36}$/

export function decode(code) {
  if (!FACE.test(code)) return null
  const [sex, face, bang, hair, color, brow, eye, nose, mouth] = code
  const at = {}
  ;['eyeR', 'browL', 'mouth', 'eyeL', 'nose', 'browR'].forEach((k, i) => {
    at[k] = [+code.substr(10 + i * 6, 3), +code.substr(13 + i * 6, 3)]
  })
  return { sex, face, bang, hair, color: +color, brow, eye, nose, mouth, at }
}
