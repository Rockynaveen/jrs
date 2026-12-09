'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Play, X, Megaphone, FileText } from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getNewsTicker, getHeroSlider } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { NewsTickerItem, HeroSlideItem, HeroGlobalData } from '@/types/home.types'

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)

  // Dynamic Hero Slider state from backend API
  const [slidesData, setSlidesData] = useState<HeroSlideItem[]>([])
  const [heroData, setHeroData] = useState<HeroGlobalData | null>(null)
  const [isHeroLoading, setIsHeroLoading] = useState(true)

  // Dynamic News Ticker state from backend API
  const [newsItems, setNewsItems] = useState<NewsTickerItem[]>([])
  const [isNewsLoading, setIsNewsLoading] = useState(true)

  // Helper to resolve absolute or relative image URLs from backend
  const resolveImageUrl = (path?: string | null): string | null => {
    if (!path || typeof path !== 'string') return null
    const trimmed = path.trim()
    if (!trimmed) return null
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed
    }
    const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    return `${base}${cleanPath}`
  }

  // Fetch Hero Slider data from API
  useEffect(() => {
    let isMounted = true

    const fetchHeroData = async () => {
      try {
        const response = await getHeroSlider()
        if (isMounted && response?.success) {
          if (Array.isArray(response.data)) {
            setSlidesData(response.data)
          }
          if (response.hero) {
            setHeroData(response.hero)
          }
        }
      } catch (error) {
        console.error('Failed to load hero slider items:', error)
      } finally {
        if (isMounted) {
          setIsHeroLoading(false)
        }
      }
    }

    fetchHeroData()

    return () => {
      isMounted = false
    }
  }, [])

  // Fetch News Ticker data from API
  useEffect(() => {
    let isMounted = true

    const fetchNews = async () => {
      try {
        const response = await getNewsTicker()
        if (isMounted && response?.success && Array.isArray(response.data)) {
          const validItems = response.data.filter(
            (item): item is NewsTickerItem =>
              Boolean(item && typeof item.title === 'string' && item.title.trim().length > 0)
          )
          setNewsItems(validItems)
        }
      } catch (error) {
        console.warn('Failed to load news ticker items:', error)
      } finally {
        if (isMounted) {
          setIsNewsLoading(false)
        }
      }
    }

    fetchNews()

    return () => {
      isMounted = false
    }
  }, [])

  // Active news ticker items sorted by sort_order ascending
  const activeNewsItems = useMemo(() => {
    return [...newsItems]
      .filter(
        (item) =>
          item.is_active === undefined ||
          item.is_active === true ||
          (item.is_active as unknown) === 1
      )
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [newsItems])

  // Sort slides by sort_order ascending
  const sortedSlides = useMemo(() => {
    return [...slidesData]
      .filter((s) => Boolean(s && typeof s.image_path === 'string' && s.image_path.trim().length > 0))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [slidesData])

  // Ensure activeSlide stays within bounds
  useEffect(() => {
    if (sortedSlides.length === 0) {
      setActiveSlide(0)
    } else if (activeSlide >= sortedSlides.length) {
      setActiveSlide(0)
    }
  }, [sortedSlides.length, activeSlide])

  // Automatic slide progression every 5 seconds (pauses only when video modal is open or <= 1 slide)
  useEffect(() => {
    if (isVideoModalOpen || sortedSlides.length <= 1) return
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sortedSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [activeSlide, isVideoModalOpen, sortedSlides.length])

  // Handle escape key and body scroll lock for video popup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsVideoModalOpen(false)
      }
    }

    if (isVideoModalOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isVideoModalOpen])

  // Current active slide (if any)
  const currentSlide = sortedSlides[activeSlide] || sortedSlides[0] || null

  // Dynamic experience badge from current slide or hero data
  const experienceBadgeUrl = resolveImageUrl(
    currentSlide?.experience_badge_image || heroData?.experience_badge_image
  )

  // Dynamic button properties from API
  const primaryButtonText =
    currentSlide?.primary_button_text ||
    heroData?.primary_button_text ||
    'Admissions 2027-28'

  const secondaryButtonText =
    currentSlide?.secondary_button_text ||
    heroData?.secondary_button_text ||
    'Take a Virtual Tour'

  const secondaryButtonUrl =
    currentSlide?.secondary_button_url ||
    heroData?.secondary_button_url ||
    null

  // Video embed URL for modal popup
  const modalVideoUrl = useMemo(() => {
    if (
      secondaryButtonUrl &&
      (secondaryButtonUrl.includes('youtube.com') || secondaryButtonUrl.includes('youtu.be'))
    ) {
      const match = secondaryButtonUrl.match(
        /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
      )
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0&modestbranding=1`
      }
      return secondaryButtonUrl
    }
    return 'https://www.youtube.com/embed/LBvByB-S0O4?autoplay=1&rel=0&modestbranding=1'
  }, [secondaryButtonUrl])

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden flex flex-col justify-between bg-black min-h-[360px] sm:min-h-[400px] h-[calc(100vh-4rem)] sm:h-[calc(100vh-5rem)] md:h-[calc(100vh-122px)] [height:calc(100dvh-4rem)] sm:[height:calc(100dvh-5rem)] md:[height:calc(100dvh-122px)]"
    >
      {/* Background Hero Slider Images (full section width & height) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#031127] via-[#051c3d] to-black">
        {isHeroLoading && sortedSlides.length === 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#031c3f] via-[#0a2559] to-[#031127] animate-pulse"
          />
        )}
        {sortedSlides.map((slide, idx) => {
          const imgUrl = resolveImageUrl(slide.image_path)
          if (!imgUrl) return null

          return (
            <div
              key={`${slide.id ?? 'slide'}-${slide.slide_index ?? idx}-${idx}`}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                activeSlide === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <SchoolImage
                src={imgUrl}
                alt={`JRS International School Slide ${idx + 1}`}
                className="w-full h-full object-cover object-center"
                fallbackText="JRS International School"
                fallbackBg="from-slate-800 via-slate-900 to-black"
                priority={idx === 0}
              />
            </div>
          )
        })}
      </div>

      {/* Latest News Marquee Ticker (Below Header, Attached to the End) */}
      <div
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.45)' }}
        className="relative z-20 w-full max-w-full overflow-hidden border-b border-white/15 flex items-stretch shrink-0 pl-0 pr-2 sm:pr-6"
      >
        <div className="flex items-center gap-1.5 shrink-0 bg-[#dc2626] text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-sm z-10 self-stretch">
          <Megaphone className="w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0 animate-bounce" />
          <span>News</span>
        </div>
        <div className="flex-1 min-w-0 max-w-full overflow-hidden ml-2 sm:ml-3 flex items-center py-1.5 sm:py-2">
          {isNewsLoading ? (
            <div className="w-full text-xs sm:text-[13.5px] font-normal text-white/70 italic font-['Inter',sans-serif]">
              Loading announcements...
            </div>
          ) : activeNewsItems.length > 0 ? (
            <marquee
              behavior="scroll"
              direction="left"
              scrollamount="6"
              className="w-full max-w-full text-xs sm:text-[13.5px] font-normal text-white/95 cursor-pointer block leading-normal font-['Inter',sans-serif]"
              style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400 }}
              onMouseEnter={(e: any) => e.currentTarget.stop()}
              onMouseLeave={(e: any) => e.currentTarget.start()}
            >
              {(['main', 'loop'] as const).map((pass, passIdx) => (
                <React.Fragment key={pass}>
                  {passIdx > 0 && <span className="text-white/40">•</span>}
                  <span
                    className={`inline-flex items-center gap-5 sm:gap-8 ${
                      passIdx === 0 ? 'pr-5 sm:pr-8' : 'pl-5 sm:pl-8'
                    }`}
                  >
                    {activeNewsItems.map((item, idx) => {
                      const rawPdf = item.pdf_url?.trim() || item.pdf_path?.trim() || ''
                      const resolvedPdfUrl = rawPdf
                        ? resolveBackendImageUrl(rawPdf, API_BASE_URL, '')
                        : ''
                      const targetUrl = resolvedPdfUrl || item.link_url?.trim() || ''
                      const cleanTitle = item.title.replace(/^\s*★\s*/, '')
                      const badgeText = item.badge_text?.trim()
                      const showBadge =
                        Boolean(badgeText) && badgeText!.toUpperCase() !== 'NEWS'

                      return (
                        <React.Fragment key={`${pass}-${item.id}`}>
                          {idx > 0 && <span className="text-white/30">•</span>}
                          {targetUrl ? (
                            <a
                              href={targetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 underline underline-offset-2 hover:text-[#f59e0b] transition-colors"
                            >
                              <span className="text-[#f59e0b] font-bold">★</span>
                              {showBadge && (
                                <span className="px-1.5 py-0.5 rounded bg-[#f59e0b]/20 border border-[#f59e0b]/40 text-[#fbbf24] text-[10px] font-bold uppercase tracking-wider no-underline">
                                  {badgeText}
                                </span>
                              )}
                              <span>{cleanTitle}</span>
                              {resolvedPdfUrl && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-semibold uppercase tracking-wide no-underline">
                                  <FileText className="w-2.5 h-2.5" />
                                  <span>PDF</span>
                                </span>
                              )}
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-2">
                              <span className="text-[#f59e0b] font-bold">★</span>
                              {showBadge && (
                                <span className="px-1.5 py-0.5 rounded bg-[#f59e0b]/20 border border-[#f59e0b]/40 text-[#fbbf24] text-[10px] font-bold uppercase tracking-wider">
                                  {badgeText}
                                </span>
                              )}
                              <span>{cleanTitle}</span>
                            </span>
                          )}
                        </React.Fragment>
                      )
                    })}
                  </span>
                </React.Fragment>
              ))}
            </marquee>
          ) : (
            <div className="w-full text-xs sm:text-[13.5px] font-normal text-white/70 italic font-['Inter',sans-serif]">
              No current announcements at this time.
            </div>
          )}
        </div>
      </div>

      {/* Main Hero Slider Content Area */}
      <div className="relative z-10 flex-1 w-full flex items-end">
        {/* Dynamic Experience Emblem Badge - Right Top Floating */}
        {experienceBadgeUrl && (
          <div className="absolute top-2.5 sm:top-4 lg:top-6 right-2.5 sm:right-6 lg:right-8 z-20 pointer-events-auto">
            <div className="group relative select-none animate-float">
              {/* Ambient golden glow behind the emblem */}
              <div className="absolute -inset-1.5 sm:-inset-2.5 rounded-full bg-amber-400/30 blur-lg sm:blur-xl opacity-75 group-hover:opacity-100 group-hover:scale-125 transition-all duration-500 -z-10 pointer-events-none" />

              <img
                src={experienceBadgeUrl}
                alt="JRS International School Experience Badge"
                className="w-11 sm:w-14 md:w-[72px] lg:w-[86px] xl:w-[94px] h-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] group-hover:scale-105 active:scale-95 transition-transform duration-300 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Hero CTA Buttons at Bottom of Hero Section */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4 sm:pb-5 md:pb-6 lg:pb-8 pt-2 sm:pt-4 w-full">
          <div className="max-w-xl lg:max-w-2xl text-left">
            {/* CTA Buttons - Pure Glassmorphism without background */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3.5 lg:gap-4 w-full sm:w-auto">
              {/* Primary Action Button (Admissions) */}
              <Link
                href="/admissions"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 lg:px-7 py-2 sm:py-2.5 lg:py-3 rounded-full text-xs sm:text-[13px] lg:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 hover:border-white/50 shadow-lg shadow-black/20 active:scale-95 transition-all duration-300 text-center group cursor-pointer"
              >
                <span>{primaryButtonText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* Secondary Action Button */}
              {secondaryButtonUrl &&
              (secondaryButtonUrl.startsWith('http://') || secondaryButtonUrl.startsWith('https://')) &&
              !secondaryButtonUrl.includes('youtube.com') &&
              !secondaryButtonUrl.includes('youtu.be') ? (
                <a
                  href={secondaryButtonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 lg:px-7 py-2 sm:py-2.5 lg:py-3 rounded-full text-xs sm:text-[13px] lg:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 hover:border-white/50 shadow-lg shadow-black/20 active:scale-95 transition-all duration-300 group cursor-pointer text-center"
                >
                  <span>{secondaryButtonText}</span>
                  <Play className="w-3.5 h-3.5 fill-white text-white group-hover:scale-110 transition-transform ml-0.5" />
                </a>
              ) : secondaryButtonUrl && secondaryButtonUrl.startsWith('/') ? (
                <Link
                  href={secondaryButtonUrl}
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 lg:px-7 py-2 sm:py-2.5 lg:py-3 rounded-full text-xs sm:text-[13px] lg:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 hover:border-white/50 shadow-lg shadow-black/20 active:scale-95 transition-all duration-300 group cursor-pointer text-center"
                >
                  <span>{secondaryButtonText}</span>
                  <Play className="w-3.5 h-3.5 fill-white text-white group-hover:scale-110 transition-transform ml-0.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsVideoModalOpen(true)}
                  aria-label="Play virtual campus tour video"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 lg:px-7 py-2 sm:py-2.5 lg:py-3 rounded-full text-xs sm:text-[13px] lg:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 hover:border-white/50 shadow-lg shadow-black/20 active:scale-95 transition-all duration-300 group cursor-pointer text-center"
                >
                  <span>{secondaryButtonText}</span>
                  <Play className="w-3.5 h-3.5 fill-white text-white group-hover:scale-110 transition-transform ml-0.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Magnified Virtual Tour Video Modal Popup */}
      {isVideoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setIsVideoModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Virtual Tour Video"
        >
          <div
            className="relative w-full max-w-5xl bg-[#031c3f] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/20 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-r from-[#031c3f] to-[#0a2f64] border-b border-white/10 text-white">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#e31e24] animate-pulse" />
                <h3 className="text-sm sm:text-base font-bold tracking-tight">
                  JRS International School — Campus Virtual Tour
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                aria-label="Close virtual tour video"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Magnified 16:9 Video Container */}
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={modalVideoUrl}
                title="JRS International School Virtual Tour"
                className="absolute inset-0 w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

