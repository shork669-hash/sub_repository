export interface StylistProfile {
  photoFile: File | null
  photoPreviewUrl: string | null
  heightCm: string
  weightKg: string
}

export interface ProfileErrors {
  photo?: string
  heightCm?: string
  weightKg?: string
}

export const HEIGHT_MIN = 100
export const HEIGHT_MAX = 230
export const WEIGHT_MIN = 30
export const WEIGHT_MAX = 200
export const MAX_PHOTO_SIZE_MB = 10

export function parseMetric(value: string): number | null {
  if (value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function isHeightValid(value: string): boolean {
  const num = parseMetric(value)
  return num !== null && num >= HEIGHT_MIN && num <= HEIGHT_MAX
}

export function isWeightValid(value: string): boolean {
  const num = parseMetric(value)
  return num !== null && num >= WEIGHT_MIN && num <= WEIGHT_MAX
}

export interface FitReference {
  bmi: string
  silhouetteLabel: string
  stylingHint: string
}

export function getFitReference(
  heightCm: number,
  weightKg: number,
): FitReference {
  const heightM = heightCm / 100
  const bmiValue = weightKg / (heightM * heightM)
  const bmi = bmiValue.toFixed(1)

  if (bmiValue < 18.5) {
    return {
      bmi,
      silhouetteLabel: '슬림 실루엣',
      stylingHint: '레이어드와 볼륨감 있는 아우터로 균형 잡힌 핏을 제안합니다.',
    }
  }
  if (bmiValue < 23) {
    return {
      bmi,
      silhouetteLabel: '밸런스 실루엣',
      stylingHint: '스탠다드 핏부터 세미 오버핏까지 다양한 비율을 연출할 수 있습니다.',
    }
  }
  if (bmiValue < 25) {
    return {
      bmi,
      silhouetteLabel: '스트럭처 실루엣',
      stylingHint: '어깨선과 허리 라인이 깔끔하게 떨어지는 테일러드 핏을 추천합니다.',
    }
  }
  return {
    bmi,
    silhouetteLabel: '릴렉스 실루엣',
    stylingHint: '수직 라인을 강조하는 톤온톤 컬러와 여유 있는 드레이프 핏이 돋보입니다.',
  }
}
