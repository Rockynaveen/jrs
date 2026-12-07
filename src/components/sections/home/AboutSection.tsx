'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Play, X } from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getAbout } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { AboutData } from '@/types/home.types'

interface AboutSectionProps {
  variant?: 'home' | 'about'
}

// Helper to resolve absolute or relative image URLs from backend
function resolveImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

// Helper to safely convert YouTube watch/share URLs to autoplay embed URLs
function getEmbedUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (trimmed.includes('youtube.com/embed/')) {
    return trimmed.includes('autoplay') ? trimmed : `${trimmed}${trimmed.includes('?') ? '&' : '?'}autoplay=1&rel=0`
  }
  if (trimmed.includes('youtube.com/watch?v=')) {
    const videoId = trimmed.split('watch?v=')[1]?.split('&')[0]
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
  }
  if (trimmed.includes('youtu.be/')) {
    const videoId = trimmed.split('youtu.be/')[1]?.split('?')[0]
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
  }
  return trimmed
}

export default function AboutSection({ variant = 'home' }: AboutSectionProps) {
  const [about, setAbout] = useState<AboutData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)

  const fetchAboutData = useCallback(async (retryCount = 0) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getAbout()
      const data = response?.data
      const isActive =
        data &&
        (data.is_active === true ||
          (data.is_active as any) === 1 ||
          (data.is_active as any) === '1')

      if (isActive && data) {
        setAbout(data)
      } else {
        setAbout(null)
      }
    } catch (err) {
      console.error('Failed to load about content:', err)
      if (retryCount < 2) {
        setTimeout(() => fetchAboutData(retryCount + 1), 1500)
        return
      }
      setError('Failed to load About section')
      setAbout(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAboutData(0)
  }, [fetchAboutData])

  // Refresh AOS after data loads so elements animate properly
  useEffect(() => {
    if (about && typeof window !== 'undefined') {
      import('aos')
        .then((AOS) => {
          AOS.default.refresh()
        })
        .catch(() => {})
    }
  }, [about])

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

  const sectionId = variant === 'about' ? 'our-story' : 'about'
  const sectionPadding = variant === 'about' ? 'py-[50px]' : 'py-10'
  const paragraphClass =
    variant === 'about'
      ? 'text-[#111] text-[15px] sm:text-[16px] sm:leading-[26px] lg:text-[16px] lg:leading-[26px]'
      : 'text-[#111] text-[14px] sm:text-[15px] leading-[25px]'

  // Loading skeleton matching the exact composition
  if (isLoading) {
    return (
      <section id={sectionId} className={`${sectionPadding} bg-white overflow-hidden`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-4 animate-pulse">
              <div className="col-span-6 aspect-[3/4.4] bg-slate-200 rounded-2xl" />
              <div className="col-span-6 aspect-[3/4.4] bg-slate-200 rounded-2xl" />
            </div>
            <div className="lg:col-span-6 space-y-4 lg:pl-4 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-28" />
              <div className="h-9 bg-slate-200 rounded w-4/5" />
              <div className="space-y-2 pt-2">
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-5/6" />
                <div className="h-4 bg-slate-100 rounded w-4/5" />
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-3/4" />
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // Hide section if error or if not active
  if (error || !about || !about.is_active) {
    return null
  }

  return (
    <section id={sectionId} className={`${sectionPadding} bg-white overflow-hidden`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Exact reference composition (Left tall photo, Right photo, Video card below right photo) */}
          <div className="lg:col-span-6 relative pb-6 sm:pb-8">
            <div className="relative grid grid-cols-12 gap-3 sm:gap-4 items-start">
              
              {/* Image 1 (Left - Portrait photo) */}
              <div className="col-span-6">
                <div className="relative aspect-[3/4.4] w-full overflow-hidden bg-slate-100 shadow-md rounded-2xl">
                  <SchoolImage
                    src={resolveImageUrl(about.image_1_url)}
                    alt={about.title || 'JRS International School'}
                    className="w-full h-full object-cover object-center"
                    fallbackText={about.title || 'JRS Students'}
                    fallbackBg="from-slate-100 via-blue-50 to-slate-200"
                  />
                </div>
              </div>

              {/* Right Side: Image 2 + Video card below it */}
              <div className="col-span-6">
                <div className="relative aspect-[3/4.4] w-full overflow-hidden bg-slate-100 shadow-md rounded-2xl">
                  <SchoolImage
                    src={resolveImageUrl(about.image_2_url)}
                    alt={about.title || 'JRS International School Campus'}
                    className="w-full h-full object-cover object-center"
                    fallbackText={about.title || 'JRS Campus'}
                    fallbackBg="from-slate-100 via-amber-50 to-slate-200"
                  />
                </div>
              </div>

              {/* Floating Glassmorphism Video Card */}
              <div
                className="col-span-12 sm:col-span-auto sm:absolute sm:bottom-0 sm:right-0 sm:left-[28%] z-20 p-4 sm:p-5 mt-3 sm:mt-0 transition-all duration-300 hover:-translate-y-1 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.42)',
                  backdropFilter: 'blur(16px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  boxShadow: '0 16px 36px 0 rgba(0, 0, 0, 0.25), inset 0 1px 1px 0 rgba(255, 255, 255, 0.2)',
                }}
              >
                <p className="text-[13px] sm:text-sm font-bold text-white drop-shadow-sm leading-snug mb-3">
                  {about.video_title || 'Watch a video about how we work and try for our students'}
                </p>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsVideoModalOpen(true)}
                    className="text-xs sm:text-[13px] font-semibold text-white/90 hover:text-[#e31e24] transition-colors cursor-pointer shrink-0"
                  >
                    Play video
                  </button>

                  {/* Horizontal line */}
                  <div className="flex-1 h-[1px] bg-white/20 mx-2" />

                  {/* Circular Play Button */}
                  <button
                    type="button"
                    onClick={() => setIsVideoModalOpen(true)}
                    aria-label="Play campus tour video"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#e31e24] hover:bg-white hover:text-[#e31e24] text-white flex items-center justify-center transition-all duration-200 shadow-md hover:scale-105 cursor-pointer shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Standardized typography & theme styling */}
          <div className="lg:col-span-6 space-y-5 lg:pl-4">
            <div>
              {/* Eyebrow: Tagline */}
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
                  {about.tagline || 'ABOUT JRS'}
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>

              {/* Main Heading: title + title_highlight */}
              <h2
                style={{ lineHeight: '50px' }}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                {about.title}{' '}
                {about.title_highlight && (
                  <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>
                    {about.title_highlight}
                  </span>
                )}
              </h2>
            </div>

            {/* Paragraph 1 */}
            {about.description_p1 && (
              <p className={paragraphClass}>
                {about.description_p1}
              </p>
            )}

            {/* Paragraph 2 */}
            {about.description_p2 && (
              <p className={paragraphClass}>
                {about.description_p2}
              </p>
            )}

            {/* Read more Link */}
            <div className="pt-2">
              {variant === 'about' ? (
                <a
                  href="#vision-mission"
                  className="inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#031c3f] hover:text-[#e31e24] group transition-colors cursor-pointer"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span className="underline underline-offset-4 decoration-1 decoration-[#e31e24]">Read more</span>
                </a>
              ) : (
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2.5 text-sm sm:text-base font-semibold text-[#031c3f] hover:text-[#e31e24] group transition-colors"
                >
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                  <span className="underline underline-offset-4 decoration-1 decoration-[#e31e24]">Read more</span>
                </Link>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Video Modal Popup */}
      {isVideoModalOpen && about.video_url && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-10 bg-black/85 backdrop-blur-md animate-fade-in"
          onClick={() => setIsVideoModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Campus Virtual Tour Video"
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
                  {about.video_title || 'JRS International School — Campus Virtual Tour'}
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

            {/* Video Container */}
            <div className="relative w-full aspect-video bg-black">
              <iframe
                src={getEmbedUrl(about.video_url)}
                title={about.video_title || 'JRS International School Virtual Tour'}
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
