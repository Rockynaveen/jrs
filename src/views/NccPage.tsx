'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import AOS from 'aos'
import {
  Users,
  Dumbbell,
  ShieldCheck,
  Target,
  Activity,
  Mountain,
  Medal,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RefreshCw,
  X,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import SchoolImage from '@/components/common/SchoolImage'
import Footer from '@/components/layout/Footer'
import { getNcc, getNccTrainingHighlights, getNccActivities } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl } from '@/lib/utils'
import type {
  NccActivityItem,
  NccSectionData,
  NccTrainingHighlightItem,
} from '@/types/home.types'

function renderNccFeatureIcon(
  icon?: string | null,
  lucideClassName: string = 'w-5 h-5 sm:w-6 sm:h-6 stroke-[2]',
  iconFontClassName: string = 'text-xl sm:text-2xl'
) {
  const trimmed = typeof icon === 'string' ? icon.trim() : ''
  const lower = trimmed.toLowerCase()

  if (
    lower.startsWith('bi ') ||
    lower.startsWith('bi-') ||
    lower.startsWith('ri-')
  ) {
    const fullClass =
      !trimmed.includes(' ') && lower.startsWith('bi-')
        ? `bi ${trimmed}`
        : trimmed
    return <i className={`${fullClass} ${iconFontClassName} leading-none`} aria-hidden="true" />
  }

  if (lower.includes('dumbbell')) return <Dumbbell className={lucideClassName} />
  if (lower.includes('users') || lower.includes('people') || lower.includes('user-group')) {
    return <Users className={lucideClassName} />
  }
  if (lower.includes('medal') || lower.includes('award') || lower.includes('trophy')) {
    return <Medal className={lucideClassName} />
  }
  if (lower.includes('target') || lower.includes('bullseye')) {
    return <Target className={lucideClassName} />
  }
  if (lower.includes('running') || lower.includes('activity')) {
    return <Activity className={lucideClassName} />
  }
  if (lower.includes('mountain')) return <Mountain className={lucideClassName} />
  if (lower.includes('leaf') || lower.includes('seedling')) {
    return <Leaf className={lucideClassName} />
  }

  return <ShieldCheck className={lucideClassName} />
}

function HighlightGlassCard({ item }: { item: NccTrainingHighlightItem }) {
  const [imgError, setImgError] = useState(false)
  const bgSrc = resolveBackendImageUrl(item.image_url || item.image_path, API_BASE_URL, '')
  const hasImage = Boolean(bgSrc) && !imgError

  return (
    <div
      tabIndex={0}
      className={`group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-md border border-white/85 ring-1 ring-inset ring-white/70 shadow-[0_8px_24px_rgba(3,28,63,0.06)] hover:shadow-xl hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#e31e24]/40 transition-all duration-300 p-4 sm:p-5 flex flex-col items-center text-center justify-center min-h-[144px] cursor-pointer ${
        hasImage
          ? 'hover:border-white/50'
          : 'hover:bg-white/85 hover:border-[#e31e24]/25'
      }`}
    >
      {/* Hover / Focus Image Reveal Layer (rendered only when backend supplies an image) */}
      {hasImage && (
        <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300 pointer-events-none">
          <img
            src={bgSrc}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center scale-105 group-hover:scale-110 group-focus:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#031c3f]/85 via-[#031c3f]/55 to-[#031c3f]/35" />
        </div>
      )}

      {/* Glass Card Foreground */}
      <div className="relative z-10 flex flex-col items-center">
        <div
          className={`w-11 h-11 rounded-xl bg-[#fce7ea]/85 backdrop-blur-xs border border-[#e31e24]/15 text-[#e31e24] flex items-center justify-center mb-3 transition-all duration-300 shadow-xs ${
            hasImage
              ? 'group-hover:bg-white/20 group-hover:backdrop-blur-md group-hover:border-white/40 group-hover:text-white group-focus:bg-white/20 group-focus:border-white/40 group-focus:text-white'
              : 'group-hover:bg-[#e31e24] group-hover:text-white group-hover:border-[#e31e24]'
          }`}
        >
          {renderNccFeatureIcon(item.icon, 'w-5 h-5 stroke-[2]', 'text-lg')}
        </div>
        <span
          className={`text-xs sm:text-[13px] font-semibold text-[#031c3f] leading-snug transition-colors duration-300 ${
            hasImage ? 'group-hover:text-white group-focus:text-white drop-shadow-xs' : ''
          }`}
        >
          {item.title}
        </span>
      </div>
    </div>
  )
}

