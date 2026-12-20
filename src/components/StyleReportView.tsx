import type { StyleConsultingReport } from '../types/report'

interface StyleReportViewProps {
  photoPreviewUrl: string
  heightCm: number
  weightKg: number
  report: StyleConsultingReport
  meta: {
    model: string
    generatedAt: string
  }
  isRegenerating: boolean
  onRegenerate: () => void
  onEdit: () => void
  onReset: () => void
}

function sanitizeHexColor(hex: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim()) ? hex.trim() : '#9b7653'
}

export function StyleReportView({
  photoPreviewUrl,
  heightCm,
  weightKg,
  report,
  meta,
  isRegenerating,
  onRegenerate,
  onEdit,
  onReset,
}: StyleReportViewProps) {
  const heightM = heightCm / 100
  const bmi = (weightKg / (heightM * heightM)).toFixed(1)
  const formattedDate = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(meta.generatedAt))

  return (
    <article className="report-shell" aria-labelledby="report-headline">
      {/* Editorial Report Cover */}
      <section className="card report-cover">
        <div className="report-cover-grid">
          <div className="submitted-photo-wrap">
            <img
              src={photoPreviewUrl}
              alt="분석에 사용된 본인 사진"
              className="submitted-photo"
            />
            <span className="submitted-photo-tag">CONSULTING REPORT</span>
          </div>

          <div className="report-cover-content">
            <div className="report-cover-meta">
              <span className="section-eyebrow">PERSONAL STYLE REPORT</span>
              <span className="report-date">{formattedDate}</span>
            </div>

            <h2 id="report-headline" className="report-headline">
              {report.headline}
            </h2>

            <p className="report-summary">{report.overallSummary}</p>

            <dl className="submitted-stats">
              <div className="stat-item">
                <dt>키</dt>
                <dd>
                  {heightCm}
                  <span>cm</span>
                </dd>
              </div>
              <div className="stat-item">
                <dt>몸무게</dt>
                <dd>
                  {weightKg}
                  <span>kg</span>
                </dd>
              </div>
              <div className="stat-item">
                <dt>실루엣 유형</dt>
                <dd className="stat-text">
                  {report.bodyProportionAnalysis.silhouetteType}
                </dd>
              </div>
            </dl>

            <p className="report-bmi-note">참고 BMI 지수 {bmi} · 분석 모델 {meta.model}</p>
          </div>
        </div>
      </section>

      {/* Body Proportion & Color Palette Grid */}
      <div className="report-two-col">
        <section className="card report-section" aria-labelledby="proportion-title">
          <span className="section-eyebrow">01 · PROPORTION &amp; FIT</span>
          <h3 id="proportion-title" className="report-section-title">
            체형 &amp; 비율 분석
          </h3>

          <div className="analysis-group">
            <h4 className="analysis-subtitle">돋보이는 강점</h4>
            <ul className="report-list">
              {report.bodyProportionAnalysis.strengths.map((item, idx) => (
                <li key={`strength-${idx}`}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="analysis-group">
            <h4 className="analysis-subtitle">밸런스 &amp; 핏 보완 포인트</h4>
            <ul className="report-list">
              {report.bodyProportionAnalysis.balancePoints.map((item, idx) => (
                <li key={`balance-${idx}`}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card report-section" aria-labelledby="palette-title">
          <span className="section-eyebrow">02 · COLOR PALETTE</span>
          <h3 id="palette-title" className="report-section-title">
            추천 컬러 팔레트
          </h3>
          <p className="report-section-desc">{report.colorPalette.toneSummary}</p>

          <div className="swatch-grid">
            {report.colorPalette.recommendedColors.map((color, idx) => {
              const safeHex = sanitizeHexColor(color.hex)
              return (
                <div key={`color-${idx}`} className="swatch-card">
                  <span
                    className="swatch-chip"
                    style={{ backgroundColor: safeHex }}
                    aria-hidden="true"
                  />
                  <div className="swatch-info">
                    <div className="swatch-header">
                      <strong className="swatch-name">{color.name}</strong>
                      <code className="swatch-hex">{safeHex.toUpperCase()}</code>
                    </div>
                    <p className="swatch-reason">{color.reason}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {report.colorPalette.avoidColors.length > 0 && (
            <div className="avoid-colors">
              <span className="avoid-label">주의할 컬러</span>
              <div className="keyword-chips">
                {report.colorPalette.avoidColors.map((c, idx) => (
                  <span key={`avoid-${idx}`} className="avoid-chip">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Outfit Recommendations */}
      <section className="card report-section" aria-labelledby="outfits-title">
        <span className="section-eyebrow">03 · CURATED LOOKBOOK</span>
        <h3 id="outfits-title" className="report-section-title">
          상황별 맞춤 코디 추천
        </h3>

        <div className="outfit-grid">
          {report.outfitRecommendations.map((outfit, idx) => (
            <div key={`outfit-${idx}`} className="outfit-card">
              <div className="outfit-card-head">
                <span className="fit-badge">{outfit.occasion}</span>
                <h4 className="outfit-title">{outfit.title}</h4>
              </div>

              <dl className="outfit-items">
                <div>
                  <dt>상의</dt>
                  <dd>{outfit.top}</dd>
                </div>
                <div>
                  <dt>하의</dt>
                  <dd>{outfit.bottom}</dd>
                </div>
                <div>
                  <dt>아우터</dt>
                  <dd>{outfit.outer}</dd>
                </div>
                <div>
                  <dt>슈즈 · ACC</dt>
                  <dd>{outfit.shoesAndAcc}</dd>
                </div>
              </dl>

              <p className="outfit-tip">
                <strong>Stylist Tip</strong> {outfit.stylingTip}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Styling Rules & Shopping Keywords */}
      <div className="report-two-col">
        <section className="card report-section" aria-labelledby="rules-title">
          <span className="section-eyebrow">04 · STYLING RULES</span>
          <h3 id="rules-title" className="report-section-title">
            핵심 스타일링 원칙
          </h3>
          <ol className="report-numbered-list">
            {report.keyStylingRules.map((rule, idx) => (
              <li key={`rule-${idx}`}>{rule}</li>
            ))}
          </ol>
        </section>

        <section className="card report-section" aria-labelledby="keywords-title">
          <span className="section-eyebrow">05 · SHOPPING KEYWORDS</span>
          <h3 id="keywords-title" className="report-section-title">
            추천 쇼핑 검색 키워드
          </h3>
          <p className="report-section-desc">
            온라인 스토어에서 아래 키워드로 검색하면 체형과 무드에 잘 맞는 아이템을 빠르게 찾을 수 있습니다.
          </p>
          <div className="keyword-chips keyword-chips-lg">
            {report.shoppingKeywords.map((keyword, idx) => (
              <span key={`kw-${idx}`} className="keyword-chip">
                #{keyword}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Report Actions */}
      <div className="report-actions no-print">
        <button
          type="button"
          className="btn-primary"
          onClick={() => window.print()}
        >
          보고서 인쇄 / PDF 저장
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onRegenerate}
          disabled={isRegenerating}
        >
          {isRegenerating ? '다시 분석 중...' : '다시 분석하기'}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onEdit}
          disabled={isRegenerating}
        >
          프로필 수정하기
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onReset}
          disabled={isRegenerating}
        >
          새로 입력하기
        </button>
      </div>
    </article>
  )
}
