

'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ChevronRight,
  ChevronLeft,
  X,
  FlaskConical,
  Brain,
  Laptop,
  ShieldCheck,
  Sparkles,
  Lightbulb,
  Layers,
  Monitor,
  Users,
  Cpu,
  BookOpen,
  Compass,
  GraduationCap,
  Trophy,
  Activity,
  Target,
  Award,
  MapPin,
  Video,
  UserCheck,
  Bus,
  Building2,
  Wifi,
  HeartPulse,
  AlertCircle,
  ArrowLeft,
  ZoomIn,
  Images,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SchoolImage from '@/components/common/SchoolImage'
import { getFacilities } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl, slugifyText, parseStringList, getFacilitySlug } from '@/lib/utils'
import type { FacilityData } from '@/types/home.types'

const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  flask: FlaskConical,
  flaskconical: FlaskConical,
  science: FlaskConical,
  brain: Brain,
  cognospace: Brain,
  laptop: Laptop,
  computer: Laptop,
  trophy: Trophy,
  sports: Trophy,
  bus: Bus,
  transport: Bus,
  activity: Activity,
  building: Building2,
  building2: Building2,
  shieldcheck: ShieldCheck,
  security: ShieldCheck,
  heartpulse: HeartPulse,
  medical: HeartPulse,
  wifi: Wifi,
  book: BookOpen,
  library: BookOpen,
  sparkles: Sparkles,
}

function getPointIcon(slug: string, idx: number, point: string) {
  if (slug === 'science-computer-labs') {
    switch (idx) {
      case 0:
        return FlaskConical
      case 1:
        return Brain
      case 2:
        return Laptop
      case 3:
        return ShieldCheck
    }
  }
  if (slug === 'smart-classrooms') {
    switch (idx) {
      case 0:
        return Sparkles
      case 1:
        return Lightbulb
      case 2:
        return Layers
      case 3:
        return Monitor
    }
  }
  if (slug === 'cognospace') {
    switch (idx) {
      case 0:
        return Sparkles
      case 1:
        return Lightbulb
      case 2:
        return Users
      case 3:
        return Cpu
    }
  }
  if (slug === 'library') {
    switch (idx) {
      case 0:
        return BookOpen
      case 1:
        return Compass
      case 2:
        return Users
      case 3:
        return GraduationCap
    }
  }
  if (slug === 'sports' || slug === 'sports-facilities') {
    switch (idx) {
      case 0:
        return Trophy
      case 1:
        return Activity
      case 2:
        return Target
      case 3:
        return Award
    }
  }
  if (slug === 'transport') {
    switch (idx) {
      case 0:
        return MapPin
      case 1:
        return Video
      case 2:
        return UserCheck
      case 3:
        return Bus
    }
  }

  const lower = point.toLowerCase()
  if (lower.includes('lab') || lower.includes('experiment')) return FlaskConical
  if (lower.includes('curiosity') || lower.includes('logic') || lower.includes('brain')) return Brain
  if (lower.includes('apparatus') || lower.includes('workstation') || lower.includes('computer')) return Laptop
  if (lower.includes('safety') || lower.includes('supervision')) return ShieldCheck
  if (lower.includes('creat') || lower.includes('innovat')) return Lightbulb
  if (lower.includes('book') || lower.includes('read') || lower.includes('library')) return BookOpen
  if (lower.includes('sport') || lower.includes('athletic')) return Trophy
  if (lower.includes('gps') || lower.includes('bus') || lower.includes('transport')) return Bus

  return Sparkles
}

function DynamicFacilityIcon({ icon, className = 'w-6 h-6' }: { icon?: string | null; className?: string }) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Building2 className={`${className} stroke-[2] text-white`} />
  }

  const trimmed = icon.trim()

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return <img src={trimmed} alt="" className="w-6 h-6 object-contain" />
  }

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

  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className={`${className} stroke-[2] text-white`} />
  }

  return <i className={`bi bi-${trimmed} text-2xl text-white leading-none`} />
}

export interface FacilityDetailPageProps {
  slug?: string
  facilityId?: number | string
}