export default function NccPage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [nccData, setNccData] = useState<NccSectionData | null>(null)
  const [isNccLoading, setIsNccLoading] = useState(true)
  const [nccError, setNccError] = useState<string | null>(null)
  const [nccRefreshTick, setNccRefreshTick] = useState(0)

  const [highlights, setHighlights] = useState<NccTrainingHighlightItem[]>([])
  const [isHighlightsLoading, setIsHighlightsLoading] = useState(true)
  const [highlightsError, setHighlightsError] = useState<string | null>(null)
  const [highlightsRefreshTick, setHighlightsRefreshTick] = useState(0)

  const [activities, setActivities] = useState<NccActivityItem[]>([])
  const [isActivitiesLoading, setIsActivitiesLoading] = useState(true)
  const [activitiesError, setActivitiesError] = useState<string | null>(null)
  const [activitiesRefreshTick, setActivitiesRefreshTick] = useState(0)

  const handleRetryNcc = useCallback(() => {
    setIsNccLoading(true)
    setNccError(null)
    setNccRefreshTick((prev) => prev + 1)
  }, [])

  const handleRetryHighlights = useCallback(() => {
    setIsHighlightsLoading(true)
    setHighlightsError(null)
    setHighlightsRefreshTick((prev) => prev + 1)
  }, [])

  const handleRetryActivities = useCallback(() => {
    setIsActivitiesLoading(true)
    setActivitiesError(null)
    setActivitiesRefreshTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  useEffect(() => {
    let isMounted = true

    getNcc()
      .then((response) => {
        if (!isMounted) return
        setNccError(null)
        setNccData(response?.success === false ? null : (response?.data ?? null))
      })
      .catch((err) => {
        console.warn('Failed to load NCC section:', err)
        if (isMounted) {
          setNccError('Unable to load About Our NCC Wing at this time.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsNccLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [nccRefreshTick])

  useEffect(() => {
    let isMounted = true

    getNccTrainingHighlights()
      .then((response) => {
        if (!isMounted) return
        setHighlightsError(null)
        setHighlights(
          response?.success === false || !Array.isArray(response?.data)
            ? []
            : response.data
        )
      })
      .catch((err) => {
        console.warn('Failed to load NCC training highlights:', err)
        if (isMounted) {
          setHighlightsError('Unable to load Training Highlights at this time.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsHighlightsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [highlightsRefreshTick])

  const activeHighlights = useMemo<NccTrainingHighlightItem[]>(() => {
    if (!Array.isArray(highlights)) return []
    return highlights
      .filter((item) => item.is_active !== false && item.title?.trim())
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [highlights])

  useEffect(() => {
    let isMounted = true

    getNccActivities()
      .then((response) => {
        if (!isMounted) return
        setActivitiesError(null)
        setActivities(
          response?.success === false || !Array.isArray(response?.data)
            ? []
            : response.data
        )
      })
      .catch((err) => {
        console.warn('Failed to load NCC activities:', err)
        if (isMounted) {
          setActivitiesError('Unable to load NCC Activities at this time.')
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsActivitiesLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [activitiesRefreshTick])

  const activeActivities = useMemo(() => {
    if (!Array.isArray(activities)) return []
    return activities
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
      .map((item) => {
        const src = resolveBackendImageUrl(
          item.image_url || item.image_full_url || item.image_path,
          API_BASE_URL,
          ''
        )
        const title = item.title?.trim() || item.caption?.trim() || ''
        const alt = item.alt?.trim() || item.description?.trim() || title || 'NCC Activity'
        return { id: item.id, src, title, alt }
      })
      .filter((item) => Boolean(item.src))
  }, [activities])

  useEffect(() => {
    if (nccData || activeHighlights.length > 0 || activeActivities.length > 0) {
      AOS.refresh()
    }
  }, [nccData, activeHighlights, activeActivities])

  useEffect(() => {
    if (lightboxIndex === null || activeActivities.length === 0) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % activeActivities.length
        )
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + activeActivities.length) % activeActivities.length
        )
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [lightboxIndex, activeActivities.length])

  const activePhoto =
    lightboxIndex !== null && lightboxIndex < activeActivities.length
      ? activeActivities[lightboxIndex]
      : null

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-red-500 selection:text-white">
      <Navbar activePage="ncc" />

      <main className="flex-1">
        {/* Existing Site Hero Section */}
        <PageHero
          title="National Cadet"
          titleHighlight="Corps"
          breadcrumb="Beyond Classroom > NCC"
          parentBreadcrumb={{ label: 'Beyond Classroom', href: '/beyond' }}
          imageSrc="/images/ncc/ncc-3.jpg"
          imageAlt="JRS International School NCC Training"
          imagePosition="object-cover object-[center_25%]"
          cornerBadge={
            <div
              className="absolute z-20 bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:bottom-8 sm:right-8 lg:right-14 max-w-[calc(100%-2rem)]"
              data-aos="fade-left"
            >
              <div className="relative bg-gradient-to-r from-[#9e0b1a] via-[#bc1223] to-[#940917] border-2 border-white rounded-xl sm:rounded-2xl -skew-x-[10deg] px-4 sm:px-6 py-2 sm:py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
                <div className="skew-x-[10deg] flex items-center gap-2.5 sm:gap-3.5">
                  {/* Yellow Megaphone Icon with Sound Waves */}
                  <svg
                    viewBox="0 0 48 48"
                    className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 -rotate-12 drop-shadow-xs"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M32 10L16 18H10C8.343 18 7 19.343 7 21V26C7 27.657 8.343 29 10 29H12L14 36.8C14.3 38 15.35 38.85 16.58 38.85H18.1C19.45 38.85 20.42 37.55 20.02 36.25L18.2 29L32 36V10Z"
                      fill="#facc15"
                    />
                    <rect x="33.5" y="12.5" width="3" height="21" rx="1.5" fill="#fde047" />
                    <path d="M39 16L43 13.5" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M40 23H44.5" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M39 30L43 32.5" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>

                  <div className="text-center leading-tight whitespace-nowrap">
                    <span className="block text-white font-semibold text-xs sm:text-sm md:text-[15px] tracking-wide">
                      Starting from this Year
                    </span>
                    <span className="block text-[#facc15] font-extrabold text-base sm:text-lg md:text-[22px] tracking-wide mt-0.5">
                      (2026 - 2027)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          }
        />

        {/* 1. About Our NCC Wing */}
        {(isNccLoading || nccError || nccData) && (
          <section className="py-12 sm:py-16 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {isNccLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center animate-pulse">
                <div className="lg:col-span-6">
                  <div className="aspect-[16/10] w-full rounded-2xl bg-slate-200" />
                </div>
                <div className="lg:col-span-6 space-y-5">
                  <div className="h-9 w-64 bg-slate-200 rounded-lg" />
                  <div className="space-y-2.5">
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-11/12 bg-slate-100 rounded" />
                    <div className="h-4 w-4/5 bg-slate-100 rounded" />
                  </div>
                  <div className="grid grid-cols-3 gap-4 pt-2">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="flex flex-col items-center gap-2">
                        <div className="w-14 h-14 rounded-full bg-slate-200" />
                        <div className="h-3.5 w-20 bg-slate-100 rounded" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!isNccLoading && nccError && (
              <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto">
                <p className="text-sm text-slate-600 mb-4">{nccError}</p>
                <button
                  type="button"
                  onClick={handleRetryNcc}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#031c3f] hover:bg-[#0a2559] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {!isNccLoading && !nccError && nccData && (() => {
              const aboutImageSrc = resolveBackendImageUrl(
                nccData.image_url || nccData.image_path,
                API_BASE_URL,
                ''
              )
              const features = Array.isArray(nccData.features)
                ? nccData.features.filter((item) => item?.title?.trim())
                : []
              const headingText = nccData.heading?.trim() || ''
              const highlightedHeadingText = nccData.highlighted_heading?.trim() || ''
              const altText = [headingText, highlightedHeadingText].filter(Boolean).join(' ')
              const hasImage = Boolean(aboutImageSrc)

              return (
                <div
                  className={
                    hasImage
                      ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center'
                      : 'max-w-4xl mx-auto text-center'
                  }
                >
                  {/* Left Rounded Photo (rendered only when backend provides an image) */}
                  {hasImage && (
                    <div className="lg:col-span-6" data-aos="fade-right">
                      <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200/80 bg-slate-100">
                        <div className="aspect-[16/10] w-full">
                          <SchoolImage
                            key={aboutImageSrc}
                            src={aboutImageSrc}
                            alt={altText}
                            className="w-full h-full object-cover object-top"
                            fallbackText={altText}
                            fallbackBg="from-[#031c3f] to-[#0a2559]"
                            priority
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Content + Feature Pillars */}
                  <div
                    className={hasImage ? 'lg:col-span-6 space-y-5' : 'space-y-6'}
                    data-aos={hasImage ? 'fade-left' : 'fade-up'}
                  >
                    {(headingText || highlightedHeadingText) && (
                      <div
                        className={`flex items-center gap-3 ${
                          hasImage ? '' : 'justify-center'
                        }`}
                      >
                        <span className="w-[3px] h-8 bg-[#031c3f] rounded-full shrink-0" />
                        <div
                          role="heading"
                          aria-level={2}
                          className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#031c3f] tracking-tight"
                        >
                          {headingText}
                          {highlightedHeadingText ? (
                            <>
                              {headingText ? ' ' : ''}
                              <span className="text-[#e31e24]">{highlightedHeadingText}</span>
                            </>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {nccData.description && (
                      <p
                        className={`text-sm sm:text-[15px] text-[#111] leading-relaxed ${
                          hasImage ? '' : 'max-w-3xl mx-auto'
                        }`}
                      >
                        {nccData.description}
                      </p>
                    )}

                    {features.length > 0 && (
                      <div
                        className={`grid ${
                          features.length <= 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'
                        } gap-3 sm:gap-5 pt-2`}
                      >
                        {features.map((feature, idx) => (
                          <div
                            key={`${feature.title}-${idx}`}
                            className="flex flex-col items-center text-center"
                          >
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fce7ea] text-[#e31e24] flex items-center justify-center shadow-xs mb-2.5">
                              {renderNccFeatureIcon(feature.icon)}
                            </div>
                            <span className="text-xs sm:text-[13px] font-semibold text-[#031c3f] leading-snug">
                              {feature.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })()}
          </div>
        </section>
        )}

        {/* 2. Training Highlights */}
        {(isHighlightsLoading || highlightsError || activeHighlights.length > 0) && (
          <section className="py-2 sm:py-4 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#eaf1fb] via-[#f4f7fc] to-[#e7effa] border border-white/80 shadow-[0_12px_36px_rgba(3,28,63,0.06)] px-5 sm:px-8 lg:px-10 py-8 sm:py-10"
                data-aos="fade-up"
              >
                {/* Soft Ambient Blobs for Glassmorphism Depth */}
                <div className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#031c3f]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -right-12 w-64 h-64 rounded-full bg-[#e31e24]/10 blur-3xl" />

                <div className="relative z-10 flex items-center justify-center gap-3 mb-7 sm:mb-8">
                  <span className="w-8 sm:w-12 h-[1.5px] bg-slate-300" />
                  <div
                    role="heading"
                    aria-level={2}
                    className="text-2xl sm:text-3xl font-bold text-[#031c3f] tracking-tight text-center"
                  >
                    Training <span className="text-[#e31e24]">Highlights</span>
                  </div>
                  <span className="w-8 sm:w-12 h-[1.5px] bg-slate-300" />
                </div>

                {isHighlightsLoading && (
                  <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 animate-pulse">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div
                        key={n}
                        className="rounded-2xl bg-white/55 border border-white/80 min-h-[144px] p-4 sm:p-5 flex flex-col items-center justify-center gap-3"
                      >
                        <div className="w-11 h-11 rounded-xl bg-slate-200/80" />
                        <div className="h-3.5 w-24 bg-slate-200/70 rounded" />
                      </div>
                    ))}
                  </div>
                )}

                {!isHighlightsLoading && highlightsError && (
                  <div className="relative z-10 text-center py-6 px-4 bg-white/70 rounded-2xl border border-white max-w-md mx-auto">
                    <p className="text-sm text-slate-600 mb-3">{highlightsError}</p>
                    <button
                      type="button"
                      onClick={handleRetryHighlights}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#031c3f] hover:bg-[#0a2559] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Retry</span>
                    </button>
                  </div>
                )}

                {!isHighlightsLoading && !highlightsError && activeHighlights.length > 0 && (
                  <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
                    {activeHighlights.map((item) => (
                      <HighlightGlassCard
                        key={`${item.id}-${item.image_url || item.image_path || ''}`}
                        item={item}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 3. Glimpses of NCC Activities */}
        <section className="py-10 sm:py-14 bg-[#f8fafc]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-7 sm:mb-8">
              <div
                role="heading"
                aria-level={2}
                className="text-2xl sm:text-3xl font-bold text-[#031c3f] tracking-tight"
              >
                Glimpses of <span className="text-[#e31e24]">NCC Activities</span>
              </div>
            </div>

            {isActivitiesLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 shadow-[0_6px_20px_rgba(15,23,42,0.06)]"
                  >
                    <div className="aspect-[16/10] w-full rounded-lg sm:rounded-xl bg-slate-200" />
                  </div>
                ))}
              </div>
            )}

            {!isActivitiesLoading && activitiesError && (
              <div className="text-center py-10 px-4 bg-white rounded-2xl border border-slate-200 max-w-md mx-auto shadow-xs">
                <p className="text-sm text-slate-600 mb-4">{activitiesError}</p>
                <button
                  type="button"
                  onClick={handleRetryActivities}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#031c3f] hover:bg-[#0a2559] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {!isActivitiesLoading && !activitiesError && activeActivities.length === 0 && (
              <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-600">
                  No NCC activity photos available at this time.
                </p>
              </div>
            )}

            {!isActivitiesLoading && !activitiesError && activeActivities.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {activeActivities.map((item, idx) => (
                  <button
                    key={`${item.id}-${item.src}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 shadow-[0_6px_20px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_30px_rgba(15,23,42,0.12)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer text-left"
                  >
                    <div className="aspect-[16/10] w-full rounded-lg sm:rounded-xl overflow-hidden bg-slate-100">
                      <SchoolImage
                        src={item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        fallbackText={item.title || item.alt}
                        fallbackBg="from-[#031c3f] to-[#0a2559]"
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title || activePhoto.alt}
        >
          <div
            className="relative max-w-4xl w-full bg-[#031c3f] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="px-5 py-4 text-white flex items-center justify-between gap-4">
              <div>
                {activePhoto.title && (
                  <div className="text-sm sm:text-base font-bold">{activePhoto.title}</div>
                )}
                {activePhoto.alt && activePhoto.alt !== activePhoto.title && (
                  <p className="text-xs sm:text-sm text-slate-200 mt-0.5">{activePhoto.alt}</p>
                )}
              </div>
              {activeActivities.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? null
                          : (prev - 1 + activeActivities.length) % activeActivities.length
                      )
                    }
                    aria-label="Previous photo"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? null : (prev + 1) % activeActivities.length
                      )
                    }
                    aria-label="Next photo"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
