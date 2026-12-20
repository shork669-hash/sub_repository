import { useRef, useState } from 'react'
import { MAX_PHOTO_SIZE_MB } from '../types/profile'

interface PhotoUploadCardProps {
  photoFile: File | null
  photoPreviewUrl: string | null
  error?: string
  onPhotoSelect: (file: File) => void
  onPhotoRemove: () => void
  onPhotoError: (message: string) => void
}

const PHOTO_TIPS = [
  '정면 전신 또는 상반신 사진',
  '밝은 자연광 · 단색 배경 권장',
  '체형 라인이 드러나는 일상복',
]

export function PhotoUploadCard({
  photoFile,
  photoPreviewUrl,
  error,
  onPhotoSelect,
  onPhotoRemove,
  onPhotoError,
}: PhotoUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const validateAndSelect = (file: File | undefined) => {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      onPhotoError('JPG, PNG, WEBP 형식의 이미지 파일만 업로드할 수 있습니다.')
      return
    }

    const maxBytes = MAX_PHOTO_SIZE_MB * 1024 * 1024
    if (file.size > maxBytes) {
      onPhotoError(`사진 용량은 최대 ${MAX_PHOTO_SIZE_MB}MB 이하로 선택해 주세요.`)
      return
    }

    onPhotoSelect(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    validateAndSelect(file)
    e.target.value = ''
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    validateAndSelect(file)
  }

  const openFilePicker = () => {
    inputRef.current?.click()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openFilePicker()
    }
  }

  const formattedSize = photoFile
    ? `${(photoFile.size / (1024 * 1024)).toFixed(2)} MB`
    : ''

  return (
    <section className="card photo-card" aria-labelledby="photo-section-title">
      <div className="card-header">
        <span className="section-eyebrow">STEP 01 · PHOTOGRAPH</span>
        <h2 id="photo-section-title" className="card-title">
          본인 사진 등록
        </h2>
        <p className="card-description">
          퍼스널 컬러와 전체 실루엣 분석을 위해 최근 본인 사진을 올려주세요.
        </p>
      </div>

      <input
        ref={inputRef}
        id="stylist-photo-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/*"
        className="sr-only"
        onChange={handleFileChange}
      />

      {photoPreviewUrl ? (
        <div
          className={`photo-preview-frame ${isDragging ? 'is-dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <img
            src={photoPreviewUrl}
            alt="업로드된 본인 사진 미리보기"
            className="photo-preview-image"
          />

          <div className="photo-preview-top">
            <span className="photo-status-pill">
              <span className="status-dot" aria-hidden="true" />
              사진 등록 완료
            </span>
          </div>

          <div className="photo-preview-overlay">
            <div className="photo-meta">
              <span className="photo-filename" title={photoFile?.name}>
                {photoFile?.name}
              </span>
              <span className="photo-filesize">{formattedSize}</span>
            </div>
            <div className="photo-actions">
              <button
                type="button"
                className="btn-glass"
                onClick={openFilePicker}
              >
                사진 변경
              </button>
              <button
                type="button"
                className="btn-glass btn-glass-danger"
                onClick={onPhotoRemove}
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          aria-label="본인 사진 업로드. 클릭하거나 이미지 파일을 드래그해서 올려주세요."
          className={`photo-dropzone ${isDragging ? 'is-dragging' : ''} ${error ? 'has-error' : ''}`}
          onClick={openFilePicker}
          onKeyDown={handleKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="dropzone-icon" aria-hidden="true">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </div>
          <p className="dropzone-title">
            {isDragging
              ? '여기에 사진을 놓아주세요'
              : '사진을 드래그하거나 클릭하여 업로드'}
          </p>
          <p className="dropzone-subtitle">
            JPG, PNG, WEBP · 최대 {MAX_PHOTO_SIZE_MB}MB
          </p>
          <span className="dropzone-cta">파일 선택하기</span>
        </div>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <div className="photo-guide">
        <span className="photo-guide-label">촬영 가이드</span>
        <ul className="photo-tips">
          {PHOTO_TIPS.map((tip) => (
            <li key={tip} className="photo-tip-item">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
