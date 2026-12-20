import { useEffect, useRef, useState } from 'react'
import { BodyMetricsForm } from './components/BodyMetricsForm'
import { PhotoUploadCard } from './components/PhotoUploadCard'
import { StyleReportView } from './components/StyleReportView'
import { requestStyleConsultingReport } from './services/styleReportApi'
import {
  HEIGHT_MAX,
  HEIGHT_MIN,
  WEIGHT_MAX,
  WEIGHT_MIN,
  isHeightValid,
  isWeightValid,
  parseMetric,
  type ProfileErrors,
  type StylistProfile,
} from './types/profile'
import type { StyleReportApiResponse } from './types/report'
import './App.css'

const INITIAL_PROFILE: StylistProfile = {
  photoFile: null,
  photoPreviewUrl: null,
  heightCm: '',
  weightKg: '',
}

function App() {
  const [profile, setProfile] = useState<StylistProfile>(INITIAL_PROFILE)
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [reportData, setReportData] = useState<StyleReportApiResponse | null>(null)

  const previewUrlRef = useRef<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  const updatePreviewUrl = (nextUrl: string | null) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }
    previewUrlRef.current = nextUrl
  }

  const handlePhotoSelect = (file: File) => {
    const objectUrl = URL.createObjectURL(file)
    updatePreviewUrl(objectUrl)
    setProfile((prev) => ({
      ...prev,
      photoFile: file,
      photoPreviewUrl: objectUrl,
    }))
    setErrors((prev) => ({ ...prev, photo: undefined }))
    setApiError(null)
  }

  const handlePhotoRemove = () => {
    updatePreviewUrl(null)
    setProfile((prev) => ({
      ...prev,
      photoFile: null,
      photoPreviewUrl: null,
    }))
    setApiError(null)
  }

  const handlePhotoError = (message: string) => {
    setErrors((prev) => ({ ...prev, photo: message }))
  }

  const handleHeightChange = (value: string) => {
    setProfile((prev) => ({ ...prev, heightCm: value }))
    setErrors((prev) => ({ ...prev, heightCm: undefined }))
    setApiError(null)
  }

  const handleWeightChange = (value: string) => {
    setProfile((prev) => ({ ...prev, weightKg: value }))
    setErrors((prev) => ({ ...prev, weightKg: undefined }))
    setApiError(null)
  }

  const runConsultingAnalysis = async () => {
    const heightNum = parseMetric(profile.heightCm)
    const weightNum = parseMetric(profile.weightKg)

    if (!profile.photoFile || heightNum === null || weightNum === null) {
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsAnalyzing(true)
    setApiError(null)

    try {
      const response = await requestStyleConsultingReport(
        {
          photoFile: profile.photoFile,
          heightCm: heightNum,
          weightKg: weightNum,
        },
        controller.signal,
      )
      setReportData(response)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      const message =
        err instanceof Error
          ? err.message
          : '스타일 컨설팅 보고서를 생성하지 못했습니다.'
      setApiError(message)
      setReportData(null)
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
        setIsAnalyzing(false)
      }
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const nextErrors: ProfileErrors = {}

    if (!profile.photoFile || !profile.photoPreviewUrl) {
      nextErrors.photo = '스타일 분석을 위해 본인 사진을 등록해 주세요.'
    }

    if (!isHeightValid(profile.heightCm)) {
      nextErrors.heightCm = `키는 ${HEIGHT_MIN}cm ~ ${HEIGHT_MAX}cm 사이의 숫자로 입력해 주세요.`
    }

    if (!isWeightValid(profile.weightKg)) {
      nextErrors.weightKg = `몸무게는 ${WEIGHT_MIN}kg ~ ${WEIGHT_MAX}kg 사이의 숫자로 입력해 주세요.`
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    void runConsultingAnalysis()
  }

  const handleEdit = () => {
    abortRef.current?.abort()
    setIsAnalyzing(false)
    setReportData(null)
    setApiError(null)
  }

  const handleReset = () => {
    abortRef.current?.abort()
    updatePreviewUrl(null)
    setProfile(INITIAL_PROFILE)
    setErrors({})
    setApiError(null)
    setIsAnalyzing(false)
    setReportData(null)
  }

  const submittedHeight = parseMetric(profile.heightCm)
  const submittedWeight = parseMetric(profile.weightKg)
  const hasReport = Boolean(
    reportData &&
      profile.photoPreviewUrl &&
      submittedHeight !== null &&
      submittedWeight !== null,
  )

  return (
    <div className="stylist-app">
      <header className="top-bar no-print">
        <div className="top-bar-inner">
          <div className="brand">
            <span className="brand-wordmark">ATELIER</span>
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-tagline">Personal Stylist</span>
          </div>

          <nav className="step-indicator" aria-label="진행 단계">
            <span className={`step-pill ${!hasReport && !isAnalyzing ? 'is-active' : 'is-complete'}`}>
              <span className="step-num">01</span> 프로필 입력
            </span>
            <span className="step-line" aria-hidden="true" />
            <span className={`step-pill ${isAnalyzing ? 'is-active' : hasReport ? 'is-complete' : ''}`}>
              <span className="step-num">02</span> AI 분석
            </span>
            <span className="step-line" aria-hidden="true" />
            <span className={`step-pill ${hasReport ? 'is-active' : ''}`}>
              <span className="step-num">03</span> 컨설팅 보고서
            </span>
          </nav>
        </div>
      </header>

      <main className="main-container">
        {!hasReport && (
          <header className="hero-header">
            <p className="hero-kicker">CURATED FOR YOUR SILHOUETTE</p>
            <h1 className="hero-title">나만의 퍼스널 스타일링 시작하기</h1>
            <p className="hero-subtitle">
              본인 사진과 키·몸무게를 입력하면 AI 스타일리스트가 체형 비율·컬러 팔레트·맞춤 코디 보고서를 작성해 드립니다.
            </p>
          </header>
        )}

        {isAnalyzing && !reportData ? (
          <section className="card analyzing-card" aria-live="polite">
            <div className="analyzing-spinner" aria-hidden="true" />
            <span className="section-eyebrow">ANALYZING SILHOUETTE &amp; TONE</span>
            <h2 className="analyzing-title">
              퍼스널 스타일 컨설팅 보고서를 작성하고 있습니다
            </h2>
            <p className="analyzing-desc">
              업로드하신 사진의 분위기와 입력하신 체형 수치({profile.heightCm} cm · {profile.weightKg} kg)를 종합해 컬러 팔레트와 상황별 코디를 구성 중입니다. 약 10~20초 정도 소요됩니다.
            </p>
            <button type="button" className="btn-secondary analyzing-cancel" onClick={handleEdit}>
              분석 취소
            </button>
          </section>
        ) : hasReport &&
          reportData &&
          profile.photoPreviewUrl &&
          submittedHeight !== null &&
          submittedWeight !== null ? (
          <StyleReportView
            photoPreviewUrl={profile.photoPreviewUrl}
            heightCm={submittedHeight}
            weightKg={submittedWeight}
            report={reportData.report}
            meta={reportData.meta}
            isRegenerating={isAnalyzing}
            onRegenerate={() => void runConsultingAnalysis()}
            onEdit={handleEdit}
            onReset={handleReset}
          />
        ) : (
          <div className="intake-grid">
            <PhotoUploadCard
              photoFile={profile.photoFile}
              photoPreviewUrl={profile.photoPreviewUrl}
              error={errors.photo}
              onPhotoSelect={handlePhotoSelect}
              onPhotoRemove={handlePhotoRemove}
              onPhotoError={handlePhotoError}
            />
            <BodyMetricsForm
              heightCm={profile.heightCm}
              weightKg={profile.weightKg}
              hasPhoto={Boolean(profile.photoFile)}
              errors={errors}
              apiError={apiError}
              isSubmitting={isAnalyzing}
              onHeightChange={handleHeightChange}
              onWeightChange={handleWeightChange}
              onSubmit={handleSubmit}
            />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