export default function FacilityDetailPage({
  slug: propSlug,
  facilityId: propFacilityId,
}: FacilityDetailPageProps = {}) {
  const params = useParams<{ slug?: string }>()
  const [queryId, setQueryId] = useState<string | null>(
    propFacilityId !== undefined && propFacilityId !== null ? String(propFacilityId) : null
  )
  const [hasResolvedQuery, setHasResolvedQuery] = useState<boolean>(
    propFacilityId !== undefined && propFacilityId !== null
  )
  const [facilities, setFacilities] = useState<FacilityData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  // Read ?id= query parameter cleanly on client
  useEffect(() => {
    if (typeof window === 'undefined') return

    const syncQueryId = () => {
      const searchParams = new URLSearchParams(window.location.search)
      const idFromUrl = searchParams.get('id')
      setQueryId(
        idFromUrl ||
          (propFacilityId !== undefined && propFacilityId !== null
            ? String(propFacilityId)
            : null)
      )
      setHasResolvedQuery(true)
    }

    syncQueryId()
    window.addEventListener('popstate', syncQueryId)
    return () => window.removeEventListener('popstate', syncQueryId)
  }, [propFacilityId])

  const fetchFacilitiesData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getFacilities()
      if (Array.isArray(response?.data)) {
        setFacilities(response.data)
      } else if (Array.isArray(response)) {
        setFacilities(response)
      } else {
        setFacilities([])
      }
    } catch (err) {
      console.warn('Failed to load facility details:', err)
      setError('Unable to load facility details at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFacilitiesData()
  }, [fetchFacilitiesData])

  const activeFacilities = useMemo(() => {
    return facilities
      .filter((item) => item.is_active === true || (item.is_active as unknown) === 1)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [facilities])

  const resolvedSlug = propSlug || (typeof params?.slug === 'string' ? params.slug : undefined)

  const facility = useMemo(() => {
    if (activeFacilities.length === 0 || !hasResolvedQuery) return null

    // 1. Identify by ID first
    if (queryId) {
      const byId = activeFacilities.find((item) => String(item.id) === String(queryId))
      if (byId) return byId
    }

    // 2. Match by slug
    if (resolvedSlug && resolvedSlug !== 'detail') {
      const normalizedTarget = slugifyText(resolvedSlug)
      const bySlug = activeFacilities.find((item) => {
        const mappedSlug = getFacilitySlug(item.title)
        const rawSlug = slugifyText(item.title)
        return mappedSlug === normalizedTarget || rawSlug === normalizedTarget
      })
      if (bySlug) return bySlug
    }

    // 3. Fallback when no explicit mismatch
    if (!queryId && (!resolvedSlug || resolvedSlug === 'detail')) {
      return activeFacilities[0]
    }

    return null
  }, [activeFacilities, hasResolvedQuery, queryId, resolvedSlug])

  const facilitySlug = useMemo(
    () => (facility ? getFacilitySlug(facility.title) : resolvedSlug || ''),
    [facility, resolvedSlug]
  )

  const highlights = useMemo(
    () => parseStringList(facility?.highlights),
    [facility?.highlights]
  )

  const mainImageUrl = useMemo(() => {
    if (!facility?.image_path) return ''
    return resolveBackendImageUrl(facility.image_path, API_BASE_URL, '')
  }, [facility?.image_path])

  const galleryImages = useMemo(() => {
    const rawList = parseStringList(facility?.gallery_images)
    return rawList
      .map((path, idx) => ({
        url: resolveBackendImageUrl(path, API_BASE_URL, ''),
        title: `${facility?.title || 'Facility'} Gallery ${idx + 1}`,
      }))
      .filter((item) => Boolean(item.url))
  }, [facility?.gallery_images, facility?.title])

  // Combined images for lightbox navigation (main image + gallery images, deduplicated)
  const lightboxImages = useMemo(() => {
    const list: { url: string; title: string }[] = []
    if (mainImageUrl) {
      list.push({ url: mainImageUrl, title: facility?.title || 'Facility Image' })
    }
    galleryImages.forEach((img) => {
      if (!list.some((existing) => existing.url === img.url)) {
        list.push(img)
      }
    })
    return list
  }, [mainImageUrl, galleryImages, facility?.title])

  const nextLightbox = useCallback(() => {
    if (lightboxImages.length === 0) return
    setLightboxIndex((prev) => (prev + 1) % lightboxImages.length)
  }, [lightboxImages.length])

  const prevLightbox = useCallback(() => {
    if (lightboxImages.length === 0) return
    setLightboxIndex((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length)
  }, [lightboxImages.length])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') nextLightbox()
      if (e.key === 'ArrowLeft') prevLightbox()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxOpen, nextLightbox, prevLightbox])

  const openLightboxByUrl = (url: string) => {
    const foundIdx = lightboxImages.findIndex((img) => img.url === url)
    setLightboxIndex(foundIdx >= 0 ? foundIdx : 0)
    setLightboxOpen(true)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Navbar */}
      <Navbar activePage="facilities" />

      {/* 2. Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 sm:pb-24">
        {/* Loading State */}
        {(isLoading || !hasResolvedQuery) && (
          <div className="animate-pulse space-y-10">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-200 mx-auto" />
              <div className="h-9 bg-slate-200 rounded w-1/2 mx-auto" />
              <div className="h-4 bg-slate-100 rounded w-3/4 mx-auto" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col items-center space-y-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-200" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                </div>
              ))}
            </div>
            <div className="aspect-[21/9] max-w-3xl mx-auto rounded-2xl bg-slate-200" />
          </div>
        )}

        {/* Error State */}
        {!isLoading && hasResolvedQuery && error && (
          <div
            className="max-w-lg mx-auto text-center p-8 rounded-3xl bg-red-50/70 border border-red-100 my-10"
            role="alert"
          >
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#031c3f] mb-1">
              Unable to Load Facility Details
            </h2>
            <p className="text-sm text-red-700 mb-5">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={fetchFacilitiesData}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] transition-colors cursor-pointer"
              >
                Try Again
              </button>
              <Link
                href="/facilities"
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#031c3f] bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Back to Amenities
              </Link>
            </div>
          </div>
        )}

        {/* Empty / Not Found State */}
        {!isLoading && hasResolvedQuery && !error && !facility && (
          <div className="max-w-lg mx-auto text-center p-8 rounded-3xl bg-slate-50 border border-slate-200/80 my-10">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
              <Building2 className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#031c3f] mb-1">
              Facility Not Found
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              The requested campus facility details are not available right now.
            </p>
            <Link
              href="/facilities"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-[#031c3f] hover:bg-[#e31e24] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View All Facilities</span>
            </Link>
          </div>
        )}

        {/* Dynamic Facility Details */}
        {!isLoading && !error && facility && (
          <>
            {/* Facility Overview & Highlights */}
            <div className="w-full mb-10 sm:mb-14">
              <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
                {/* Facility Icon */}
                <div
                  style={{ backgroundColor: 'rgb(6, 60, 163)' }}
                  className="w-14 h-14 rounded-2xl text-white flex items-center justify-center mx-auto mb-4 shadow-md"
                >
                  <DynamicFacilityIcon icon={facility.icon} />
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#031c3f] tracking-tight mb-3">
                  {facility.title} Overview
                </h1>

                {facility.description && facility.description.trim() && (
                  <p className="text-[#111] text-sm sm:text-base font-medium leading-relaxed">
                    {facility.description}
                  </p>
                )}

                {facility.overview_description && facility.overview_description.trim() && (
                  <p className="text-[#111] text-xs sm:text-sm md:text-[15px] leading-relaxed mt-3 whitespace-pre-line">
                    {facility.overview_description}
                  </p>
                )}
              </div>

              {/* Highlights Cards with Icons */}
              {highlights.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {highlights.map((point, idx) => {
                    const IconComponent = getPointIcon(facilitySlug, idx, point)
                    return (
                      <div
                        key={idx}
                        className="group relative bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 hover:border-[#031c3f]/40 transition-all duration-300 flex flex-col items-center text-center hover:-translate-y-1"
                      >
                        <div className="w-12 h-12 rounded-xl bg-[#031c3f] text-white group-hover:bg-[#0b2959] group-hover:scale-105 flex items-center justify-center mb-4 transition-all duration-300 shrink-0">
                          <IconComponent className="w-6 h-6 stroke-[2] text-white" />
                        </div>
                        <h3 className="text-xs sm:text-[13.5px] md:text-sm font-semibold text-[#031c3f] leading-snug text-center">
                          {point}
                        </h3>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Facility Photo Showcase (Compact Featured View + Thumbnail Grid) */}
            {(mainImageUrl || galleryImages.length > 0) && (
              <section aria-label="Facility photo gallery" className="pt-4 border-t border-slate-100">
                <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#031c3f] text-[11px] font-bold uppercase tracking-wider mb-2">
                    <Images className="w-3.5 h-3.5 text-[#e31e24]" />
                    <span>Facility Showcase</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#031c3f] tracking-tight">
                    Inside {facility.title}
                  </h2>
                </div>

                {/* Compact Featured Panoramic Image */}
                {mainImageUrl && (
                  <div className={galleryImages.length > 0 ? 'mb-5 sm:mb-7' : ''}>
                    <div
                      onClick={() => openLightboxByUrl(mainImageUrl)}
                      className="group relative max-w-3xl mx-auto overflow-hidden cursor-pointer bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl transition-all duration-300"
                    >
                      <div className="relative aspect-[21/9] overflow-hidden bg-slate-100">
                        <SchoolImage
                          src={mainImageUrl}
                          alt={facility.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 block"
                          fallbackText={facility.title}
                          fallbackBg="from-slate-100 via-blue-50 to-slate-200"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />
                        <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-[#031c3f]/85 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-wider">
                          Featured View
                        </span>
                        <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#031c3f] group-hover:bg-[#e31e24] group-hover:text-white flex items-center justify-center shadow-sm transition-colors duration-200">
                          <ZoomIn className="w-4 h-4" />
                        </span>
                        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-center justify-between gap-2">
                          <span className="text-white text-xs sm:text-sm font-semibold tracking-wide drop-shadow-sm truncate">
                            {facility.title}
                          </span>
                          <span className="text-[11px] font-medium text-white/80 shrink-0">
                            Click to view
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Panoramic Gallery Strips */}
                {galleryImages.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
                    {galleryImages.map((photo, idx) => (
                      <button
                        key={`${photo.url}-${idx}`}
                        type="button"
                        onClick={() => openLightboxByUrl(photo.url)}
                        className="group text-left bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col"
                      >
                        <div className="relative aspect-[16/7] w-full overflow-hidden bg-slate-100">
                          <SchoolImage
                            src={photo.url}
                            alt={photo.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 block"
                            fallbackText={photo.title}
                            fallbackBg="from-slate-100 to-slate-200"
                          />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                            <span className="w-8 h-8 rounded-full bg-white/90 text-[#031c3f] flex items-center justify-center shadow-md">
                              <ZoomIn className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                        <div className="px-3.5 py-2 border-t border-slate-100 bg-white w-full">
                          <p className="text-xs font-semibold text-[#031c3f] truncate group-hover:text-[#e31e24] transition-colors">
                            {photo.title}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && lightboxImages[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Top Bar */}
          <div className="w-full max-w-6xl flex items-center justify-between text-white z-10">
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-bold bg-white/20 px-3 py-1 rounded-full">
                {lightboxIndex + 1} / {lightboxImages.length}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-300 hidden sm:inline">
                {lightboxImages[lightboxIndex]?.title}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#e31e24] text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close Lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Image with Navigation Arrows */}
          <div
            className="relative w-full max-w-5xl flex-1 flex items-center justify-center my-4"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxImages.length > 1 && (
              <button
                type="button"
                onClick={prevLightbox}
                className="absolute left-2 sm:-left-6 lg:-left-12 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/20 hover:bg-[#e31e24] text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
                aria-label="Previous Photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="max-h-[75vh] max-w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10">
              <img
                src={lightboxImages[lightboxIndex]?.url}
                alt={lightboxImages[lightboxIndex]?.title || 'Facility Photo'}
                className="max-h-[75vh] w-auto object-contain select-none"
              />
            </div>

            {lightboxImages.length > 1 && (
              <button
                type="button"
                onClick={nextLightbox}
                className="absolute right-2 sm:-right-6 lg:-right-12 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/20 hover:bg-[#e31e24] text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
                aria-label="Next Photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption */}
          <div
            className="w-full max-w-3xl text-center text-white pb-2 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-base sm:text-lg font-bold">
              {lightboxImages[lightboxIndex]?.title}
            </h4>
          </div>
        </div>
      )}

      {/* 3. Footer */}
      <Footer />
    </div>
  )
}
