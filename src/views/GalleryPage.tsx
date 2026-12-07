'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import Link from 'next/link'
import {
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Compass,
  ArrowRight,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import { getPhotoGallery } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { PhotoGalleryItem } from '@/types/home.types'

function getGalleryImageSrc(item: PhotoGalleryItem): string {
  const directUrl = item.image_url?.trim()
  if (directUrl) {
    return resolveBackendImageUrl(directUrl, API_BASE_URL, '')
  }
  return resolveBackendImageUrl(item.image_path, API_BASE_URL, '')
}

function GalleryCardImage({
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
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-100 text-slate-400 text-center select-none">
        <ImageIcon className="w-8 h-8 mb-1.5 text-slate-300" />
        <span className="text-xs font-medium text-slate-500 line-clamp-2 max-w-[85%]">
          {alt || 'Gallery Photo'}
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

export default function GalleryPage() {
  const [galleryItems, setGalleryItems] = useState<PhotoGalleryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [visibleCount, setVisibleCount] = useState<number>(15)
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null)
  const [lightboxItems, setLightboxItems] = useState<PhotoGalleryItem[]>([])
  const [isClosing, setIsClosing] = useState(false)
  const [originStyle, setOriginStyle] = useState<{ x: number; y: number; scale: number } | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchGalleryData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getPhotoGallery()
      setGalleryItems(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load photo gallery:', err)
      setError('Unable to load gallery photos at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGalleryData()
  }, [fetchGalleryData])

  // Sort dynamically by sort_order ascending and keep items with a valid URL/path
  const sortedGalleryImages = useMemo(() => {
    return [...galleryItems]
      .filter((item) => Boolean(getGalleryImageSrc(item)))
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [galleryItems])

  useEffect(() => {
    if (sortedGalleryImages.length > 0) {
      AOS.refresh()
    }
  }, [sortedGalleryImages])

  // Visible subset for masonry layout
  const visibleImages = sortedGalleryImages.slice(0, visibleCount)

  const handleViewMore = () => {
    setVisibleCount((prev) => Math.min(prev + 15, sortedGalleryImages.length))
  }

  const closeLightbox = () => {
    setIsClosing(true)
    setTimeout(() => {
      setActiveLightboxIndex(null)
      setIsClosing(false)
      setOriginStyle(null)
    }, 240)
  }

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox()
      }
      if (activeLightboxIndex !== null && lightboxItems.length > 0) {
        if (e.key === 'ArrowRight') {
          setOriginStyle(null)
          setActiveLightboxIndex((prev) => (prev !== null ? (prev + 1) % lightboxItems.length : 0))
        }
        if (e.key === 'ArrowLeft') {
          setOriginStyle(null)
          setActiveLightboxIndex((prev) =>
            prev !== null ? (prev - 1 + lightboxItems.length) % lightboxItems.length : 0
          )
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeLightboxIndex, lightboxItems])

  const openLightbox = (items: PhotoGalleryItem[], index: number, e?: React.MouseEvent) => {
    if (e && e.currentTarget) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const screenCenterX = window.innerWidth / 2
      const screenCenterY = window.innerHeight / 2

      const deltaX = Math.round(centerX - screenCenterX)
      const deltaY = Math.round(centerY - screenCenterY)
      const scale = Math.max(0.2, Math.min(0.55, rect.width / Math.min(window.innerWidth * 0.85, 900)))

      setOriginStyle({ x: deltaX, y: deltaY, scale })
    } else {
      setOriginStyle(null)
    }
    setLightboxItems(items)
    setActiveLightboxIndex(index)
    setIsClosing(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-[#e31e24] selection:text-white">
      {/* 1. Navbar */}
      <Navbar activePage="gallery" />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <PageHero
          breadcrumb="Gallery"
          title="Photo & Event"
          titleHighlight="Gallery"
          subtitle="Moments of Excellence, Passion & Achievement"
          description="Explore vibrant campus life, extracurricular achievements, sports, and cultural milestones celebrated at JRS International School."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Gallery"
        />

        {/* 3. Unified Masonry Gallery Section */}
        <section id="gallery-grid" className="py-12 sm:py-16 md:py-20 bg-white scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Centered Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14" data-aos="fade-up">
              <div className="flex items-center justify-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span
                  style={{ fontSize: '13px', lineHeight: '23px' }}
                  className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                >
                  CAMPUS LIFE & MOMENTS
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>
              <h2
                style={{ fontSize: '40px', lineHeight: '50px' }}
                className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                School Life <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>in Action</span>
              </h2>
              <p className="mt-2 text-[#111] text-sm sm:text-[15px] max-w-2xl mx-auto leading-relaxed font-normal">
                A glimpse into our classrooms, laboratories, cultural festivities, sports competitions, and campus celebrations.
              </p>

              {/* 360 Degree Tour Quick Pill */}
              <div className="mt-5 flex items-center justify-center">
                <Link
                  href="/gallery/360-degree-campus"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 hover:bg-[#e31e24] text-[#e31e24] hover:text-white border border-red-200/80 transition-all duration-300 text-xs sm:text-sm font-bold shadow-xs hover:shadow-md group cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#e31e24] group-hover:text-white animate-spin-slow" />
                  <span>Explore 360° Campus Highlights</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div
                className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6 [column-fill:_balance] animate-pulse"
                aria-busy="true"
                aria-label="Loading photo gallery"
              >
                {['aspect-[4/5]', 'aspect-[1/1]', 'aspect-[4/3]', 'aspect-[1/1]', 'aspect-[4/5]', 'aspect-[4/3]'].map(
                  (aspectClass, idx) => (
                    <div
                      key={idx}
                      className={`break-inside-avoid mb-5 sm:mb-6 bg-slate-200 rounded-2xl border border-slate-200/90 block w-full ${aspectClass}`}
                    />
                  )
                )}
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
                  onClick={fetchGalleryData}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-colors cursor-pointer shadow-sm"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && sortedGalleryImages.length === 0 && (
              <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-slate-600">
                  No gallery photos available at this time.
                </p>
              </div>
            )}

            {/* Masonry Style Gallery Grid */}
            {!isLoading && !error && sortedGalleryImages.length > 0 && (
              <>
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6 [column-fill:_balance]">
                  {visibleImages.map((item, index) => {
                    const aspectRatios = [
                      'aspect-[4/5]',
                      'aspect-[1/1]',
                      'aspect-[4/5]',
                      'aspect-[1/1]',
                      'aspect-[4/5]',
                      'aspect-[4/3]',
                      'aspect-[1/1]',
                      'aspect-[4/5]',
                      'aspect-[4/3]',
                    ]
                    const aspectClass = aspectRatios[index % aspectRatios.length]
                    const imgSrc = getGalleryImageSrc(item)
                    const captionText = item.caption?.trim() || ''

                    return (
                      <div
                        key={item.id}
                        data-aos="fade-up"
                        data-aos-delay={(index % 3) * 60}
                        onClick={(e) => openLightbox(sortedGalleryImages, index, e)}
                        className={`break-inside-avoid mb-5 sm:mb-6 group relative overflow-hidden cursor-pointer bg-slate-100 rounded-2xl border border-slate-200/90 shadow-none hover:shadow-none hover:-translate-y-1 transition-all duration-300 block w-full ${aspectClass}`}
                      >
                        <GalleryCardImage
                          src={imgSrc}
                          alt={captionText || 'JRS International School Gallery Photo'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out block"
                        />

                        {/* Gradient Overlay with Caption & Zoom Icon */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 sm:p-5 pointer-events-none">
                          <div className="flex justify-end">
                            <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
                              <ZoomIn className="w-4 h-4 text-white stroke-[2.2]" />
                            </div>
                          </div>
                          {captionText && (
                            <div>
                              <p className="text-white text-xs sm:text-[13.5px] font-semibold tracking-wide leading-snug line-clamp-2">
                                {captionText}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Center "View More" Button at bottom */}
                {visibleCount < sortedGalleryImages.length && (
                  <div className="flex flex-col items-center justify-center mt-10 sm:mt-14" data-aos="fade-up">
                    <button
                      type="button"
                      onClick={handleViewMore}
                      className="inline-flex items-center justify-center gap-2.5 px-8 sm:px-10 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider text-white bg-[#e31e24] hover:bg-[#c9181e] transition-all duration-300 active:scale-95 cursor-pointer shadow-lg hover:shadow-red-500/25"
                    >
                      <span>View More Images</span>
                      <ChevronDown className="w-4 h-4 animate-bounce" />
                    </button>
                    <span className="text-xs text-slate-500 mt-2.5 font-medium">
                      Showing {visibleImages.length} of {sortedGalleryImages.length} images
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>

      {/* 4. Magnified Image Lightbox Modal */}
      {activeLightboxIndex !== null && lightboxItems[activeLightboxIndex] && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/92 backdrop-blur-md transition-opacity duration-200 select-none ${
            isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100 animate-fade-in'
          }`}
          onClick={closeLightbox}
        >
          {/* Main Top-Right Screen Close Button */}
          <button
            type="button"
            onClick={closeLightbox}
            className="fixed top-3 right-3 sm:top-6 sm:right-6 z-[70] w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#e31e24] hover:bg-[#b91c1c] text-white flex items-center justify-center transition-all cursor-pointer shadow-2xl border-2 border-white hover:scale-110 active:scale-95"
            aria-label="Close popup"
            title="Close (Esc)"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3]" />
          </button>

          {/* Previous Arrow */}
          {lightboxItems.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOriginStyle(null)
                setActiveLightboxIndex((prev) =>
                  prev !== null ? (prev - 1 + lightboxItems.length) % lightboxItems.length : 0
                )
              }}
              className="absolute left-2 sm:left-6 z-50 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/20 hover:bg-[#e31e24] text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md border border-white/30"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Next Arrow */}
          {lightboxItems.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOriginStyle(null)
                setActiveLightboxIndex((prev) =>
                  prev !== null ? (prev + 1) % lightboxItems.length : 0
                )
              }}
              className="absolute right-2 sm:right-6 z-50 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/20 hover:bg-[#e31e24] text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md border border-white/30"
              aria-label="Next Image"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          )}

          {/* Center Image Container */}
          <div
            className="relative max-w-5xl w-full max-h-[92vh] flex flex-col items-center justify-center p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              key={activeLightboxIndex}
              className={`flex flex-col items-center justify-center w-full ${
                isClosing ? 'animate-zoom-close' : 'animate-zoom-open'
              }`}
              style={
                {
                  '--origin-x': `${originStyle?.x ?? 0}px`,
                  '--origin-y': `${originStyle?.y ?? 0}px`,
                  '--origin-scale': originStyle ? `${originStyle.scale}` : '0.85',
                } as React.CSSProperties
              }
            >
              <GalleryCardImage
                src={getGalleryImageSrc(lightboxItems[activeLightboxIndex])}
                alt={lightboxItems[activeLightboxIndex].caption || 'Gallery Photo'}
                className="max-h-[82vh] max-w-full w-auto h-auto object-contain rounded-2xl shadow-none ring-1 ring-white/15 transition-all duration-200"
              />
              {/* Caption / Counter bar */}
              <div className="mt-3 flex items-center justify-between w-full max-w-2xl px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-md text-white text-xs sm:text-sm font-semibold border border-white/20">
                <span className="truncate">
                  {lightboxItems[activeLightboxIndex].caption || 'Gallery Photo'}
                </span>
                <span className="shrink-0 text-amber-400 font-bold ml-4">
                  {activeLightboxIndex + 1} / {lightboxItems.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Footer */}
      <Footer />
    </div>
  )
}
