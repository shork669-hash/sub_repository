import type {
  StyleReportApiResponse,
  StyleReportRequestInput,
} from '../types/report'
import { fileToCompressedDataUrl } from '../utils/image'

interface ErrorPayload {
  error?: string
}

export async function requestStyleConsultingReport(
  input: StyleReportRequestInput,
  signal?: AbortSignal,
): Promise<StyleReportApiResponse> {
  const imageDataUrl = await fileToCompressedDataUrl(input.photoFile)

  let response: Response
  try {
    response = await fetch('/api/style-report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageDataUrl,
        heightCm: input.heightCm,
        weightKg: input.weightKg,
      }),
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new Error(
      '서버와 연결할 수 없습니다. 네트워크 상태를 확인하거나 잠시 후 다시 시도해 주세요.',
    )
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    if (response.status === 404) {
      throw new Error(
        '/api/style-report 엔드포인트를 찾을 수 없습니다. 로컬에서 테스트할 때는 Cloudflare Pages 로컬 서버(npx wrangler pages dev)로 실행해 주세요.',
      )
    }
    throw new Error(`예상치 못한 서버 응답을 받았습니다 (HTTP ${response.status}).`)
  }

  const payload = (await response.json()) as StyleReportApiResponse & ErrorPayload

  if (!response.ok) {
    throw new Error(
      payload.error || `스타일 컨설팅 보고서 생성에 실패했습니다 (HTTP ${response.status}).`,
    )
  }

  if (!payload.report) {
    throw new Error('보고서 데이터가 비어 있습니다. 다시 시도해 주세요.')
  }

  return payload
}
