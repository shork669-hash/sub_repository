const DEFAULT_MAX_DIMENSION = 1024
const DEFAULT_JPEG_QUALITY = 0.82

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('이미지 파일을 읽을 수 없습니다.'))
      }
    }
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다. 다른 사진으로 시도해 주세요.'))
    img.src = src
  })
}

/**
 * Resizes and compresses a user-selected image to a JPEG data URL suitable
 * for Cloudflare Pages Functions + OpenAI Vision requests.
 */
export async function fileToCompressedDataUrl(
  file: File,
  maxDimension = DEFAULT_MAX_DIMENSION,
  quality = DEFAULT_JPEG_QUALITY,
): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file)
  const img = await loadImage(rawDataUrl)

  const { naturalWidth: width, naturalHeight: height } = img
  const scale = Math.min(1, maxDimension / Math.max(width, height))
  const targetWidth = Math.max(1, Math.round(width * scale))
  const targetHeight = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('브라우저에서 이미지를 처리할 수 없습니다.')
  }

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, targetWidth, targetHeight)
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

  return canvas.toDataURL('image/jpeg', quality)
}
