'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import AOS from 'aos'
import {
  Check,
  ArrowRight,
  Sparkles,
  Baby,
  Users,
  Heart,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import SchoolImage from '@/components/common/SchoolImage'
import { getAcademicJourneys } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl, slugifyText, parseStringList } from '@/lib/utils'
import type { AcademicJourneyItem } from '@/types/home.types'

function renderJourneyIcon(icon?: string | null) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className="w-6 h-6 text-white" />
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
    return <i className={`${fullClass} text-2xl text-white leading-none`} />
  }

  const lower = trimmed.toLowerCase()
  if (lower === 'baby') return <Baby className="w-6 h-6 text-white" />
  if (lower === 'users') return <Users className="w-6 h-6 text-white" />
  if (lower === 'heart') return <Heart className="w-6 h-6 text-white" />
  if (lower === 'sparkles' || lower === 'stars') return <Sparkles className="w-6 h-6 text-white" />

  return <i className={`bi bi-${trimmed} text-2xl text-white leading-none`} />
}

function splitHeroTitle(fullTitle: string): { title: string; titleHighlight?: string } {
  const words = fullTitle.trim().split(/\s+/)
  if (words.length <= 1) {
    return { title: fullTitle }
  }
  const lastWord = words.pop()
  return {
    title: words.join(' '),
    titleHighlight: lastWord,
  }
}

export interface ProgrammeDetailPageProps {
  slug?: string
  journeyId?: number | string
}

