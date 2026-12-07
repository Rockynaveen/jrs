'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import {
  FilePenLine,
  PenLine,
  ClipboardCheck,
  UserCheck,
  Users,
  CreditCard,
  FileText,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Building2,
  Sparkles,
  Phone,
  Mail,
} from 'lucide-react'
import { getAdmissionProcess } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { AdmissionProcessStepItem } from '@/types/home.types'

const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  formpencil: FilePenLine,
  filepen: FilePenLine,
  filepenline: FilePenLine,
  fileedit: FilePenLine,
  penline: PenLine,
  pencil: PenLine,
  edit: PenLine,
  form: FileText,
  filetext: FileText,
  application: FileText,
  clipboardcheck: ClipboardCheck,
  clipboard: ClipboardCheck,
  test: ClipboardCheck,
  usercheck: UserCheck,
  interview: UserCheck,
  users: Users,
  hr: Users,
  creditcard: CreditCard,
  payment: CreditCard,
  fee: CreditCard,
  calendar: Calendar,
  checkcircle: CheckCircle2,
  check: CheckCircle2,
  graduationcap: GraduationCap,
  building: Building2,
  campus: Building2,
  phone: Phone,
  mail: Mail,
  sparkles: Sparkles,
}

function isImagePath(value: string): boolean {
  const trimmed = value.trim().toLowerCase()
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('uploads/') ||
    /\.(png|jpe?g|webp|svg|gif)$/i.test(trimmed)
  )
}

function StepVisual({
  item,
  isEven,
}: {
  item: AdmissionProcessStepItem
  isEven: boolean
}) {
  const [imgFailed, setImgFailed] = useState(false)
  const resolvedStepImage = resolveBackendImageUrl(
    item.image_url || item.image_path,
    API_BASE_URL,
    ''
  )

  if (resolvedStepImage && !imgFailed) {
    return (
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shadow-xs border border-slate-200/80 bg-slate-50 flex items-center justify-center">
        <img
          src={resolvedStepImage}
          alt={item.title}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 pointer-events-none"
          loading="lazy"
        />
      </div>
    )
  }

  return <DynamicProcessIcon icon={item.icon} isEven={isEven} />
}

function DynamicProcessIcon({ icon, isEven }: { icon?: string | null; isEven: boolean }) {
  const badgeStyle = isEven
    ? 'bg-red-50 border border-red-100 text-[#e31e24]'
    : 'bg-blue-50/80 border border-blue-100 text-[#031c3f]'

  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return (
      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300 ${badgeStyle}`}>
        <Sparkles className="w-7 h-7 stroke-[2]" />
      </div>
    )
  }

  const trimmed = icon.trim()

  // 1. Direct Image URL or upload path
  if (isImagePath(trimmed)) {
    const iconUrl = resolveBackendImageUrl(trimmed, API_BASE_URL, '')
    if (iconUrl) {
      return (
        <img
          src={iconUrl}
          alt=""
          aria-hidden="true"
          className="w-14 h-14 sm:w-16 sm:h-16 max-w-[64px] max-h-[64px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.08)] group-hover:scale-110 transition-transform duration-300 pointer-events-none"
          style={{ width: '64px', height: '64px', maxWidth: '64px', maxHeight: '64px', objectFit: 'contain' }}
          loading="lazy"
        />
      )
    }
  }

  // 2. Icon class names (Bootstrap Icons, FontAwesome, RemixIcon)
  if (
    trimmed.includes(' ') ||
    trimmed.startsWith('bi-') ||
    trimmed.startsWith('fa-') ||
    trimmed.startsWith('ri-')
  ) {
    const fullClass =
      !trimmed.includes(' ') && trimmed.startsWith('bi-')
        ? `bi ${trimmed}`
        : trimmed
    return (
      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300 ${badgeStyle}`}>
        <i className={`${fullClass} text-2xl sm:text-[28px] leading-none`} />
      </div>
    )
  }

  // 3. Lucide icon lookup (e.g. "form-pencil")
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return (
      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300 ${badgeStyle}`}>
        <LucideComp className="w-7 h-7 stroke-[2]" />
      </div>
    )
  }

  // 4. Fallback to Bootstrap icon by name
  return (
    <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300 ${badgeStyle}`}>
      <i className={`bi bi-${trimmed} text-2xl sm:text-[28px] leading-none`} />
    </div>
  )
}

function formatStepNumber(stepNumber?: number | string, fallbackIndex = 0): string {
  const val =
    stepNumber !== undefined && stepNumber !== null && String(stepNumber).trim() !== ''
      ? String(stepNumber).trim()
      : String(fallbackIndex + 1)
  return /^\d$/.test(val) ? val.padStart(2, '0') : val
}

