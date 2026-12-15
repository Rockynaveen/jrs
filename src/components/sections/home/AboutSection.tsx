'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { getAbout } from '@/services/home.service'
import type { AboutData } from '@/types/home.types'

const ABOUT_YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/V0bKrU8_XFY?rel=0&modestbranding=1'

interface AboutSectionProps {
  variant?: 'home' | 'about'
}

export default function AboutSection({ variant = 'home' }: AboutSectionProps) {
  const [about, setAbout] = useState<AboutData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAboutData = useCallback(async () => {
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
      setError('Failed to load About section')
      setAbout(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAboutData()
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex animate-pulse">
              <div className="aspect-video lg:aspect-auto w-full lg:h-full lg:min-h-[340px] bg-slate-200 rounded-2xl" />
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          
          {/* Left Column: Embedded About Us Video aligned to full height up to ABOUT JRS */}
          <div className="lg:col-span-6 flex">
            <div className="relative aspect-video lg:aspect-auto w-full lg:h-full lg:min-h-[340px] overflow-hidden bg-black shadow-md rounded-2xl border border-slate-200/80">
              <iframe
                src={ABOUT_YOUTUBE_EMBED_URL}
                title={about.video_title || about.title || 'JRS International School Video'}
                className="absolute inset-0 w-full h-full border-0"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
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
    </section>
  )
}
