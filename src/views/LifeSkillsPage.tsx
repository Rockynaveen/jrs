'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import { Play, X, Video, AlertCircle } from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import { getVideoGallery } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { VideoGalleryItem } from '@/types/home.types'

function getYouTubeThumbnail(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null
  const match = url.match(
    /(?:youtube\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match?.[1] ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null
}

function getResolvedVideoSource(item: VideoGalleryItem): {
  isEmbed: boolean
  src: string
} {
  if (item.is_external_video && item.youtube_embed_url?.trim()) {
    const embed = item.youtube_embed_url.trim()
    const separator = embed.includes('?') ? '&' : '?'
    return {
      isEmbed: true,
      src: `${embed}${separator}autoplay=1`,
    }
  }

  const raw = item.video_full_url?.trim() || item.video_url?.trim() || ''
  return {
    isEmbed: false,
    src: resolveBackendImageUrl(raw, API_BASE_URL, ''),
  }
}

function getVideoTitle(item: VideoGalleryItem): string {
  return item.caption?.trim() || item.title?.trim() || 'School Video'
}

function VideoCardPreview({ item }: { item: VideoGalleryItem }) {
  const [thumbError, setThumbError] = useState(false)
  const title = getVideoTitle(item)

  const resolvedThumb = item.thumbnail_url?.trim()
    ? resolveBackendImageUrl(item.thumbnail_url, API_BASE_URL, '')
    : getYouTubeThumbnail(item.youtube_embed_url || item.video_url)

  const directVideoUrl = !item.is_external_video
    ? resolveBackendImageUrl(item.video_full_url || item.video_url, API_BASE_URL, '')
    : ''

  if (resolvedThumb && !thumbError) {
    return (
      <img
        src={resolvedThumb}
        alt={title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        onError={() => setThumbError(true)}
        loading="lazy"
      />
    )
  }

  if (directVideoUrl) {
    return (
      <video
        src={directVideoUrl}
        muted
        playsInline
        preload="metadata"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    )
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#031c3f] to-slate-900 flex items-center justify-center" />
  )
}

export default function LifeSkillsPage() {
  const [videos, setVideos] = useState<VideoGalleryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeVideo, setActiveVideo] = useState<VideoGalleryItem | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchVideos = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getVideoGallery()
      setVideos(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load video gallery:', err)
      setError('Unable to load videos at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVideos()
  }, [fetchVideos])

  const sortedVideos = useMemo(() => {
    return [...videos]
      .filter((item) => {
        const source = getResolvedVideoSource(item)
        return Boolean(source.src)
      })
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [videos])

  useEffect(() => {
    if (sortedVideos.length > 0) {
      AOS.refresh()
    }
  }, [sortedVideos])

  // Close modal on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveVideo(null)
      }
    }
    if (activeVideo) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeVideo])

  const activeSource = activeVideo ? getResolvedVideoSource(activeVideo) : null

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Header Navigation */}
      <Navbar activePage="videos" />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <PageHero
          parentBreadcrumb={{
            label: 'Gallery',
            href: '/gallery',
          }}
          breadcrumb="Create Life Skills"
          title="Create"
          titleHighlight="Life Skills"
          subtitle="STUDENT DISCUSSIONS & SESSIONS"
          description="Watch our students in action developing communication, critical thinking, debate skills, and creative expression."
          imageSrc="/images/video-life-skills-1.jpg"
          imageAlt="JRS International School Student Discussions and Sessions"
          imagePosition="object-cover object-center"
          overlayType="cinematic"
        />

        {/* 3. Videos Section */}
        <section id="life-skills-videos" className="py-14 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Centered Heading */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14" data-aos="fade-up">
              <div className="flex items-center justify-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span
                  style={{ fontSize: '13px', lineHeight: '23px' }}
                  className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                >
                  STUDENT DISCUSSIONS & SESSIONS
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>
              <h2
                style={{ fontSize: '40px', lineHeight: '50px' }}
                className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                Create <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Life Skills</span>
              </h2>
              <p className="mt-2 text-[#111] text-sm sm:text-[15px] max-w-2xl mx-auto leading-relaxed">
                Watch our students in action developing communication, critical thinking, debate skills, and creative expression.
              </p>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 animate-pulse"
                aria-busy="true"
                aria-label="Loading videos"
              >
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="aspect-video w-full rounded-2xl bg-slate-200 border border-slate-200"
                  />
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
                  onClick={fetchVideos}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-colors cursor-pointer shadow-sm"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && sortedVideos.length === 0 && (
              <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <Video className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#031c3f] mb-1">
                  Video Gallery
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  No videos available at this time.
                </p>
              </div>
            )}

            {/* Dynamic Videos Grid */}
            {!isLoading && !error && sortedVideos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {sortedVideos.map((vid, index) => {
                  const title = getVideoTitle(vid)
                  return (
                    <div
                      key={vid.id}
                      data-aos="fade-up"
                      data-aos-delay={(index % 2) * 150}
                      onClick={() => setActiveVideo(vid)}
                      className="group relative aspect-video w-full rounded-2xl overflow-hidden shadow-none hover:shadow-none hover:-translate-y-1 transition-all duration-300 cursor-pointer bg-slate-900 border border-slate-200 hover:border-slate-300"
                    >
                      <VideoCardPreview item={vid} />
                      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors" />

                      {/* Centered Play Button Icon */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/60 border-2 border-white/80 group-hover:bg-[#e31e24] group-hover:border-[#e31e24] text-white flex items-center justify-center transition-all duration-300 shadow-none group-hover:scale-110">
                          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-1" />
                        </div>
                      </div>

                      {/* Bottom Title / Caption Overlay */}
                      {title && (
                        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none">
                          <h3 className="text-white font-bold text-sm sm:text-base leading-snug line-clamp-2">
                            {title}
                          </h3>
                          {vid.description && vid.description.trim() && (
                            <p className="text-slate-200 text-xs mt-1 line-clamp-1">
                              {vid.description}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 4. Video Lightbox Modal */}
      {activeVideo && activeSource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/92 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveVideo(null)}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setActiveVideo(null)}
            className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[70] w-12 h-12 rounded-full bg-[#e31e24] hover:bg-[#b91c1c] text-white flex items-center justify-center transition-all cursor-pointer shadow-2xl border-2 border-white hover:scale-110 active:scale-95"
            aria-label="Close video"
            title="Close (Esc)"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>

          <div
            className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video w-full bg-black">
              {activeSource.isEmbed ? (
                <iframe
                  src={activeSource.src}
                  title={getVideoTitle(activeVideo)}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={activeSource.src}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full bg-black"
                />
              )}
            </div>
            <div className="p-4 sm:p-5 bg-[#031c3f] text-white flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-base sm:text-lg">
                  {getVideoTitle(activeVideo)}
                </h4>
                {activeVideo.description && activeVideo.description.trim() && (
                  <p className="text-xs text-amber-400 font-semibold mt-0.5">
                    {activeVideo.description}
                  </p>
                )}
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