export default function AdmissionsProcess() {
  const [steps, setSteps] = useState<AdmissionProcessStepItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSteps = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getAdmissionProcess()
      setSteps(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load admission process steps:', err)
      setError('Unable to load admission process steps at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSteps()
  }, [fetchSteps])

  const visibleSteps = useMemo(() => {
    return steps
      .filter((item) => item.is_active !== false)
      .sort(
        (a, b) =>
          (a.sort_order ?? Number(a.step_number) ?? a.id ?? 0) -
          (b.sort_order ?? Number(b.step_number) ?? b.id ?? 0)
      )
  }, [steps])

  useEffect(() => {
    if (visibleSteps.length > 0) {
      AOS.refresh()
    }
  }, [visibleSteps])

  return (
    <section id="admission-process" className="py-[50px] bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          {/* Eyebrow: — STEPS OF — */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              STEPS OF
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '52px' }}
            className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[52px] sm:leading-[52px] lg:leading-[52px]"
          >
            Admission <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Process</span>
          </h2>
          <p
            style={{ fontSize: '14px', fontWeight: 400, lineHeight: '20px' }}
            className="text-[#111] text-[14px] font-normal leading-[24px] mt-2.5 max-w-xl mx-auto"
          >
            Follow these simple steps to complete the admission process at JRS.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8 items-stretch animate-pulse"
            aria-busy="true"
            aria-label="Loading admission process steps"
          >
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-6 sm:p-7 flex flex-col items-center text-center"
              >
                <div className="w-10 h-10 rounded-full bg-slate-200 mb-4" />
                <div className="w-16 h-16 rounded-2xl bg-slate-200 mb-4" />
                <div className="h-5 bg-slate-200 rounded w-3/4 mb-3" />
                <div className="w-8 h-[2px] bg-slate-200 my-3" />
                <div className="space-y-2 w-full">
                  <div className="h-3.5 bg-slate-100 rounded w-full" />
                  <div className="h-3.5 bg-slate-100 rounded w-5/6 mx-auto" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div
            className="text-center py-10 px-4 rounded-2xl bg-red-50/70 border border-red-100 max-w-xl mx-auto"
            role="alert"
          >
            <p className="text-sm font-medium text-red-700 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchSteps}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-all duration-200 shadow-sm cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && visibleSteps.length === 0 && (
          <div className="text-center py-10 px-4 rounded-2xl bg-slate-50 border border-slate-200/80 max-w-xl mx-auto">
            <div className="w-11 h-11 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
              <FilePenLine className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-600 font-medium">
              No admission process steps available at this time.
            </p>
          </div>
        )}

        {/* Step Cards Grid: 3 Cards per Row on Large Screens */}
        {!isLoading && !error && visibleSteps.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-8 items-stretch">
            {visibleSteps.map((item, index) => {
              const isEven = index % 2 === 1
              const stepNum = formatStepNumber(item.step_number, index)

              return (
                <div
                  key={item.id ?? index}
                  data-aos="fade-up"
                  data-aos-delay={(index % 3) * 60}
                  className="relative bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1.5 p-6 sm:p-7 pt-6 pb-6 flex flex-col items-center text-center overflow-hidden h-full group"
                >
                  {/* Top-Left Corner Accent Swoop */}
                  <div className="absolute top-0 left-0 w-14 sm:w-16 h-14 sm:h-16 pointer-events-none z-10">
                    <svg
                      viewBox="0 0 56 56"
                      className={`w-full h-full ${isEven ? 'text-[#e31e24]' : 'text-[#031c3f]'}`}
                      fill="currentColor"
                    >
                      <path d="M 0 0 L 46 0 C 38 18, 18 38, 0 46 Z" />
                    </svg>
                  </div>

                  {/* Number Badge at Top Center */}
                  <div
                    className={`w-10 h-10 rounded-full ${
                      isEven ? 'bg-[#e31e24]' : 'bg-[#031c3f]'
                    } text-white text-xs sm:text-sm font-black flex items-center justify-center shadow-xs mb-4 border-2 border-white relative z-10 group-hover:scale-105 transition-transform`}
                  >
                    {stepNum}
                  </div>

                  {/* Step Image / Icon */}
                  <div className="mb-4 flex items-center justify-center h-16 sm:h-20 w-full">
                    <StepVisual item={item} isEven={isEven} />
                  </div>

                  {/* Title */}
                  <h3 className="text-[16px] sm:text-[17px] font-bold text-[#031c3f] leading-snug min-h-[32px] flex items-center justify-center">
                    {item.title}
                  </h3>

                  {/* Accent Divider Dash */}
                  <div
                    className={`w-8 h-[2px] ${
                      isEven ? 'bg-[#e31e24]' : 'bg-[#031c3f]'
                    } rounded-full my-3 mx-auto`}
                  />

                  {/* Description */}
                  <p
                    style={{ fontSize: '14px', fontWeight: 400, lineHeight: '24px' }}
                    className="text-[#111] text-[14px] font-normal leading-[24px] flex-1 whitespace-pre-line"
                  >
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
