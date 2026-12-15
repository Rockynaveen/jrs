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

type ProcessIconKind = 'officer' | 'form' | 'register' | 'test' | 'interview' | 'fee'

function getProcessIconKind(
  item: AdmissionProcessStepItem,
  index: number
): ProcessIconKind | null {
  const title = (item.title || '').toLowerCase()
  if (title.includes('officer') || title.includes('guidance')) return 'officer'
  if (title.includes('procure') || title.includes('application form') || title.includes('download')) {
    return 'form'
  }
  if (title.includes('register')) return 'register'
  if (title.includes('test') || title.includes('exam') || title.includes('assessment')) return 'test'
  if (title.includes('interview')) return 'interview'
  if (title.includes('fee') || title.includes('pay')) return 'fee'

  const stepNum = Number(item.step_number) || index + 1
  const byNumber: Record<number, ProcessIconKind> = {
    1: 'officer',
    2: 'form',
    3: 'register',
    4: 'test',
    5: 'interview',
    6: 'fee',
  }
  return byNumber[stepNum] ?? null
}

function ProcessStepSvg({ kind }: { kind: ProcessIconKind }) {
  switch (kind) {
    case 'officer':
      return (
        <svg viewBox="0 0 80 80" className="w-[76px] h-[76px]" fill="none" aria-hidden="true">
          {/* Flag on roof */}
          <path d="M40 12V22" stroke="#031c3f" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M40 13H52L49.5 16.5L52 20H40V13Z" fill="#c81e24" />
          {/* Side wings */}
          <rect x="12" y="38" width="16" height="24" rx="1.5" fill="#dceaf8" stroke="#031c3f" strokeWidth="2" />
          <rect x="52" y="38" width="16" height="24" rx="1.5" fill="#dceaf8" stroke="#031c3f" strokeWidth="2" />
          {/* Wing windows */}
          <rect x="16" y="43" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="21.5" y="43" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="16" y="51" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="21.5" y="51" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="55" y="43" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="60.5" y="43" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="55" y="51" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          <rect x="60.5" y="51" width="3.5" height="4.5" rx="0.5" fill="#031c3f" />
          {/* Center building & pediment */}
          <rect x="28" y="32" width="24" height="30" fill="#ffffff" stroke="#031c3f" strokeWidth="2.2" />
          <path d="M25 32L40 21L55 32H25Z" fill="#031c3f" />
          <circle cx="40" cy="39" r="4" fill="#dceaf8" stroke="#031c3f" strokeWidth="1.8" />
          <path d="M40 37.2V39.2L41.5 40.2" stroke="#c81e24" strokeWidth="1.4" strokeLinecap="round" />
          {/* Entrance arch */}
          <path d="M35 62V52C35 49.2 37.2 47 40 47C42.8 47 45 49.2 45 52V62H35Z" fill="#031c3f" />
          {/* Ground line */}
          <path d="M9 62H71" stroke="#031c3f" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )

    case 'form':
      return (
        <svg viewBox="0 0 80 80" className="w-[76px] h-[76px]" fill="none" aria-hidden="true">
          {/* Clipboard */}
          <rect x="16" y="18" width="36" height="46" rx="4" fill="#ffffff" stroke="#031c3f" strokeWidth="2.6" />
          <rect x="27" y="12" width="14" height="9" rx="2.5" fill="#dceaf8" stroke="#031c3f" strokeWidth="2.4" />
          {/* Crimson Checkmarks */}
          <path d="M23 31L26 34L31 28.5" stroke="#c81e24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 41L26 44L31 38.5" stroke="#c81e24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 51L26 54L31 48.5" stroke="#c81e24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Lines */}
          <path d="M35 32H45M35 42H45M35 52H42" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" />
          {/* Crimson Pencil */}
          <path d="M60 28L66 34L51 59L44 61L46 54L60 28Z" fill="#c81e24" stroke="#031c3f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M58 32L63.5 37.5" stroke="#ffffff" strokeWidth="2" />
        </svg>
      )

    case 'register':
      return (
        <svg viewBox="0 0 80 80" className="w-[76px] h-[76px]" fill="none" aria-hidden="true">
          {/* Laptop Screen */}
          <rect x="14" y="18" width="48" height="34" rx="3.5" fill="#dceaf8" stroke="#031c3f" strokeWidth="2.4" />
          <rect x="19" y="23" width="38" height="24" rx="1.5" fill="#ffffff" />
          {/* Laptop Base */}
          <path d="M8 54H68L64 60H12L8 54Z" fill="#031c3f" />
          {/* User Profile Avatar inside Screen */}
          <circle cx="38" cy="33" r="8" fill="#dceaf8" stroke="#031c3f" strokeWidth="1.8" />
          <circle cx="38" cy="30.5" r="2.7" fill="#031c3f" />
          <path d="M33.2 38.2C34 35.8 35.8 34.8 38 34.8C40.2 34.8 42 35.8 42.8 38.2" fill="#031c3f" />
          {/* Lines below avatar */}
          <path d="M30 44H46" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
          {/* Crimson Plus Badge */}
          <circle cx="57" cy="46" r="10" fill="#c81e24" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M57 41.5V50.5M52.5 46H61.5" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )

    case 'test':
      return (
        <svg viewBox="0 0 80 80" className="w-[76px] h-[76px]" fill="none" aria-hidden="true">
          {/* Test Paper */}
          <rect x="16" y="14" width="40" height="50" rx="4" fill="#ffffff" stroke="#031c3f" strokeWidth="2.5" />
          <text
            x="36"
            y="28"
            textAnchor="middle"
            fill="#031c3f"
            fontSize="10"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            TEST
          </text>
          {/* Checkboxes + lines */}
          <rect x="22" y="34" width="6" height="6" rx="1" stroke="#031c3f" strokeWidth="1.8" />
          <path d="M23.5 37L25 38.5L27.5 35.5" stroke="#c81e24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 37H48" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />

          <rect x="22" y="44" width="6" height="6" rx="1" stroke="#031c3f" strokeWidth="1.8" />
          <path d="M23.5 47L25 48.5L27.5 45.5" stroke="#c81e24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 47H46" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />

          <rect x="22" y="54" width="6" height="6" rx="1" stroke="#031c3f" strokeWidth="1.8" />
          <path d="M32 57H43" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />

          {/* Gold & Crimson Pencil */}
          <path d="M62 29L68 34L52 60L45 62L47 55L62 29Z" fill="#f59e0b" stroke="#031c3f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M60 32L66 37" stroke="#c81e24" strokeWidth="4" />
        </svg>
      )

    case 'interview':
      return (
        <svg viewBox="0 0 80 80" className="w-[76px] h-[76px]" fill="none" aria-hidden="true">
          {/* Crimson Speech Bubble */}
          <path
            d="M27 21C27 16.5 33 13 40 13C47 13 53 16.5 53 21C53 25.5 47 29 40 29C37.8 29 35.7 28.6 33.9 27.9L29 30.5L30.2 26C28.2 24.6 27 22.9 27 21Z"
            fill="#ffffff"
            stroke="#c81e24"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="35.5" cy="21" r="1.5" fill="#c81e24" />
          <circle cx="40" cy="21" r="1.5" fill="#c81e24" />
          <circle cx="44.5" cy="21" r="1.5" fill="#c81e24" />
          {/* Left Interviewer Silhouette */}
          <circle cx="24" cy="40" r="7.5" fill="#031c3f" />
          <path d="M11 63C11 54.5 16.8 49 24 49C31.2 49 37 54.5 37 63H11Z" fill="#1e40af" />
          {/* Right Candidate in Suit & Crimson Tie */}
          <circle cx="55" cy="41" r="6.5" fill="#ffffff" stroke="#031c3f" strokeWidth="2.2" />
          <path d="M48 39C49 34 59 34 61.5 39" fill="#031c3f" />
          <path d="M43 63C43 54.5 48.2 49.5 55 49.5C61.8 49.5 67 54.5 67 63H43Z" fill="#031c3f" />
          <path d="M52 50L55 58L58 50H52Z" fill="#ffffff" />
          <path d="M55 51L56.5 56L55 59L53.5 56L55 51Z" fill="#c81e24" />
        </svg>
      )

    case 'fee':
      return (
        <svg viewBox="0 0 80 80" className="w-[76px] h-[76px]" fill="none" aria-hidden="true">
          {/* Back Card */}
          <rect
            x="16"
            y="24"
            width="38"
            height="24"
            rx="3.5"
            transform="rotate(-14 16 24)"
            fill="#1d4ed8"
            stroke="#031c3f"
            strokeWidth="2"
          />
          {/* Front Card */}
          <rect
            x="12"
            y="34"
            width="40"
            height="25"
            rx="3.5"
            transform="rotate(-14 12 34)"
            fill="#031c3f"
            stroke="#031c3f"
            strokeWidth="2"
          />
          <path d="M15 41L50 32" stroke="#60a5fa" strokeWidth="3.5" />
          <rect x="19" y="46" width="8" height="5.5" rx="1" transform="rotate(-14 19 46)" fill="#fbbf24" />
          {/* Gold Stacked Coins */}
          <ellipse cx="56" cy="41" rx="9.5" ry="3.8" fill="#fcd34d" stroke="#b45309" strokeWidth="1.8" />
          <path d="M46.5 41V47C46.5 49.1 50.8 50.8 56 50.8C61.2 50.8 65.5 49.1 65.5 47V41" fill="#fbbf24" stroke="#b45309" strokeWidth="1.8" />
          <path d="M46.5 47V53C46.5 55.1 50.8 56.8 56 56.8C61.2 56.8 65.5 55.1 65.5 53V47" fill="#f59e0b" stroke="#b45309" strokeWidth="1.8" />
          <path d="M46.5 53V59C46.5 61.1 50.8 62.8 56 62.8C61.2 62.8 65.5 61.1 65.5 59V53" fill="#fbbf24" stroke="#b45309" strokeWidth="1.8" />
          <ellipse cx="56" cy="41" rx="9.5" ry="3.8" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
          {/* Secondary front coin stack */}
          <ellipse cx="44" cy="52" rx="8" ry="3.2" fill="#fcd34d" stroke="#b45309" strokeWidth="1.8" />
          <path d="M36 52V57C36 58.8 39.6 60.2 44 60.2C48.4 60.2 52 58.8 52 57V52" fill="#f59e0b" stroke="#b45309" strokeWidth="1.8" />
          <path d="M36 57V62C36 63.8 39.6 65.2 44 65.2C48.4 65.2 52 63.8 52 62V57" fill="#fbbf24" stroke="#b45309" strokeWidth="1.8" />
          <ellipse cx="44" cy="52" rx="8" ry="3.2" fill="#fde68a" stroke="#b45309" strokeWidth="1.8" />
        </svg>
      )
  }
}

function StepVisual({
  item,
  index,
}: {
  item: AdmissionProcessStepItem
  index: number
}) {
  const iconKind = getProcessIconKind(item, index)

  if (iconKind) {
    return (
      <div className="w-[76px] h-[76px] sm:w-[84px] sm:h-[84px] flex items-center justify-center shrink-0 mt-4 group-hover:scale-105 transition-transform duration-300">
        <ProcessStepSvg kind={iconKind} />
      </div>
    )
  }

  return <DynamicProcessIcon icon={item.icon} />
}

function DynamicProcessIcon({ icon }: { icon?: string | null }) {
  const fallbackClass =
    'w-[76px] h-[76px] sm:w-[84px] sm:h-[84px] rounded-2xl bg-white/80 border border-slate-200/70 flex items-center justify-center text-[#031c3f] shrink-0 mt-4 group-hover:scale-105 transition-transform duration-300'

  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return (
      <div className={fallbackClass}>
        <Sparkles className="w-8 h-8 stroke-[1.75] text-[#031c3f]" />
      </div>
    )
  }

  const trimmed = icon.trim()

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
      <div className={fallbackClass}>
        <i className={`${fullClass} text-[32px] leading-none text-[#031c3f]`} />
      </div>
    )
  }

  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return (
      <div className={fallbackClass}>
        <LucideComp className="w-8 h-8 stroke-[1.75] text-[#031c3f]" />
      </div>
    )
  }

  return (
    <div className={fallbackClass}>
      <i className={`bi bi-${trimmed} text-[32px] leading-none text-[#031c3f]`} />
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
    <section
      id="admission-process"
      className="py-12 sm:py-16 bg-gradient-to-b from-[#f8fbff] via-white to-[#f8fbff] relative overflow-hidden"
    >
      {/* Ambient Blurred Glow Orbs Behind Glass Cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-24 left-[8%] w-72 h-72 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-72 rounded-full bg-rose-200/25 blur-3xl" />
        <div className="absolute bottom-16 right-[10%] w-80 h-72 rounded-full bg-blue-200/35 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          {/* Top Decorative Line with Graduation Cap */}
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="w-12 sm:w-16 h-[1px] bg-[#c81e24]/65" />
            <GraduationCap className="w-6 h-6 text-[#c81e24] stroke-[2]" />
            <span className="w-12 sm:w-16 h-[1px] bg-[#c81e24]/65" />
          </div>

          <h2
            style={{ lineHeight: '52px' }}
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#031c3f] tracking-tight leading-[52px]"
          >
            Admission <span className="text-[#c81e24]" style={{ lineHeight: 'inherit' }}>Process</span>
          </h2>

          <p className="text-[#334155] text-[14px] sm:text-[15.5px] font-normal mt-1.5 m-0">
            A simple and transparent process to join our school
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 animate-pulse"
            aria-busy="true"
            aria-label="Loading admission process steps"
          >
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="relative bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-200/60 shadow-none p-6 flex items-center gap-4 min-h-[164px]"
              >
                <div className="w-20 h-20 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-5/6" />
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
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#c81e24] hover:bg-[#a9181d] rounded-full transition-all duration-200 shadow-sm cursor-pointer"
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

        {/* 3-Column Alternating Navy / Crimson Step Cards Grid */}
        {!isLoading && !error && visibleSteps.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {visibleSteps.map((item, index) => {
              const isCrimson = index % 2 === 1
              const stepNum = formatStepNumber(item.step_number, index)

              return (
                <div
                  key={item.id ?? index}
                  data-aos="fade-up"
                  data-aos-delay={(index % 3) * 60}
                  style={{
                    WebkitBackdropFilter: 'blur(18px) saturate(160%)',
                    backdropFilter: 'blur(18px) saturate(160%)',
                  }}
                  className="relative rounded-2xl border border-slate-200/75 hover:border-slate-300/90 bg-white/70 p-6 sm:p-6.5 flex items-center gap-4 sm:gap-5 overflow-hidden h-full group transition-all duration-300 hover:-translate-y-1 shadow-none"
                >
                  {/* Top Specular Glass Highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent"
                  />

                  {/* Top-Left Circular Step Number Badge */}
                  <span
                    className={`absolute top-3.5 left-3.5 z-10 w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center ${
                      isCrimson ? 'bg-[#c81e24]' : 'bg-[#031c3f]'
                    }`}
                  >
                    {stepNum}
                  </span>

                  {/* Left Illustration Icon */}
                  <StepVisual item={item} index={index} />

                  {/* Right Content: Title + Description */}
                  <div className="min-w-0 flex-1 pt-1">
                    <h3 className="text-[16px] sm:text-[17px] font-bold text-[#031c3f] leading-snug m-0">
                      {item.title}
                    </h3>
                    <p className="text-[13px] sm:text-[13.5px] text-[#334155] leading-[20px] mt-1.5 m-0 whitespace-pre-line">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
