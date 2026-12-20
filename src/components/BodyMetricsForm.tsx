import {
  HEIGHT_MAX,
  HEIGHT_MIN,
  WEIGHT_MAX,
  WEIGHT_MIN,
  getFitReference,
  isHeightValid,
  isWeightValid,
  parseMetric,
  type ProfileErrors,
} from '../types/profile'

interface BodyMetricsFormProps {
  heightCm: string
  weightKg: string
  hasPhoto: boolean
  errors: ProfileErrors
  apiError?: string | null
  isSubmitting?: boolean
  onHeightChange: (value: string) => void
  onWeightChange: (value: string) => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function BodyMetricsForm({
  heightCm,
  weightKg,
  hasPhoto,
  errors,
  apiError,
  isSubmitting = false,
  onHeightChange,
  onWeightChange,
  onSubmit,
}: BodyMetricsFormProps) {
  const parsedHeight = parseMetric(heightCm)
  const parsedWeight = parseMetric(weightKg)

  const heightOk = isHeightValid(heightCm)
  const weightOk = isWeightValid(weightKg)

  const sliderHeight = clamp(parsedHeight ?? 170, HEIGHT_MIN, HEIGHT_MAX)
  const sliderWeight = clamp(parsedWeight ?? 62, WEIGHT_MIN, WEIGHT_MAX)

  const fitReference =
    heightOk && weightOk && parsedHeight !== null && parsedWeight !== null
      ? getFitReference(parsedHeight, parsedWeight)
      : null

  const completedCount =
    (hasPhoto ? 1 : 0) + (heightOk ? 1 : 0) + (weightOk ? 1 : 0)

  const handleNumericInput =
    (setter: (value: string) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value
      // Allow empty string or positive numbers with up to 1 decimal place
      if (next === '' || /^\d{0,3}(\.\d?)?$/.test(next)) {
        setter(next)
      }
    }

  return (
    <section className="card metrics-card" aria-labelledby="metrics-section-title">
      <div className="card-header">
        <span className="section-eyebrow">STEP 02 · MEASUREMENTS</span>
        <h2 id="metrics-section-title" className="card-title">
          신체 정보 입력
        </h2>
        <p className="card-description">
          어깨선, 기장, 실루엣 밸런스를 정교하게 맞추기 위해 키와 몸무게를 입력해 주세요.
        </p>
      </div>

      <form className="metrics-form" onSubmit={onSubmit} noValidate>
        {/* Height Field */}
        <div className="metric-field">
          <div className="metric-label-row">
            <label htmlFor="height-input" className="metric-label">
              키 <span className="metric-label-en">Height</span>
            </label>
            <span className="metric-range-hint">
              {HEIGHT_MIN}–{HEIGHT_MAX} cm
            </span>
          </div>

          <div className={`metric-input-box ${errors.heightCm ? 'has-error' : ''}`}>
            <input
              id="height-input"
              type="text"
              inputMode="decimal"
              placeholder="예: 172"
              value={heightCm}
              disabled={isSubmitting}
              onChange={handleNumericInput(onHeightChange)}
              aria-invalid={Boolean(errors.heightCm)}
              aria-describedby={errors.heightCm ? 'height-error' : undefined}
              className="metric-input"
            />
            <span className="metric-unit">cm</span>
          </div>

          <input
            type="range"
            aria-label="키 조절 슬라이더"
            min={HEIGHT_MIN}
            max={HEIGHT_MAX}
            step={1}
            value={sliderHeight}
            disabled={isSubmitting}
            onChange={(e) => onHeightChange(e.target.value)}
            className="metric-slider"
          />

          {errors.heightCm && (
            <p id="height-error" className="field-error" role="alert">
              {errors.heightCm}
            </p>
          )}
        </div>

        {/* Weight Field */}
        <div className="metric-field">
          <div className="metric-label-row">
            <label htmlFor="weight-input" className="metric-label">
              몸무게 <span className="metric-label-en">Weight</span>
            </label>
            <span className="metric-range-hint">
              {WEIGHT_MIN}–{WEIGHT_MAX} kg
            </span>
          </div>

          <div className={`metric-input-box ${errors.weightKg ? 'has-error' : ''}`}>
            <input
              id="weight-input"
              type="text"
              inputMode="decimal"
              placeholder="예: 64"
              value={weightKg}
              disabled={isSubmitting}
              onChange={handleNumericInput(onWeightChange)}
              aria-invalid={Boolean(errors.weightKg)}
              aria-describedby={errors.weightKg ? 'weight-error' : undefined}
              className="metric-input"
            />
            <span className="metric-unit">kg</span>
          </div>

          <input
            type="range"
            aria-label="몸무게 조절 슬라이더"
            min={WEIGHT_MIN}
            max={WEIGHT_MAX}
            step={0.5}
            value={sliderWeight}
            disabled={isSubmitting}
            onChange={(e) => onWeightChange(e.target.value)}
            className="metric-slider"
          />

          {errors.weightKg && (
            <p id="weight-error" className="field-error" role="alert">
              {errors.weightKg}
            </p>
          )}
        </div>

        {/* Live Fit Reference Preview */}
        <div className={`fit-preview ${fitReference ? 'is-ready' : ''}`}>
          {fitReference ? (
            <>
              <div className="fit-preview-top">
                <span className="fit-badge">{fitReference.silhouetteLabel}</span>
                <span className="fit-metrics-inline">
                  {parsedHeight} cm · {parsedWeight} kg · BMI {fitReference.bmi}
                </span>
              </div>
              <p className="fit-hint">{fitReference.stylingHint}</p>
            </>
          ) : (
            <p className="fit-placeholder">
              키와 몸무게를 입력하면 기본 실루엣 가이드를 미리 확인할 수 있습니다.
            </p>
          )}
        </div>

        {apiError && (
          <div className="api-error-banner" role="alert">
            <strong>컨설팅 보고서 생성 오류</strong>
            <p>{apiError}</p>
          </div>
        )}

        {/* Checklist & Submit */}
        <div className="form-footer">
          <div className="readiness-row" aria-live="polite">
            <span className="readiness-label">입력 진행률</span>
            <div className="readiness-chips">
              <span className={`readiness-chip ${hasPhoto ? 'is-done' : ''}`}>
                사진
              </span>
              <span className={`readiness-chip ${heightOk ? 'is-done' : ''}`}>
                키
              </span>
              <span className={`readiness-chip ${weightOk ? 'is-done' : ''}`}>
                몸무게
              </span>
            </div>
            <span className="readiness-count">{completedCount}/3</span>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>AI 스타일 컨설팅 보고서 생성 중...</span>
              </>
            ) : (
              <>
                <span>AI 스타일 컨설팅 받기</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </>
            )}
          </button>

          <p className="privacy-note">
            입력하신 사진과 신체 정보는 스타일 추천 분석에만 활용되며 별도로 저장되지 않습니다.
          </p>
        </div>
      </form>
    </section>
  )
}