export default function ProgrammeDetailPage({ slug: propSlug, journeyId: propJourneyId }: ProgrammeDetailPageProps = {}) {
  const params = useParams<{ slug?: string }>()
  const [queryId, setQueryId] = useState<string | null>(
    propJourneyId !== undefined && propJourneyId !== null ? String(propJourneyId) : null
  )
  const [hasResolvedQuery, setHasResolvedQuery] = useState<boolean>(
    propJourneyId !== undefined && propJourneyId !== null
  )
  const [journeys, setJourneys] = useState<AcademicJourneyItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  // Read ?id= query parameter on client without Suspense bailout in static export
  useEffect(() => {
    if (typeof window === 'undefined') return

    const syncQueryId = () => {
      const searchParams = new URLSearchParams(window.location.search)
      const idFromUrl = searchParams.get('id')
      setQueryId(
        idFromUrl ||
          (propJourneyId !== undefined && propJourneyId !== null ? String(propJourneyId) : null)
      )
      setHasResolvedQuery(true)
    }

    syncQueryId()
    window.addEventListener('popstate', syncQueryId)
    return () => window.removeEventListener('popstate', syncQueryId)
  }, [propJourneyId])

  const fetchJourneysData = useCallback(async () => {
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
      console.warn('Failed to load academic journey details:', err)
      setError('Unable to load Academic Journey details at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchJourneysData()
  }, [fetchJourneysData])

  const activeJourneys = useMemo(() => {
    return journeys
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [journeys])

  const resolvedSlug = propSlug || (typeof params?.slug === 'string' ? params.slug : undefined)

  const selectedJourney = useMemo(() => {
    if (activeJourneys.length === 0 || !hasResolvedQuery) return null

    // 1. Prefer exact ID match when ID is provided (query param ?id= or prop)
    if (queryId) {
      const byId = activeJourneys.find((item) => String(item.id) === String(queryId))
      if (byId) return byId
    }

    // 2. Match by slug (explicit slug or slugified title)
    if (resolvedSlug && resolvedSlug !== 'detail') {
      const normalizedTarget = slugifyText(resolvedSlug)
      const bySlug = activeJourneys.find((item) => {
        const itemSlug = slugifyText(item.slug || item.title)
        return itemSlug === normalizedTarget
      })
      if (bySlug) return bySlug
    }

    // 3. Fallback to first active journey if no explicit ID/slug mismatch or generic route
    if (!queryId && (!resolvedSlug || resolvedSlug === 'detail')) {
      return activeJourneys[0]
    }

    return null
  }, [activeJourneys, hasResolvedQuery, queryId, resolvedSlug])

  useEffect(() => {
    if (selectedJourney) {
      AOS.refresh()
    }
  }, [selectedJourney])

  const imgUrl = selectedJourney
    ? resolveBackendImageUrl(selectedJourney.image_path || selectedJourney.image_url, API_BASE_URL)
    : '/images/campus-building.jpg'

  const highlights = useMemo(
    () => parseStringList(selectedJourney?.highlights),
    [selectedJourney?.highlights]
  )

  const descriptionParagraphs = useMemo(() => {
    if (!selectedJourney?.description) return []
    return selectedJourney.description
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean)
  }, [selectedJourney?.description])

  const heroTitleParts = useMemo(
    () => splitHeroTitle(selectedJourney?.title || 'Academic Journey'),
    [selectedJourney?.title]
  )

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Header / Navbar */}
      <Navbar activePage="academics" />

      <main className="flex-1">
        {/* Loading State */}
        {(isLoading || !hasResolvedQuery) && (
          <div className="animate-pulse">
            <div className="h-[55vh] min-h-[380px] bg-[#031c3f]/90 flex items-center justify-center px-4">
              <div className="max-w-3xl w-full space-y-4 text-center">
                <div className="h-4 bg-white/20 rounded-full w-40 mx-auto" />
                <div className="h-10 bg-white/20 rounded w-3/4 mx-auto" />
                <div className="h-5 bg-white/15 rounded w-2/3 mx-auto" />
              </div>
            </div>
            <section className="py-14 sm:py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="h-4 bg-slate-200 rounded w-48" />
                  <div className="h-9 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-100 rounded w-full" />
                  <div className="h-4 bg-slate-100 rounded w-5/6" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="h-12 bg-slate-100 rounded-xl" />
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <div className="aspect-[4/4.6] rounded-3xl bg-slate-200" />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Error State */}
        {!isLoading && hasResolvedQuery && error && (
          <section className="py-24 px-4 bg-white">
            <div
              className="max-w-lg mx-auto text-center p-8 rounded-3xl bg-red-50/70 border border-red-100"
              role="alert"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#031c3f] mb-1">
                Unable to Load Academic Journey
              </h2>
              <p className="text-sm text-red-700 mb-5">{error}</p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={fetchJourneysData}
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] transition-colors cursor-pointer"
                >
                  Try Again
                </button>
                <Link
                  href="/academics#programmes"
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#031c3f] bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  Back to Academics
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Empty / Not Found State */}
        {!isLoading && hasResolvedQuery && !error && !selectedJourney && (
          <section className="py-24 px-4 bg-white">
            <div className="max-w-lg mx-auto text-center p-8 rounded-3xl bg-slate-50 border border-slate-200/80">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-[#031c3f] mb-1">
                Academic Journey Not Found
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                The requested academic journey details are not available right now.
              </p>
              <Link
                href="/academics#programmes"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#031c3f] hover:bg-[#e31e24] transition-colors"
              >
                <span>View All Programmes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        )}

        {/* Loaded Dynamic Content */}
        {!isLoading && !error && selectedJourney && (
          <>
            {/* 2. Hero Section */}
            <PageHero
              bannerSlug="academics"
              breadcrumb="Academic Journey"
              title={heroTitleParts.title}
              titleHighlight={heroTitleParts.titleHighlight}
              titleStyle={{ lineHeight: '52px' }}
              titleClassName="leading-[52px] sm:leading-[52px] lg:leading-[52px]"
              subtitle={selectedJourney.age_group || undefined}
              description={
                selectedJourney.lead_text ||
                descriptionParagraphs[0] ||
                undefined
              }
              descriptionStyle={{ lineHeight: '26px' }}
              descriptionClassName="leading-[26px] sm:leading-[26px]"
              imageSrc={imgUrl}
              imageAlt={selectedJourney.title}
            />

            {/* 3. Detailed Programme Section: Left Side Content & Right Side Image */}
            <section className="py-14 sm:py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                  {/* Left Column: Left Side Content */}
                  <div className="lg:col-span-7" data-aos="fade-right">
                    {/* Eyebrow */}
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                      <span
                        style={{ fontSize: '13px', lineHeight: '23px' }}
                        className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                      >
                        ACADEMIC JOURNEY
                        {selectedJourney.age_group ? ` • ${selectedJourney.age_group}` : ''}
                      </span>
                    </div>

                    {/* Main Heading */}
                    <h2
                      style={{ fontSize: '38px', lineHeight: '48px' }}
                      className="text-2xl sm:text-3xl lg:text-[38px] font-bold text-[#031c3f] tracking-tight leading-[48px] sm:leading-[48px] lg:leading-[48px] mb-5"
                    >
                      {selectedJourney.title}{' '}
                      <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>
                        Curriculum
                      </span>
                    </h2>

                    {/* Lead Text & Description Paragraphs */}
                    <div className="space-y-4 mb-8">
                      {selectedJourney.lead_text && selectedJourney.lead_text.trim() && (
                        <p
                          style={{ fontSize: '15px', lineHeight: '25px' }}
                          className="text-slate-800 text-[15px] leading-[25px] font-medium border-l-4 border-[#e31e24] pl-4 py-1"
                        >
                          {selectedJourney.lead_text}
                        </p>
                      )}

                      {descriptionParagraphs.map((para, i) => (
                        <p
                          key={i}
                          style={{ fontSize: '15px', lineHeight: '25px' }}
                          className={
                            !selectedJourney.lead_text && i === 0
                              ? 'text-slate-800 text-[15px] leading-[25px] font-medium border-l-4 border-[#e31e24] pl-4 py-1 whitespace-pre-line'
                              : 'text-[#111] text-[15px] leading-[25px] whitespace-pre-line'
                          }
                        >
                          {para}
                        </p>
                      ))}
                    </div>

                    {/* Curriculum & Learning Highlights */}
                    {highlights.length > 0 && (
                      <div className="space-y-3 mb-8">
                        <div className="flex items-center gap-2 text-[#031c3f] font-bold text-xs uppercase tracking-wider">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#e31e24]" />
                          <span style={{ fontSize: '13px', lineHeight: '23px' }}>
                            Curriculum & Learning Highlights
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {highlights.map((highlight, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-red-200/80 transition-all duration-200"
                            >
                              <div className="w-5 h-5 rounded-full bg-[#feecee] text-[#e31e24] flex items-center justify-center shrink-0 mt-0.5">
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              </div>
                              <span
                                style={{ fontSize: '13.5px', lineHeight: '23.5px' }}
                                className="text-[13.5px] text-[#111] leading-snug font-medium"
                              >
                                {highlight}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action CTAs */}
                    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
                      <Link
                        href="/admissions"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] shadow-lg shadow-red-600/25 transition-all duration-200 active:scale-95"
                      >
                        <span>Apply for Admission</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>

                      <Link
                        href="/academics#programmes"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[#111] hover:text-[#031c3f] bg-slate-100 hover:bg-slate-200/80 transition-colors"
                      >
                        <span>View All Programmes</span>
                      </Link>
                    </div>
                  </div>

                  {/* Right Column: Right Side Image */}
                  <div className="lg:col-span-5" data-aos="fade-left">
                    <div className="relative mx-auto max-w-md lg:max-w-none">
                      {/* Card Container */}
                      <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/90 shadow-xl group">
                        {/* Programme Image Frame */}
                        <div className="relative aspect-[4/4.6] w-full overflow-hidden bg-slate-100">
                          <SchoolImage
                            src={imgUrl}
                            alt={selectedJourney.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            fallbackText={selectedJourney.title}
                            fallbackBg="from-slate-200 to-slate-300"
                          />

                          {/* Cinematic Gradient Vignette */}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#031c3f] via-[#031c3f]/40 to-transparent pointer-events-none" />

                          {/* Floating Badge in Bottom Overlay */}
                          <div className="absolute bottom-5 inset-x-5 z-10 flex items-end gap-3.5">
                            <div
                              style={{ backgroundColor: 'rgb(6, 60, 163)' }}
                              className="w-12 h-12 rounded-2xl text-white shadow-lg border-2 border-white flex items-center justify-center shrink-0"
                            >
                              {renderJourneyIcon(selectedJourney.icon)}
                            </div>
                            <div className="min-w-0 flex-1">
                              {selectedJourney.age_group && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#e31e24] text-white shadow-sm shadow-red-600/30 mb-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                  {selectedJourney.age_group}
                                </span>
                              )}
                              <h3 className="text-xl font-bold text-white tracking-tight leading-snug drop-shadow-sm">
                                {selectedJourney.title}
                              </h3>
                            </div>
                          </div>
                        </div>

                        {/* Image Footer Details */}
                        <div className="p-5 bg-white border-t border-slate-100 flex items-center justify-between text-xs text-[#111]">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>{selectedJourney.lead_text || 'Experiential Learning'}</span>
                          </div>
                          <span className="text-[11px] font-medium text-[#111]">JRS Campus</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* 5. Footer */}
      <Footer />
    </div>
  )
}
