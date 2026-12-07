'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import {
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react'
import { getCampus360 } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { Campus360Album, Campus360ImageItem } from '@/types/home.types'

function getCampusImageSrc(item: Campus360ImageItem): string {
  const directUrl = item.image_url?.trim()
  if (directUrl) {
    return resolveBackendImageUrl(directUrl, API_BASE_URL, '')
  }
  return resolveBackendImageUrl(item.image_path, API_BASE_URL, '')
}

function CampusGalleryImage({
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
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-800 text-slate-300 text-center select-none">
        <ImageIcon className="w-8 h-8 mb-1.5 text-slate-400" />
        <span className="text-xs font-medium text-slate-300 line-clamp-2 max-w-[85%]">
          {alt || 'Campus View'}
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setHasError(true)}
    />
  )
}

export default function Campus360Page() {
  const [album, setAlbum] = useState<Campus360Album | null>(null)
  const [images, setImages] = useState<Campus360ImageItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchCampus360Data = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getCampus360()
      setAlbum(response?.album ?? null)
      setImages(Array.isArray(response?.data) ? response.data : [])
    } catch (err) {
      console.warn('Failed to load 360 campus gallery:', err)
      setError('Unable to load 360° campus gallery at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCampus360Data()
  }, [fetchCampus360Data])

  const sortedImages = useMemo(() => {
    return [...images]
      .filter((item) => Boolean(getCampusImageSrc(item)))
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [images])

  useEffect(() => {
    if (sortedImages.length > 0) {
      AOS.refresh()
    }
  }, [sortedImages])

  // Keyboard navigation for Lightbox & lock scroll
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveLightboxIndex(null)
      }
      if (activeLightboxIndex !== null && sortedImages.length > 0) {
        if (e.key === 'ArrowRight') {
          setActiveLightboxIndex((prev) =>
            prev !== null ? (prev + 1) % sortedImages.length : 0
          )
        }
        if (e.key === 'ArrowLeft') {
          setActiveLightboxIndex((prev) =>
            prev !== null
              ? (prev - 1 + sortedImages.length) % sortedImages.length
              : 0
          )
        }
      }
    }

    if (activeLightboxIndex !== null) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [activeLightboxIndex, sortedImages.length])

  const albumBadge = album?.badge?.trim() || ''
  const albumTitle = album?.title?.trim() || ''
  const albumHighlight = album?.highlight_text?.trim() || ''
  const albumDescription = album?.description?.trim() || ''

  const currentLightboxItem =
    activeLightboxIndex !== null && sortedImages[activeLightboxIndex]
      ? sortedImages[activeLightboxIndex]
      : null

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Header with active gallery dropdown */}
      <Navbar activePage="360-degree-campus" />

      <main className="flex-1 bg-white">
        {/* 2. Hero Section */}
        <PageHero
          breadcrumb="Gallery"
          title={albumTitle}
          titleHighlight={albumHighlight || undefined}
          subtitle={albumBadge || undefined}
          description={albumDescription || undefined}
          imageSrc="/images/campus-building.jpg"
          imageAlt={albumTitle || 'JRS International School 360 Degree Campus Tour'}
        />

        {/* 3. Campus 360° Perspectives & Photo Highlights */}
        <section className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Loading State */}
            {isLoading && (
              <div className="animate-pulse">
                <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
                  <div className="h-3.5 bg-slate-200 rounded-full w-48 mx-auto" />
                  <div className="h-9 bg-slate-200 rounded w-72 mx-auto" />
                  <div className="h-4 bg-slate-100 rounded w-96 max-w-full mx-auto" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-7">
                  {[0, 1, 2, 3, 4].map((index) => {
                    const isWide = index < 2
                    return (
                      <div
                        key={index}
                        className={`rounded-2xl sm:rounded-3xl bg-slate-200 aspect-[16/10] sm:aspect-[4/3] lg:aspect-[16/11] ${
                          isWide ? 'lg:col-span-3' : 'lg:col-span-2'
                        }`}
                      />
                    )
                  })}
                </div>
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
                  onClick={fetchCampus360Data}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-colors cursor-pointer shadow-sm"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Loaded Album Header */}
            {!isLoading && !error && (albumBadge || albumTitle || albumHighlight || albumDescription) && (
              <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14" data-aos="fade-up">
                {albumBadge && (
                  <div className="flex items-center justify-center gap-2.5 mb-2.5">
                    <span className="w-8 h-[2px] bg-[#031c3f]" />
                    <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
                      {albumBadge}
                    </span>
                    <span className="w-8 h-[2px] bg-[#031c3f]" />
                  </div>
                )}

                {(albumTitle || albumHighlight) && (
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#031c3f] tracking-tight leading-tight mb-3">
                    {albumTitle}
                    {albumTitle && albumHighlight ? ' ' : ''}
                    {albumHighlight && (
                      <span className="text-[#e31e24]">{albumHighlight}</span>
                    )}
                  </h2>
                )}

                {albumDescription && (
                  <p className="text-xs sm:text-sm md:text-[15px] text-slate-600 leading-relaxed max-w-2xl mx-auto">
                    {albumDescription}
                  </p>
                )}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && sortedImages.length === 0 && (
              <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-600">
                  No 360° campus photos available at this time.
                </p>
              </div>
            )}

            {/* Grid: 2 Large Cards, 3 Cards, 2 Large Cards */}
            {!isLoading && !error && sortedImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-7">
                {sortedImages.map((item, index) => {
                  const isWide = index < 2 || index >= 5
                  const imgSrc = getCampusImageSrc(item)
                  const caption = item.caption?.trim() || ''

                  return (
                    <div
                      key={item.id}
                      data-aos="fade-up"
                      data-aos-delay={(index % 3) * 80}
                      onClick={() => setActiveLightboxIndex(index)}
                      className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-none hover:shadow-none transition-all duration-300 hover:-translate-y-1.5 cursor-pointer bg-slate-900 ${
                        isWide ? 'lg:col-span-3' : 'lg:col-span-2'
                      }`}
                    >
                      {/* Image Container */}
                      <div className="relative aspect-[16/10] sm:aspect-[4/3] lg:aspect-[16/11] overflow-hidden">
                        <CampusGalleryImage
                          src={imgSrc}
                          alt={caption || albumTitle || '360° Campus View'}
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        />

                        {/* Top Badges */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
                          {albumBadge ? (
                            <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#031c3f] font-bold text-[11px] uppercase tracking-wider">
                              {albumBadge}
                            </span>
                          ) : (
                            <span />
                          )}
                          <div className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <ZoomIn className="w-4 h-4 stroke-[2.5]" />
                          </div>
                        </div>

                        {/* Dark Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#031c3f]/90 via-[#031c3f]/25 to-transparent flex flex-col justify-end p-4 sm:p-5 text-white transition-opacity duration-300">
                          {caption && (
                            <h3 className="text-base sm:text-lg font-bold tracking-tight text-white leading-snug">
                              {caption}
                            </h3>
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
      </main>

      {/* Lightbox Modal */}
      {currentLightboxItem && activeLightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[92vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Toolbar */}
            <div className="w-full flex items-center justify-between pb-3 text-white">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-300">
                  {activeLightboxIndex + 1} / {sortedImages.length}
                </span>
                {(albumBadge || albumTitle) && (
                  <>
                    <span className="text-slate-500">•</span>
                    <span className="text-xs sm:text-sm font-bold text-amber-400">
                      {albumBadge || albumTitle}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveLightboxIndex(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Image Frame with Navigation */}
            <div className="relative w-full overflow-hidden rounded-2xl bg-black/60 shadow-none border border-white/10 flex items-center justify-center max-h-[72vh]">
              <CampusGalleryImage
                src={getCampusImageSrc(currentLightboxItem)}
                alt={currentLightboxItem.caption || albumTitle || '360° Campus View'}
                className="max-w-full max-h-[72vh] w-auto h-auto object-contain select-none"
              />

              {/* Prev / Next Arrows */}
              {sortedImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveLightboxIndex((prev) =>
                        prev !== null
                          ? (prev - 1 + sortedImages.length) % sortedImages.length
                          : 0
                      )
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                    aria-label="Previous view"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setActiveLightboxIndex((prev) =>
                        prev !== null ? (prev + 1) % sortedImages.length : 0
                      )
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
                    aria-label="Next view"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>

            {/* Caption */}
            {currentLightboxItem.caption && (
              <div className="w-full text-center mt-3 px-4">
                <h4 className="text-sm sm:text-base font-bold text-white">
                  {currentLightboxItem.caption}
                </h4>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Footer */}
      <Footer />
    </div>
  )
}
