export interface RecommendedColor {
  name: string
  hex: string
  reason: string
}

export interface OutfitRecommendation {
  occasion: string
  title: string
  top: string
  bottom: string
  outer: string
  shoesAndAcc: string
  stylingTip: string
}

export interface StyleConsultingReport {
  headline: string
  overallSummary: string
  bodyProportionAnalysis: {
    silhouetteType: string
    strengths: string[]
    balancePoints: string[]
  }
  colorPalette: {
    toneSummary: string
    recommendedColors: RecommendedColor[]
    avoidColors: string[]
  }
  outfitRecommendations: OutfitRecommendation[]
  keyStylingRules: string[]
  shoppingKeywords: string[]
}

export interface StyleReportApiResponse {
  report: StyleConsultingReport
  meta: {
    model: string
    generatedAt: string
  }
}

export interface StyleReportRequestInput {
  photoFile: File
  heightCm: number
  weightKg: number
}
