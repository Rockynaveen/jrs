'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import Link from 'next/link'
import {
  ArrowRight,
  X,
  Newspaper,
  ZoomIn,
  Sparkles,
  ExternalLink,
  MapPin,
  AlertCircle,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import { getNewsMedia } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { NewsMediaItem } from '@/types/home.types'

function resolveImageUrl(imagePath?: string | null): string {
  if (!imagePath || typeof imagePath !== 'string') return ''
  const trimmed = imagePath.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

function formatPublishedDate(dateStr?: string | null): string {
  if (!dateStr || typeof dateStr !== 'string') return ''
  const trimmed = dateStr.trim()
  if (!trimmed) return ''
  const parsed = new Date(trimmed)
  if (!isNaN(parsed.getTime())) {
    const day = parsed.getDate().toString().padStart(2, '0')
    const month = parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
    const year = parsed.getFullYear()
    return `${day} ${month} ${year}`
  }
  return trimmed
}

function isTruthyFlag(val?: boolean | number | null): boolean {
  return val === true || val === 1
}

function ClippingImage({
  src,
  alt,
  className = '',
}: {
  src: string
  alt: string
  className?: string
}) {
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-100 text-slate-400 text-center">
        <Newspaper className="w-8 h-8 mb-1.5 text-slate-300" />
        <span className="text-xs font-medium text-slate-500 line-clamp-2 max-w-[85%]">
          {alt || 'Newspaper Clipping'}
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
      loading="lazy"
    />
  )
}

export default function MediaPage() {
  const [articles, setArticles] = useState<NewsMediaItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedArticle, setSelectedArticle] = useState<NewsMediaItem | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchMediaArticles = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getNewsMedia('latest')
      setArticles(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load news & media articles:', err)
      setError('Unable to load news & media coverage at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMediaArticles()
  }, [fetchMediaArticles])

  const visibleArticles = useMemo(() => {
    return articles
      .filter((item) => isTruthyFlag(item.is_active))
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [articles])

  useEffect(() => {
    if (visibleArticles.length > 0) {
      AOS.refresh()
    }
  }, [visibleArticles])

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArticle(null)
    }
    if (selectedArticle) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedArticle])

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-[#f59e0b] selection:text-slate-900">
      {/* 1. Navbar with active state 'media' */}
      <Navbar activePage="media" />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <PageHero
          breadcrumb="News & Media"
          title="News &"
          titleHighlight="Media"
          subtitle="JRS INTERNATIONAL SCHOOL"
          description="Explore our latest newspaper features, media coverage, achievements, and vibrant happenings from JRS International School, Hyderabad."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School News & Media"
        />

        {/* 3. Single Unified Media Section */}
        <section
          id="achievements"
          className="relative py-12 sm:py-16 bg-white overflow-hidden"
        >
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
              <div className="flex items-center justify-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span
                  style={{ fontSize: '13px', lineHeight: '23px' }}
                  className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                >
                  PRESS & MEDIA
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>
              <h2
                style={{ fontSize: '40px', lineHeight: '50px' }}
                className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                Our Achievements <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>in the News</span>
              </h2>
              <p className="mt-2 text-[#111] text-sm sm:text-[15px] max-w-2xl mx-auto leading-relaxed">
                Explore the latest newspaper features, media coverage, achievements, and vibrant happenings from JRS International School.
              </p>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-pulse"
                aria-busy="true"
                aria-label="Loading news and media articles"
              >
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/11] w-full bg-slate-200" />
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex justify-between gap-2">
                        <div className="h-3.5 bg-slate-200 rounded w-1/3" />
                        <div className="h-3.5 bg-slate-200 rounded w-1/4" />
                      </div>
                      <div className="h-5 bg-slate-200 rounded w-4/5" />
                      <div className="h-4 bg-slate-100 rounded w-full" />
                      <div className="h-4 bg-slate-100 rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!isLoading && error && (
              <div
                className="max-w-lg mx-auto text-center py-10 px-6 rounded-2xl bg-red-50/70 border border-red-100"
                role="alert"
              >
                <div className="w-11 h-11 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-red-700 mb-4">{error}</p>
                <button
                  type="button"
                  onClick={fetchMediaArticles}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-colors cursor-pointer shadow-sm"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && visibleArticles.length === 0 && (
              <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <Newspaper className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-600">
                  No news and media coverage available at this time.
                </p>
              </div>
            )}

            {/* All Media Cards Grid - 3 cards per row on desktop */}
            {!isLoading && !error && visibleArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {visibleArticles.map((article, index) => {
                  const imgUrl = resolveImageUrl(article.image_path)
                  const isFeatured = isTruthyFlag(article.is_featured)
                  const formattedDate = formatPublishedDate(article.published_date)
                  const primaryHeading = article.english_title?.trim() || article.title
                  const hasTeluguSubtitle =
                    Boolean(article.english_title?.trim()) &&
                    Boolean(article.title?.trim()) &&
                    article.english_title?.trim() !== article.title.trim()
                  const externalUrl = article.article_url?.trim() || ''

                  return (
                    <div
                      key={article.id ?? index}
                      className={`bg-white rounded-3xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col group cursor-pointer shadow-none ${
                        isFeatured
                          ? 'border-amber-300 ring-1 ring-amber-200/80 hover:border-amber-400'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      data-aos="fade-up"
                      data-aos-delay={((index % 3) + 1) * 100}
                      onClick={() => setSelectedArticle(article)}
                    >
                      <div className="relative aspect-[16/11] w-full overflow-hidden bg-slate-100 flex items-center justify-center">
                        {/* Featured Badge */}
                        {isFeatured && (
                          <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f59e0b] text-slate-950 text-[10px] font-extrabold uppercase tracking-wider shadow-md">
                            <Sparkles className="w-3 h-3" />
                            <span>Featured</span>
                          </div>
                        )}

                        {/* Full Clipping Image */}
                        <ClippingImage
                          src={imgUrl}
                          alt={primaryHeading}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Subtle Hover Zoom Overlay */}
                        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                          <div className="bg-white/95 backdrop-blur-sm text-[#031c3f] font-semibold text-xs sm:text-sm px-4 py-2 rounded-full shadow-xl flex items-center gap-2">
                            <ZoomIn className="w-4 h-4 text-[#f59e0b]" />
                            <span>Click to View Full Size</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Info Footer */}
                      <div className="p-5 sm:p-6 flex flex-col flex-1 bg-white border-t border-slate-100">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2.5">
                          <span className="font-semibold text-[#031c3f] flex items-center gap-1.5 truncate">
                            <Newspaper className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              {article.newspaper_name?.trim() || 'Press Coverage'}
                            </span>
                          </span>
                          {formattedDate && (
                            <span className="shrink-0 font-medium">{formattedDate}</span>
                          )}
                        </div>

                        {/* Primary Heading (English Title) */}
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-[#e31e24] transition-colors line-clamp-2 leading-snug mb-1.5">
                          {primaryHeading}
                        </h3>

                        {/* Original Telugu Headline */}
                        {hasTeluguSubtitle && (
                          <p className="text-xs font-semibold text-[#031c3f]/85 line-clamp-1 mb-1.5">
                            {article.title}
                          </p>
                        )}

                        {/* Description */}
                        {article.description && article.description.trim() ? (
                          <p className="text-xs sm:text-[13px] text-[#111] line-clamp-2 leading-relaxed flex-1 mb-4">
                            {article.description}
                          </p>
                        ) : (
                          <div className="flex-1 mb-4" />
                        )}

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#031c3f] group-hover:text-[#e31e24] transition-colors">
                              <span>View Clipping</span>
                              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                            </span>

                            {externalUrl && (
                              <a
                                href={externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#013aa3] hover:text-[#e31e24] hover:underline transition-colors"
                              >
                                <span>Read Article</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>

                          {article.location && article.location.trim() && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 truncate max-w-[130px]">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{article.location}</span>
                            </span>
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

        {/* 5. Section 3: Bottom Banner (Stay Connected With JRS News & Updates) */}
        <section className="py-[50px] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="relative overflow-hidden bg-gradient-to-r from-[#011a42] via-[#022868] to-[#011a42] rounded-3xl p-8 sm:p-10 lg:p-12 text-white shadow-xl shadow-blue-950/20"
              data-aos="zoom-in"
            >
              {/* Decorative Subtle Background Curves */}
              <div
                aria-hidden="true"
                className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"
              />

              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                {/* Left Side: Icon & Headline */}
                <div className="flex items-center gap-5 sm:gap-6 text-center lg:text-left">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center shrink-0 shadow-inner">
                    <Newspaper className="w-8 h-8 sm:w-10 sm:h-10 text-[#f59e0b]" />
                  </div>
                  <div>
                    <span className="inline-block text-[11px] sm:text-xs font-black tracking-widest text-[#f59e0b] uppercase mb-1">
                      NEWS
                    </span>
                    <p className="text-sm sm:text-base text-slate-300 font-normal">
                      Stay Connected With
                    </p>
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                      JRS News & Updates
                    </h3>
                  </div>
                </div>

                {/* Right Side: Two CTA Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
                  {/* View Gallery Yellow Button */}
                  <Link
                    href="/gallery"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full text-xs sm:text-sm font-extrabold text-slate-950 bg-[#f59e0b] hover:bg-[#e08e00] active:scale-95 transition-all duration-200 shadow-lg shadow-amber-500/20 text-center"
                  >
                    <span>View Gallery</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {/* School Events Blue Outline Button */}
                  <Link
                    href="/beyond"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-sm active:scale-95 transition-all duration-200 text-center"
                  >
                    <span>School Events</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Pure Magnified Image Lightbox */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedArticle(null)}
        >
          {/* Close Button in Top-Right */}
          <button
            type="button"
            onClick={() => setSelectedArticle(null)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all duration-200 cursor-pointer backdrop-blur-md shadow-2xl border border-white/20"
            aria-label="Close"
          >
            <X className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Magnified Image Container */}
          <div
            className="relative max-w-5xl w-full max-h-[92vh] flex flex-col items-center justify-center p-2 select-none gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="animate-fade-open flex items-center justify-center">
              <ClippingImage
                src={resolveImageUrl(selectedArticle.image_path)}
                alt={selectedArticle.english_title || selectedArticle.title}
                className="max-h-[82vh] max-w-full w-auto h-auto object-contain rounded-2xl shadow-2xl ring-1 ring-white/15"
              />
            </div>

            {selectedArticle.article_url && selectedArticle.article_url.trim() && (
              <a
                href={selectedArticle.article_url.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-slate-950 bg-[#f59e0b] hover:bg-[#e08e00] transition-colors shadow-lg"
              >
                <span>Read Original Article</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* 7. Footer */}
      <Footer />
    </div>
  )
}
