'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import AOS from 'aos'
import { ChevronRight, Baby, Users, Sparkles, Heart, Check } from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getAcademicJourneys } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl, slugifyText, parseStringList } from '@/lib/utils'
import type { AcademicJourneyItem } from '@/types/home.types'

const DEDICATED_ROUTE_SLUGS = new Set([
  'pre-primary-programme',
  'young-buddies',
  'butterflies-programme',
  'honey-bees-programme',
])

// Helper to render icon supporting Bootstrap icons, FontAwesome, or Lucide icons
function renderIcon(icon?: string | null) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className="w-5 h-5 text-white" />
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
    return <i className={`${fullClass} text-[18px] text-white leading-none`} />
  }

  // Lucide icon name fallback
  const lower = trimmed.toLowerCase()
  if (lower === 'baby') return <Baby className="w-5 h-5 text-white" />
  if (lower === 'users') return <Users className="w-5 h-5 text-white" />
  if (lower === 'heart') return <Heart className="w-5 h-5 text-white" />
  if (lower === 'sparkles' || lower === 'stars') return <Sparkles className="w-5 h-5 text-white" />

  return <i className={`bi bi-${trimmed} text-[18px] text-white leading-none`} />
}

export default function AcademicsJourney() {
  const [journeys, setJourneys] = useState<AcademicJourneyItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAcademicJourneysData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getAcademicJourneys()
      if (Array.isArray(response?.data)) {
        setJourneys(response.data)
      } else if (Array.isArray(response)) {
        setJourneys(response)
      } else {
        setJourneys([])
      }
    } catch (err) {
      console.warn('Failed to load academic journeys:', err)
      setError('Unable to load Academic Journeys at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAcademicJourneysData()
  }, [fetchAcademicJourneysData])

  useEffect(() => {
    if (journeys.length > 0) {
      AOS.refresh()
    }
  }, [journeys])

  // Filter active and sort by sort_order ascending
  const displayJourneys = useMemo(() => {
    if (!Array.isArray(journeys)) return []
    return journeys
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [journeys])

  return (
    <section id="programmes" className="py-12 sm:py-16 bg-white overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Academic Journey Content */}
        <div>
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
            {/* Eyebrow */}
            <div className="flex items-center justify-center gap-2.5 mb-2.5">
              <span className="w-8 h-[2px] bg-[#031c3f]" />
              <span
                style={{ fontSize: '13px', lineHeight: '23px' }}
                className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
              >
                ACADEMIC JOURNEY
              </span>
              <span className="w-8 h-[2px] bg-[#031c3f]" />
            </div>

            <h2
              style={{ fontSize: '40px', lineHeight: '50px' }}
              className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
            >
              Learning That Goes{' '}
              <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>
                Beyond Textbooks
              </span>
            </h2>
            <p
              style={{ fontSize: '16px', lineHeight: '26px' }}
              className="text-[#111] text-sm sm:text-base mt-3 max-w-2xl mx-auto leading-[26px]"
            >
              We provide a nurturing and stimulating environment where every child is encouraged to explore, question, create and grow at their own pace.
            </p>
          </div>

          {/* Loading State: Skeletons */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs flex flex-col h-full animate-pulse"
                >
                  <div className="relative aspect-[16/11] w-full bg-slate-200">
                    <div className="absolute -bottom-5 left-5 w-11 h-11 rounded-full bg-slate-300 border-2 border-white" />
                  </div>
                  <div className="px-5 pt-8 pb-5 flex flex-col flex-1 space-y-3">
                    <div className="h-6 bg-slate-200 rounded w-3/4" />
                    <div className="h-5 bg-slate-200 rounded-full w-1/2" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-5/6" />
                    <div className="h-4 bg-slate-100 rounded w-2/3" />
                    <div className="pt-3 border-t border-slate-100 mt-auto flex justify-between items-center">
                      <div className="h-4 bg-slate-200 rounded w-24" />
                      <div className="w-8 h-8 rounded-full bg-slate-200" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State with Retry */}
          {!isLoading && error && (
            <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto">
              <p className="text-sm text-slate-600 mb-3">{error}</p>
              <button
                type="button"
                onClick={fetchAcademicJourneysData}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && displayJourneys.length === 0 && (
            <div className="text-center py-12 px-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6 text-[#031c3f]" />
              </div>
              <h3 className="text-base font-bold text-[#031c3f] mb-1">
                Academic Journeys
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Academic programme details will be updated shortly.
              </p>
            </div>
          )}

          {/* Dynamic Academic Programmes Cards */}
          {!isLoading && !error && displayJourneys.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {displayJourneys.map((item, index) => {
                const slug = slugifyText(item.slug || item.title) || 'detail'
                const detailHref = DEDICATED_ROUTE_SLUGS.has(slug)
                  ? `/academics/${slug}/?id=${item.id}`
                  : `/academics/detail/?id=${item.id}`
                const imgUrl = resolveBackendImageUrl(
                  item.image_path || item.image_url,
                  API_BASE_URL
                )
                const ageBadge = item.age_group?.trim() || ''
                const leadText = item.lead_text?.trim() || ''
                const descriptionText = item.description?.trim() || ''
                const highlights = parseStringList(item.highlights)

                return (
                  <Link
                    key={item.id}
                    href={detailHref}
                    data-aos="fade-up"
                    data-aos-delay={index * 80}
                    className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col h-full group hover:-translate-y-1 cursor-pointer"
                  >
                    {/* Image with Overlapping Icon Badge */}
                    <div className="relative aspect-[16/11] w-full bg-slate-100">
                      <div className="w-full h-full overflow-hidden">
                        <SchoolImage
                          src={imgUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          fallbackText={item.title}
                          fallbackBg="from-slate-100 to-slate-200"
                        />
                      </div>

                      {/* Overlapping Circular Icon Badge in bottom-left */}
                      <div className="absolute -bottom-5 left-5 z-20">
                        <div
                          style={{ backgroundColor: 'rgb(6, 60, 163)' }}
                          className="w-11 h-11 rounded-full text-white shadow-md border-2 border-white flex items-center justify-center transition-transform group-hover:scale-110"
                        >
                          {renderIcon(item.icon)}
                        </div>
                      </div>
                    </div>

                    {/* Card Content with aligned rows */}
                    <div className="px-5 pt-8 pb-0 flex flex-col flex-1">
                      {/* Title Row */}
                      <div className="min-h-[3rem] flex items-center mb-1">
                        <h3
                          style={{ fontSize: '20px', lineHeight: '30px' }}
                          className="text-[20px] sm:text-[20px] font-semibold text-[#031c3f] tracking-tight group-hover:text-blue-900 transition-colors leading-[30px]"
                        >
                          {item.title}
                        </h3>
                      </div>

                      {/* Age Group Badge Row */}
                      {ageBadge && (
                        <div className="min-h-[28px] flex items-center mb-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#e31e24] text-white shadow-sm shadow-red-600/30 uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            {ageBadge}
                          </span>
                        </div>
                      )}

                      {/* Lead Text */}
                      {leadText && (
                        <p className="text-xs font-bold uppercase tracking-wider text-[#013aa3] mb-1.5 line-clamp-2">
                          {leadText}
                        </p>
                      )}

                      {/* Description */}
                      {descriptionText && (
                        <p
                          style={{ fontSize: '14px', lineHeight: '24px' }}
                          className="text-[#111] text-[14px] leading-[24px] line-clamp-3 mb-3"
                        >
                          {descriptionText}
                        </p>
                      )}

                      {/* Highlights */}
                      {highlights.length > 0 && (
                        <ul className="space-y-1.5 mb-4 flex-1">
                          {highlights.slice(0, 3).map((highlight, hIdx) => (
                            <li
                              key={hIdx}
                              className="flex items-start gap-2 text-xs text-slate-700 leading-snug"
                            >
                              <span className="w-4 h-4 rounded-full bg-[#feecee] text-[#e31e24] flex items-center justify-center shrink-0 mt-0.5">
                                <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                              </span>
                              <span className="line-clamp-1">{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {highlights.length === 0 && <div className="flex-1" />}

                      {/* Bottom Action Footer pinned neatly */}
                      <div className="py-2 mt-auto border-t border-slate-100 flex items-center justify-between">
                        <span
                          style={{ fontSize: '14px', lineHeight: '24px' }}
                          className="text-[14px] font-semibold text-[#111] group-hover:text-[#0a2559] transition-colors leading-[24px]"
                        >
                          Explore details
                        </span>
                        <div className="w-8 h-8 rounded-full border border-slate-200 group-hover:border-[#0a2559] group-hover:bg-[#0a2559] group-hover:text-white text-[#111] flex items-center justify-center transition-all duration-200 shadow-2xs">
                          <ChevronRight className="w-4 h-4 ml-0.5" />
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
