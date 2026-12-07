'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import {
  Sparkles,
  ClipboardCheck,
  Users,
  FileText,
  CheckCircle2,
  Calendar,
  Award,
  BookOpen,
  ShieldCheck,
  GraduationCap,
  Clock,
  Info,
  ListChecks,
} from 'lucide-react'
import { getAdmissionCriteria } from '@/services/home.service'
import type { AdmissionCriterionItem } from '@/types/home.types'

const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  calendar: Calendar,
  calendardays: Calendar,
  sparkles: Sparkles,
  clipboardcheck: ClipboardCheck,
  clipboard: ClipboardCheck,
  users: Users,
  filetext: FileText,
  file: FileText,
  award: Award,
  bookopen: BookOpen,
  book: BookOpen,
  shieldcheck: ShieldCheck,
  shield: ShieldCheck,
  graduationcap: GraduationCap,
  clock: Clock,
  info: Info,
  listchecks: ListChecks,
}

function DynamicCriterionIcon({ icon }: { icon?: string | null }) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className="w-5 h-5 text-white stroke-[2.2]" />
  }

  const trimmed = icon.trim()

  // 1. Direct Image URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return <img src={trimmed} alt="" className="w-5 h-5 object-contain" />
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
    return <i className={`${fullClass} text-lg text-white leading-none`} />
  }

  // 3. Lucide icon lookup
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className="w-5 h-5 text-white stroke-[2.2]" />
  }

  // 4. Fallback to Bootstrap icon by name
  return <i className={`bi bi-${trimmed} text-lg text-white leading-none`} />
}

function parsePoints(points?: string[] | string | null): string[] {
  if (!points) return []
  if (Array.isArray(points)) {
    return points.map((p) => String(p).trim()).filter(Boolean)
  }
  if (typeof points === 'string') {
    try {
      const parsed = JSON.parse(points)
      if (Array.isArray(parsed)) {
        return parsed.map((p) => String(p).trim()).filter(Boolean)
      }
    } catch {
      return points
        .split(/\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    }
  }
  return []
}

function formatStepNumber(stepNumber?: number | string, fallbackIndex = 0): string {
  const val = stepNumber !== undefined && stepNumber !== null && String(stepNumber).trim() !== ''
    ? String(stepNumber).trim()
    : String(fallbackIndex + 1)
  return /^\d$/.test(val) ? val.padStart(2, '0') : val
}

export default function AdmissionsKeyInfo() {
  const [criteria, setCriteria] = useState<AdmissionCriterionItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCriteria = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getAdmissionCriteria()
      setCriteria(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load admission criteria:', err)
      setError('Unable to load admission criteria and guidelines at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCriteria()
  }, [fetchCriteria])

  const visibleCriteria = useMemo(() => {
    return criteria
      .filter((item) => item.is_active !== false)
      .sort(
        (a, b) =>
          (a.sort_order ?? Number(a.step_number) ?? a.id ?? 0) -
          (b.sort_order ?? Number(b.step_number) ?? b.id ?? 0)
      )
  }, [criteria])

  useEffect(() => {
    if (visibleCriteria.length > 0) {
      AOS.refresh()
    }
  }, [visibleCriteria])

  return (
    <section className="py-[50px] bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10" data-aos="fade-up">
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              ADMISSION ARRANGEMENTS & POLICY
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>
          <h2
            style={{ lineHeight: '52px' }}
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#031c3f] tracking-tight leading-[52px]"
          >
            Admission Criteria & <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Guidelines</span>
          </h2>
          <p
            style={{ lineHeight: '36px' }}
            className="text-[#111] text-sm sm:text-base mt-3 leading-[36px] max-w-2xl mx-auto"
          >
            Essential guidelines for parents applying to Nursery and Grades 1 through 12, designed to ensure a fair, supportive, and child-centered enrollment process.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse"
            aria-busy="true"
            aria-label="Loading admission criteria and guidelines"
          >
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                style={{ boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px' }}
                className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-200/80 flex items-start gap-4"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 bg-slate-200 rounded-full w-28" />
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-full" />
                  <div className="h-4 bg-slate-100 rounded w-5/6" />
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
              onClick={fetchCriteria}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-all duration-200 shadow-sm cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && visibleCriteria.length === 0 && (
          <div className="text-center py-10 px-4 rounded-2xl bg-slate-50 border border-slate-200/80 max-w-xl mx-auto">
            <div className="w-11 h-11 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-600 font-medium">
              No admission criteria and guidelines available at this time.
            </p>
          </div>
        )}

        {/* Criteria Cards Grid: 2 Cards per Row */}
        {!isLoading && !error && visibleCriteria.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-aos="fade-up">
            {visibleCriteria.map((item, index) => {
              const stepNum = formatStepNumber(item.step_number, index)
              const points = parsePoints(item.points)
              const hasNote = Boolean(item.note && item.note.trim())

              return (
                <div
                  key={item.id ?? index}
                  style={{ boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px' }}
                  className="group relative bg-white rounded-2xl p-5 sm:p-7 border border-slate-200/80 hover:border-slate-300 transition-all duration-300 hover:-translate-y-1.5 overflow-hidden flex flex-col justify-between"
                >
                  {/* Subtle Ghost Number Watermark */}
                  <span
                    className="absolute top-4 right-5 text-3xl sm:text-4xl font-black text-slate-100/90 select-none pointer-events-none"
                  >
                    {stepNum}
                  </span>

                  <div className="flex items-start gap-3.5 sm:gap-4 relative z-10">
                    {/* Icon: Logo Blue Background, White Icon */}
                    <div
                      style={{ backgroundColor: '#013aa3' }}
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-all duration-300 group-hover:scale-110 text-white"
                    >
                      <DynamicCriterionIcon icon={item.icon} />
                    </div>

                    <div className="flex-1 space-y-2 sm:space-y-2.5 pr-2 sm:pr-8">
                      {/* Badge */}
                      {item.badge_tag && item.badge_tag.trim() && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-blue-200/80 bg-blue-50 text-[#013aa3]">
                            {item.badge_tag}
                          </span>
                        </div>
                      )}

                      <h3 className="text-base sm:text-lg font-bold text-[#031c3f]">
                        {item.title}
                      </h3>

                      <p
                        style={{ lineHeight: '24px' }}
                        className="text-[#111] text-xs sm:text-sm leading-[24px] whitespace-pre-line"
                      >
                        {item.description}
                      </p>

                      {/* Note Highlight Box if present */}
                      {hasNote && (
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-800 leading-relaxed font-medium">
                          <span className="font-bold text-[#031c3f]">Note: </span>
                          {item.note}
                        </div>
                      )}

                      {/* Bullet points if present */}
                      {points.length > 0 && (
                        <ul className="space-y-1.5 pt-1">
                          {points.map((pt, pIdx) => (
                            <li
                              key={pIdx}
                              style={{ fontSize: '14px', fontWeight: 400, lineHeight: '26px' }}
                              className="flex items-start gap-2 text-[13px] text-[#111] font-normal leading-[26px]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-[6px] transition-transform duration-300 group-hover:scale-110" />
                              <span
                                style={{ fontSize: '14px', fontWeight: 400, lineHeight: '26px' }}
                                className="text-[13px] font-normal leading-[26px]"
                              >
                                {pt}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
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
