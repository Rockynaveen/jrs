'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import AOS from 'aos'
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Award,
  RefreshCw,
} from 'lucide-react'
import { getCoursesOffered } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { CourseOfferedItem, CoursesOfferedData } from '@/types/home.types'

function renderDynamicIcon(
  iconClass: string | null | undefined,
  fallback: React.ReactNode,
  sizeClass: string = 'text-base'
) {
  const trimmed = typeof iconClass === 'string' ? iconClass.trim() : ''
  if (!trimmed) return fallback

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
    return <i className={`${fullClass} ${sizeClass} leading-none`} aria-hidden="true" />
  }

  return <i className={`bi bi-${trimmed} ${sizeClass} leading-none`} aria-hidden="true" />
}

function splitHeadingHighlight(title?: string | null): { lead: string; highlight: string } {
  const clean = (title || '').trim()
  if (!clean) return { lead: '', highlight: '' }
  const parts = clean.split(/\s+/)
  if (parts.length === 1) return { lead: clean, highlight: '' }
  const highlight = parts.pop() || ''
  return { lead: parts.join(' '), highlight }
}

function CardBackground({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) return null

  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#031c3f]/95 via-[#031c3f]/82 to-[#031c3f]/65 group-hover:from-[#031c3f]/90 group-hover:via-[#031c3f]/75 group-hover:to-[#031c3f]/55 transition-colors duration-300" />
    </div>
  )
}

