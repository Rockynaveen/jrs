'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookOpen,
  FlaskConical,
  Brain,
  Laptop,
  Trophy,
  Bus,
  Activity,
  Building2,
  ShieldCheck,
  HeartPulse,
  Wifi,
} from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getFacilities } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl, getFacilityHref } from '@/lib/utils'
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
}

// Dynamic Icon renderer supporting image URLs, bootstrap-icons classes, and Lucide icons
function DynamicFacilityIcon({ icon, className = 'w-5.5 h-5.5 sm:w-6 sm:h-6' }: { icon?: string | null; className?: string }) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className={`${className} stroke-[2] text-white`} />
  }

  const trimmed = icon.trim()

  // 1. Image URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return <img src={trimmed} alt="" className="w-6 h-6 object-contain" />
  }

  // 2. Class names (Bootstrap Icons "bi bi-...", "bi-...", FontAwesome, etc.)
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
    return <i className={`${fullClass} text-xl sm:text-2xl text-white leading-none`} />
  }

  // 3. Lucide icon name matching
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className={`${className} stroke-[2] text-white`} />
  }

  // 4. Fallback to Bootstrap icon by name
  return <i className={`bi bi-${trimmed} text-xl sm:text-2xl text-white leading-none`} />
}

export default function FacilitiesSection() {
  const [facilities, setFacilities] = useState<FacilityData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [cardsPerView, setCardsPerView] = useState(4)
  const [isHovered, setIsHovered] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  // Fetch facilities from API
  const fetchFacilitiesData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getFacilities()
      if (response?.success && Array.isArray(response.data)) {
        setFacilities(response.data)
      } else {
        setFacilities([])
      }
    } catch (err) {
      console.error('Failed to load facilities:', err)
      setError('Unable to load facilities at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFacilitiesData()
  }, [fetchFacilitiesData])

  // Filter only active facilities and sort by sort_order ascending
  const activeFacilities = useMemo(() => {
    return facilities
      .filter((item) => item.is_active === true || (item.is_active as unknown) === 1)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [facilities])

  // Responsive cardsPerView (1 on mobile, 2 on tablet, 4 on desktop)
  useEffect(() => {
    const updateCardsPerView = () => {
      if (typeof window !== 'undefined') {
        if (window.innerWidth < 640) {
          setCardsPerView(1)
        } else if (window.innerWidth < 1024) {
          setCardsPerView(2)
        } else {
          setCardsPerView(4)
        }
      }
    }
    updateCardsPerView()
    window.addEventListener('resize', updateCardsPerView)
    return () => window.removeEventListener('resize', updateCardsPerView)
  }, [])

  const maxIndex = Math.max(0, activeFacilities.length - cardsPerView)

  // Ensure index stays valid when window is resized
  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex)
    }
  }, [maxIndex, currentIndex])

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1))
  }, [maxIndex])

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1))
  }, [maxIndex])

  // Autoplay (pauses when hovered)
  useEffect(() => {
    if (isHovered || maxIndex === 0) return
    const timer = setInterval(() => {
      nextSlide()
    }, 4500)
    return () => clearInterval(timer)
  }, [isHovered, maxIndex, nextSlide])

  // Touch swipe support for mobile/tablets
  const handleTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null
    touchStartX.current = e.targetTouches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX
  }

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return
    const distance = touchStartX.current - touchEndX.current
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50
    if (isLeftSwipe) {
      nextSlide()
    } else if (isRightSwipe) {
      prevSlide()
    }
    touchStartX.current = null
    touchEndX.current = null
  }

  return (
    <section id="facilities" className="py-12 bg-transparent relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-7 relative" data-aos="fade-up">
          {/* Eyebrow: — OUR FACILITIES — */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              OUR FACILITIES
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          {/* Heading */}
          <h2
            style={{ lineHeight: '38px' }}
            className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[38px] sm:leading-[38px] lg:leading-[38px]"
          >
            World-Class <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Infrastructure</span>
          </h2>

          {/* Subtitle */}
          <p
            style={{ margin: 0, lineHeight: '24px' }}
            className="text-[#111] text-[14.5px] sm:text-[15px] m-0 leading-[24px] sm:leading-[24px] mt-1"
          >
            Modern facilities designed to inspire, explore and grow
          </p>
        </div>

        {/* Loading State: Skeleton Cards */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm animate-pulse flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-200" />
                <div className="relative px-4 z-20 -mt-6 flex justify-center">
                  <div className="w-12 h-12 rounded-full bg-slate-300 shadow-sm" />
                </div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-5/6 mx-auto" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="text-center py-10 px-4 bg-slate-50/80 rounded-2xl border border-slate-200 max-w-md mx-auto">
            <p className="text-sm text-slate-600 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchFacilitiesData}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && activeFacilities.length === 0 && (
          <div className="text-center py-10 px-4 bg-slate-50/60 rounded-2xl border border-slate-200/80 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
              <Building2 className="w-6 h-6 text-[#031c3f]" />
            </div>
            <h3 className="text-base font-bold text-[#031c3f] mb-1">State-of-the-Art Amenities</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Campus facility updates are coming soon.
            </p>
          </div>
        )}

        {/* Active Facilities Carousel Container */}
        {!isLoading && !error && activeFacilities.length > 0 && (
          <div
            className="relative px-0 sm:px-2"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Floating Left Arrow */}
            {activeFacilities.length > cardsPerView && (
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous facility"
                className="absolute -left-3 sm:-left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#031c3f] hover:bg-[#e31e24] hover:text-white shadow-lg border border-slate-200/90 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </button>
            )}

            {/* Floating Right Arrow */}
            {activeFacilities.length > cardsPerView && (
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next facility"
                className="absolute -right-3 sm:-right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#031c3f] hover:bg-[#e31e24] hover:text-white shadow-lg border border-slate-200/90 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </button>
            )}

            {/* Overflow Hidden Viewport */}
            <div className="overflow-hidden py-4 -my-4">
              {/* Sliding Track */}
              <div
                className="flex transition-transform duration-500 ease-out -mx-2.5 sm:-mx-3"
                style={{
                  transform: `translateX(-${currentIndex * (100 / cardsPerView)}%)`,
                }}
              >
                {activeFacilities.map((facility, index) => {
                  const waveColor = index % 2 === 0 ? 'text-[#031c3f]' : 'text-[#e31e24]'
                  const iconBg = index % 2 === 0 ? 'bg-[#031c3f]' : 'bg-[#e31e24]'
                  const imgUrl = resolveBackendImageUrl(facility.image_path, API_BASE_URL, '')
                  const href = getFacilityHref(facility)

                  return (
                    <div
                      key={facility.id}
                      className="w-full sm:w-1/2 lg:w-1/4 shrink-0 px-2.5 sm:px-3 flex flex-col"
                    >
                      <Link
                        href={href}
                        style={{ boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px' }}
                        className="bg-white rounded-3xl overflow-hidden transition-all duration-300 border border-slate-100 flex flex-col h-full group hover:-translate-y-1.5 cursor-pointer w-full select-none"
                      >
                        {/* Photo with Organic Wave Cut at Bottom */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                          <SchoolImage
                            src={imgUrl}
                            alt={facility.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            fallbackText={facility.title}
                            fallbackBg="from-slate-100 via-blue-50 to-slate-200"
                          />

                          {/* Organic Colored Wave Rising on the Right */}
                          <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-none z-10">
                            <svg
                              viewBox="0 0 300 90"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              className={`w-full h-10 sm:h-12 block ${waveColor}`}
                              preserveAspectRatio="none"
                            >
                              <path
                                d="M 0,90 L 0,65 C 50,65 85,82 135,76 C 190,70 230,28 300,8 L 300,90 Z"
                                fill="currentColor"
                              />
                            </svg>
                          </div>
                        </div>

                        {/* Floating Circle Icon */}
                        <div className="relative px-4 sm:px-4.5 z-20 -mt-5 sm:-mt-6 flex justify-center">
                          <div
                            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full ${iconBg} text-white flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-110`}
                          >
                            <DynamicFacilityIcon icon={facility.icon} />
                          </div>
                        </div>

                        {/* Card Content Body (Tightly unified with minimal gap between heading & text, and compact bottom spacing) */}
                        <div className="pt-2 pb-3 sm:pb-3.5 px-3.5 sm:px-4 flex flex-col items-center text-center">
                          <div className="w-full">
                            {/* Facility Title */}
                            <h3 className="text-[15px] sm:text-[15.5px] font-bold text-[#031c3f] tracking-tight leading-tight group-hover:text-[#e31e24] transition-colors mb-1">
                              {facility.title}
                            </h3>

                            {/* Facility Description */}
                            <p
                              style={{ lineHeight: '24px' }}
                              className="text-[12.5px] sm:text-[13px] text-[#111] leading-[24px]"
                            >
                              {facility.description}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Pagination Indicators / Dots */}
            {activeFacilities.length > cardsPerView && (
              <div className="flex items-center justify-center gap-2 mt-5 sm:mt-6">
                {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      currentIndex === idx
                        ? 'w-8 bg-[#e31e24]'
                        : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
