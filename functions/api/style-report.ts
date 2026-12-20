interface Env {
  OPENAI_API_KEY?: string
  OPENAI_MODEL?: string
}

interface PagesContext {
  request: Request
  env: Env
}

interface StyleReportRequestBody {
  imageDataUrl?: unknown
  heightCm?: unknown
  weightKg?: unknown
}

interface OpenAIChatChoice {
  message?: {
    content?: string | null
    refusal?: string | null
  }
}

interface OpenAIChatResponse {
  model?: string
  choices?: OpenAIChatChoice[]
  error?: {
    message?: string
    type?: string
    code?: string
  }
}

const HEIGHT_MIN = 100
const HEIGHT_MAX = 230
const WEIGHT_MIN = 30
const WEIGHT_MAX = 200
const MAX_DATA_URL_LENGTH = 6_000_000
const DATA_URL_PATTERN = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const REPORT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'headline',
    'overallSummary',
    'bodyProportionAnalysis',
    'colorPalette',
    'outfitRecommendations',
    'keyStylingRules',
    'shoppingKeywords',
  ],
  properties: {
    headline: {
      type: 'string',
      description: '고객의 분위기와 체형 장점을 한 줄로 요약한 에디토리얼 헤드라인 (한국어)',
    },
    overallSummary: {
      type: 'string',
      description: '사진에서 느껴지는 전체적인 이미지, 비율, 추천 스타일 방향을 담은 3~4문장 종합 코멘트 (한국어)',
    },
    bodyProportionAnalysis: {
      type: 'object',
      additionalProperties: false,
      required: ['silhouetteType', 'strengths', 'balancePoints'],
      properties: {
        silhouetteType: {
          type: 'string',
          description: '체형 실루엣 유형 명칭 (예: 슬림 스트레이트 밸런스)',
        },
        strengths: {
          type: 'array',
          items: { type: 'string' },
          description: '살리면 좋은 체형·이미지 강점 2~3가지',
        },
        balancePoints: {
          type: 'array',
          items: { type: 'string' },
          description: '비율을 더 돋보이게 만드는 핏·기장·실루엣 보완 포인트 2~3가지',
        },
      },
    },
    colorPalette: {
      type: 'object',
      additionalProperties: false,
      required: ['toneSummary', 'recommendedColors', 'avoidColors'],
      properties: {
        toneSummary: {
          type: 'string',
          description: '사진 기반 피부톤·분위기에 어울리는 컬러 방향 설명 (1~2문장)',
        },
        recommendedColors: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['name', 'hex', 'reason'],
            properties: {
              name: { type: 'string', description: '컬러명 (예: 웜 아이보리, 딥 네이비)' },
              hex: { type: 'string', description: '유효한 6자리 HEX 색상 코드 (예: #1F2A44)' },
              reason: { type: 'string', description: '이 컬러가 어울리는 이유 (1문장)' },
            },
          },
          description: '추천 컬러 4가지',
        },
        avoidColors: {
          type: 'array',
          items: { type: 'string' },
          description: '피하거나 포인트로만 쓰는 것이 좋은 컬러 2~3가지',
        },
      },
    },
    outfitRecommendations: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'occasion',
          'title',
          'top',
          'bottom',
          'outer',
          'shoesAndAcc',
          'stylingTip',
        ],
        properties: {
          occasion: { type: 'string', description: '상황 (예: 데일리 캐주얼, 스마트 오피스, 주말·데이트)' },
          title: { type: 'string', description: '코디 룩 이름' },
          top: { type: 'string', description: '상의 아이템 및 추천 핏/소재' },
          bottom: { type: 'string', description: '하의 아이템 및 추천 핏/기장' },
          outer: { type: 'string', description: '아우터 추천' },
          shoesAndAcc: { type: 'string', description: '신발 및 가방/액세서리 추천' },
          stylingTip: { type: 'string', description: '실제 착용 시 비율과 분위기를 살리는 핵심 팁' },
        },
      },
      description: '상황별 맞춤 코디 추천 3가지',
    },
    keyStylingRules: {
      type: 'array',
      items: { type: 'string' },
      description: '옷을 고를 때 기억하면 좋은 핵심 스타일링 원칙 4~5가지',
    },
    shoppingKeywords: {
      type: 'array',
      items: { type: 'string' },
      description: '쇼핑몰에서 바로 검색해볼 수 있는 구체적인 아이템 키워드 5~6개',
    },
  },
} as const

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  })
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  })
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context

  const apiKey = env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    return jsonResponse(
      {
        error:
          '서버에 OPENAI_API_KEY 환경 변수가 설정되지 않았습니다. Cloudflare Pages 설정 또는 로컬 .dev.vars 파일을 확인해 주세요.',
      },
      500,
    )
  }

  let body: StyleReportRequestBody
  try {
    body = (await request.json()) as StyleReportRequestBody
  } catch {
    return jsonResponse({ error: '요청 본문(JSON) 형식이 올바르지 않습니다.' }, 400)
  }

  const heightCm = Number(body.heightCm)
  const weightKg = Number(body.weightKg)
  const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl.trim() : ''

  if (!Number.isFinite(heightCm) || heightCm < HEIGHT_MIN || heightCm > HEIGHT_MAX) {
    return jsonResponse(
      { error: `키는 ${HEIGHT_MIN}cm ~ ${HEIGHT_MAX}cm 범위여야 합니다.` },
      400,
    )
  }

  if (!Number.isFinite(weightKg) || weightKg < WEIGHT_MIN || weightKg > WEIGHT_MAX) {
    return jsonResponse(
      { error: `몸무게는 ${WEIGHT_MIN}kg ~ ${WEIGHT_MAX}kg 범위여야 합니다.` },
      400,
    )
  }

  if (!imageDataUrl || imageDataUrl.length > MAX_DATA_URL_LENGTH || !DATA_URL_PATTERN.test(imageDataUrl)) {
    return jsonResponse(
      { error: '유효한 이미지 데이터(JPG, PNG, WEBP)를 전달해 주세요.' },
      400,
    )
  }

  const heightM = heightCm / 100
  const bmi = (weightKg / (heightM * heightM)).toFixed(1)
  const model = env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'

  const systemPrompt = [
    '당신은 하이엔드 패션 아틀리에 소속의 수석 퍼스널 스타일리스트이자 이미지 컨설턴트입니다.',
    '고객이 제공한 사진과 키·몸무게 정보를 바탕으로 세련되고 실용적인 맞춤형 퍼스널 스타일 컨설팅 보고서를 한국어로 작성하세요.',
    '규칙:',
    '- 외모나 체형을 부정적으로 평가하지 말고, 장점과 균형을 돋보이게 하는 긍정적이고 전문적인 어조를 유지하세요.',
    '- 사진의 전체적인 분위기, 헤어/얼굴선/피부톤 인상, 체형 실루엣과 키·몸무게 수치를 모두 자연스럽게 반영하세요.',
    '- 만약 사진이 인물 사진이 아니거나 일부만 보이면, 확인 가능한 정보와 키·몸무게를 중심으로 실용적인 가이드를 제공하세요.',
    '- 컬러 팔레트의 hex 값은 반드시 #RRGGBB 형식의 6자리 유효한 색상 코드로 작성하세요.',
    '- 코디 추천은 정확히 3가지 상황(예: 데일리 캐주얼, 스마트 오피스, 주말·데이트)으로 구체적인 핏·기장·소재까지 제안하세요.',
  ].join('\n')

  const userPrompt = [
    '아래 고객 프로필과 첨부된 사진을 바탕으로 퍼스널 스타일 컨설팅 보고서를 작성해 주세요.',
    `- 키: ${heightCm} cm`,
    `- 몸무게: ${weightKg} kg`,
    `- 참고 BMI: ${bmi}`,
  ].join('\n')

  try {
    const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 2200,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'style_consulting_report',
            strict: true,
            schema: REPORT_JSON_SCHEMA,
          },
        },
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              {
                type: 'image_url',
                image_url: {
                  url: imageDataUrl,
                  detail: 'high',
                },
              },
            ],
          },
        ],
      }),
    })

    const data = (await openAiRes.json()) as OpenAIChatResponse

    if (!openAiRes.ok) {
      const apiError = data.error?.message || `OpenAI API 호출에 실패했습니다 (HTTP ${openAiRes.status}).`
      return jsonResponse({ error: apiError }, openAiRes.status >= 400 && openAiRes.status < 500 ? openAiRes.status : 502)
    }

    const choice = data.choices?.[0]?.message
    if (choice?.refusal) {
      return jsonResponse(
        { error: `분석을 완료할 수 없습니다: ${choice.refusal}` },
        422,
      )
    }

    if (!choice?.content) {
      return jsonResponse({ error: 'OpenAI로부터 유효한 분석 결과를 받지 못했습니다.' }, 502)
    }

    const report: unknown = JSON.parse(choice.content)

    return jsonResponse({
      report,
      meta: {
        model: data.model ?? model,
        generatedAt: new Date().toISOString(),
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : '알 수 없는 서버 오류가 발생했습니다.'
    return jsonResponse(
      { error: `스타일 컨설팅 보고서 생성 중 오류가 발생했습니다: ${message}` },
      500,
    )
  }
}