export default function AcademicsCoursesOffered() {
  const [coursesData, setCoursesData] = useState<CoursesOfferedData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [refreshTick, setRefreshTick] = useState(0)

  const handleRetry = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setRefreshTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let isMounted = true

    getCoursesOffered()
      .then((response) => {
        if (!isMounted) return
        setError(null)
        if (response?.success === false) {
          setCoursesData(null)
        } else {
          setCoursesData(response?.data ?? null)
        }
      })
      .catch((err) => {
        console.warn('Failed to load courses offered:', err)
        if (isMounted) {
          setError('Unable to load Courses Offered at this time.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [refreshTick])

  useEffect(() => {
    if (coursesData) {
      AOS.refresh()
    }
  }, [coursesData])

  const settings = coursesData?.settings ?? null

  const activeClasses = useMemo<CourseOfferedItem[]>(() => {
    if (!coursesData || !Array.isArray(coursesData.classes)) return []
    return coursesData.classes
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [coursesData])

  const activeStreams = useMemo<CourseOfferedItem[]>(() => {
    if (!coursesData || !Array.isArray(coursesData.streams)) return []
    return coursesData.streams
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [coursesData])

  // Hide entire section only when backend explicitly sets settings.is_active = false
  if (!isLoading && !error && settings?.is_active === false) {
    return null
  }

  const sectionTitle = settings?.title?.trim() || 'Courses Offered'
  const { lead: headingLead, highlight: headingHighlight } = splitHeadingHighlight(sectionTitle)
  const featuredBadge = settings?.featured_badge
  const classesHeader = settings?.classes_header
  const streamsHeader = settings?.streams_header

  const hasClasses = activeClasses.length > 0
  const hasStreams = activeStreams.length > 0

  return (
    <section
      id="courses-offered"
      className="py-12 sm:py-16 bg-slate-50/70 overflow-hidden scroll-mt-24 border-b border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span
              style={{ fontSize: '13px', lineHeight: '23px' }}
              className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
            >
              CURRICULUM &amp; STREAMS
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '50px' }}
            className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px]"
          >
            {headingLead}
            {headingHighlight ? (
              <>
                {' '}
                <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>
                  {headingHighlight}
                </span>
              </>
            ) : null}
          </h2>
        </div>

        {/* Loading State Skeleton */}
        {isLoading && (
          <div className="rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_12px_40px_rgba(3,28,63,0.08)] bg-gradient-to-br from-[#031c3f] via-[#072756] to-[#031531] p-6 sm:p-8 lg:p-10 animate-pulse">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-white/15">
              <div className="space-y-3 flex-1">
                <div className="h-8 w-56 bg-white/15 rounded-lg" />
                <div className="h-4 w-80 max-w-full bg-white/10 rounded" />
              </div>
              <div className="h-14 w-56 bg-white/15 rounded-full" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8">
              <div className="lg:col-span-5 space-y-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="h-14 rounded-xl bg-white/10 border border-white/10" />
                ))}
              </div>
              <div className="hidden lg:block lg:col-span-1" />
              <div className="lg:col-span-6 space-y-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div key={n} className="h-16 rounded-xl bg-white/10 border border-white/10" />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error State with Retry */}
        {!isLoading && error && (
          <div className="text-center py-10 px-4 bg-white rounded-2xl border border-slate-200 max-w-md mx-auto shadow-xs">
            <p className="text-sm text-slate-600 mb-4">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#031c3f] hover:bg-[#0a2559] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Main Showcase Card */}
        {!isLoading && !error && (coursesData || hasClasses || hasStreams) && (
          <div
            className="rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_12px_40px_rgba(3,28,63,0.08)]"
            data-aos="fade-up"
          >
            {/* Top Deep Navy Courses Band */}
            <div className="relative bg-gradient-to-br from-[#031c3f] via-[#072756] to-[#031531] text-white p-6 sm:p-8 lg:p-10 overflow-hidden">
              {/* Subtle decorative glow accents */}
              <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#facc15]/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-400/10 blur-3xl" />

              {/* Header Row with Twin Accent Bar & Featured Foundation Seal */}
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-white/15">
                <div className="flex items-start gap-4">
                  {/* Twin Gold & Blue Vertical Accent Bars */}
                  <div className="flex items-stretch gap-1.5 pt-1 shrink-0" aria-hidden="true">
                    <span className="w-1.5 h-12 sm:h-14 rounded-full bg-[#facc15]" />
                    <span className="w-1.5 h-12 sm:h-14 rounded-full bg-[#38bdf8]" />
                  </div>

                  <div>
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#facc15]">
                      {sectionTitle}
                    </div>
                    {settings?.subtitle && (
                      <p className="text-slate-200 text-sm sm:text-base mt-1.5 max-w-xl">
                        {settings.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* Featured Medallion Badge (from backend settings.featured_badge) */}
                {(featuredBadge?.title || featuredBadge?.subtitle) && (
                  <div className="shrink-0 self-start md:self-center">
                    <div className="inline-flex items-center gap-3.5 rounded-2xl md:rounded-full bg-gradient-to-br from-[#fde047] via-[#facc15] to-[#f59e0b] text-[#031c3f] px-5 py-3 shadow-[0_10px_30px_rgba(250,204,21,0.3)] border border-yellow-200/80">
                      <div className="w-10 h-10 rounded-full bg-[#031c3f] text-[#facc15] flex items-center justify-center shrink-0 shadow-inner">
                        {renderDynamicIcon(
                          featuredBadge.icon,
                          <Award className="w-5 h-5" />,
                          'text-lg'
                        )}
                      </div>
                      <div className="leading-tight">
                        {featuredBadge.title && (
                          <div className="text-xs sm:text-sm font-extrabold tracking-wide text-[#e31e24]">
                            {featuredBadge.title}
                          </div>
                        )}
                        {featuredBadge.subtitle && (
                          <div className="text-xs sm:text-[13px] font-bold text-[#031c3f] flex items-center gap-1 mt-0.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#031c3f] shrink-0" />
                            <span>{featuredBadge.subtitle}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Empty Data Fallback */}
              {!hasClasses && !hasStreams ? (
                <div className="relative z-10 text-center py-10 text-slate-200 text-sm sm:text-base">
                  Course details will be updated soon.
                </div>
              ) : (
                /* 2-Column Structured Grid: CLASSES | INTERMEDIATE STREAMS */
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8">
                  {/* Left Column: CLASSES */}
                  {hasClasses && (
                    <div className={hasStreams ? 'lg:col-span-5' : 'lg:col-span-12'}>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#facc15]">
                            {renderDynamicIcon(
                              classesHeader?.icon,
                              <BookOpen className="w-4 h-4" />,
                              'text-base'
                            )}
                          </div>
                          <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                            {classesHeader?.heading?.trim() || 'CLASSES'}
                          </span>
                        </div>
                        {classesHeader?.badge && (
                          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-slate-200 border border-white/10">
                            {classesHeader.badge}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {activeClasses.map((stage, idx) => {
                          const bgSrc = resolveBackendImageUrl(
                            stage.image_url || stage.image_path,
                            API_BASE_URL,
                            ''
                          )
                          const codeLabel =
                            stage.code?.trim() || String(idx + 1).padStart(2, '0')

                          return (
                            <div
                              key={stage.id}
                              className="group relative overflow-hidden rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 hover:border-[#facc15]/50 px-4 py-3.5 transition-all duration-300"
                            >
                              {bgSrc && (
                                <CardBackground
                                  key={bgSrc}
                                  src={bgSrc}
                                  alt={`${stage.title}${stage.subtitle ? ` - ${stage.subtitle}` : ''}`}
                                />
                              )}

                              <div className="relative z-10 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="text-[11px] font-bold text-slate-200/90 w-5 shrink-0">
                                    {codeLabel}
                                  </span>
                                  <span className="text-sm sm:text-[15px] font-bold text-[#facc15] drop-shadow-xs truncate">
                                    {stage.title}
                                  </span>
                                </div>
                                {stage.subtitle && (
                                  <span className="text-xs sm:text-sm font-medium text-white bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full border border-white/15 whitespace-nowrap shrink-0">
                                    {stage.subtitle}
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Vertical Divider on Desktop when both columns exist */}
                  {hasClasses && hasStreams && (
                    <div className="hidden lg:flex lg:col-span-1 justify-center" aria-hidden="true">
                      <div className="flex gap-1.5 h-full py-2">
                        <span className="w-[1px] h-full bg-white/20" />
                        <span className="w-[1px] h-full bg-white/10" />
                      </div>
                    </div>
                  )}

                  {/* Right Column: INTERMEDIATE STREAMS */}
                  {hasStreams && (
                    <div className={hasClasses ? 'lg:col-span-6' : 'lg:col-span-12'}>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#facc15]">
                            {renderDynamicIcon(
                              streamsHeader?.icon,
                              <GraduationCap className="w-4 h-4" />,
                              'text-base'
                            )}
                          </div>
                          <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                            {streamsHeader?.heading?.trim() || 'INTERMEDIATE STREAMS'}
                          </span>
                        </div>
                        {streamsHeader?.badge && (
                          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#e31e24]/25 text-amber-200 border border-[#e31e24]/40">
                            {streamsHeader.badge}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {activeStreams.map((stream) => {
                          const bgSrc = resolveBackendImageUrl(
                            stream.image_url || stream.image_path,
                            API_BASE_URL,
                            ''
                          )
                          const streamCode = stream.code?.trim()

                          return (
                            <div
                              key={stream.id}
                              className="group relative overflow-hidden rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 hover:border-[#facc15]/50 px-4 py-3.5 transition-all duration-300"
                            >
                              {bgSrc && (
                                <CardBackground
                                  key={bgSrc}
                                  src={bgSrc}
                                  alt={`${streamCode ? `${streamCode} - ` : ''}${stream.title}`}
                                />
                              )}

                              {/* Foreground Stream Content */}
                              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                                <div className="flex items-center gap-3 shrink-0">
                                  {streamCode && (
                                    <span className="inline-flex items-center justify-center min-w-[68px] px-2.5 py-1 rounded-lg bg-[#facc15] text-[#031c3f] text-xs sm:text-sm font-extrabold tracking-wide shadow-sm">
                                      {streamCode}
                                    </span>
                                  )}
                                  {stream.subtitle && (
                                    <span className="sm:hidden text-[11px] font-medium text-slate-200">
                                      {stream.subtitle}
                                    </span>
                                  )}
                                </div>

                                <div className="sm:text-right">
                                  <div className="text-xs sm:text-sm font-semibold text-white drop-shadow-xs">
                                    {stream.title}
                                  </div>
                                  {stream.subtitle && (
                                    <div className="hidden sm:block text-[11px] text-slate-200 mt-0.5">
                                      {stream.subtitle}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
