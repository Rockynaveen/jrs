'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import {
  Palette,
  Music,
  Sparkles,
  Shield,
  Heart,
  Wind,
  Trophy,
  Lightbulb,
  Compass,
  Users,
  BrainCircuit,
  Flame,
  FlaskConical,
  Activity,
  Dumbbell,
  Bike,
  Star,
  BookOpen,
  Camera,
  Play,
  X,
} from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getBeyondClassrooms } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveBackendImageUrl, resolveVideoPlaybackSource } from '@/lib/utils'
import type { BeyondClassroom } from '@/types/home.types'

// Single declaration of accent gradients for dynamic activity cards
const ACCENT_GRADIENTS = [
  'from-pink-500 to-rose-600',
  'from-emerald-500 to-teal-600',
  'from-blue-500 to-indigo-600',
  'from-purple-500 to-fuchsia-600',
  'from-red-600 to-rose-700',
  'from-cyan-500 to-blue-600',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-purple-600',
  'from-teal-500 to-emerald-600',
  'from-sky-500 to-blue-600',
]

// Lucide icons map for dynamic lookup
const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  palette: Palette,
  art: Palette,
  painting: Palette,
  cognospace: BrainCircuit,
  brain: BrainCircuit,
  braincircuit: BrainCircuit,
  music: Music,
  dance: Sparkles,
  sparkles: Sparkles,
  karate: Shield,
  shield: Shield,
  yoga: Heart,
  heart: Heart,
  skating: Wind,
  wind: Wind,
  sports: Trophy,
  trophy: Trophy,
  project: Lightbulb,
  lightbulb: Lightbulb,
  excursion: Compass,
  trips: Compass,
  compass: Compass,
  clubs: Users,
  users: Users,
  flame: Flame,
  flask: FlaskConical,
  science: FlaskConical,
  flaskconical: FlaskConical,
  activity: Activity,
  dumbbell: Dumbbell,
  bike: Bike,
  star: Star,
  book: BookOpen,
  camera: Camera,
}

// Dynamic Icon resolver supporting URLs, Bootstrap Icons classes/names, and Lucide icon components
function DynamicActivityIcon({ icon }: { icon?: string | null }) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className="w-4 h-4 transition-colors" />
  }

  const trimmed = icon.trim()

  // 1. Direct Image or SVG URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return <img src={trimmed} alt="" className="w-4 h-4 object-contain" />
  }

  // 2. Explicit icon class names (e.g. "bi bi-...", "bi-...", "fa-...", "ri-...")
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
    return <i className={`${fullClass} text-[15px] sm:text-[16px] leading-none transition-colors`} />
  }

  // 3. Lucide icon lookup by normalized name
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className="w-4 h-4 transition-colors" />
  }

  // 4. Fallback to Bootstrap icon by name
  return <i className={`bi bi-${trimmed} text-[15px] sm:text-[16px] leading-none transition-colors`} />
}

export interface AboutBeyondProps {
  initialActivities?: BeyondClassroom[]
}

export default function AboutBeyond({ initialActivities }: AboutBeyondProps = {}) {
  const [activities, setActivities] = useState<BeyondClassroom[]>(initialActivities || [])
  const [isLoading, setIsLoading] = useState<boolean>(!initialActivities)
  const [error, setError] = useState<string | null>(null)
  const [activeVideoItem, setActiveVideoItem] = useState<BeyondClassroom | null>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveVideoItem(null)
      }
    }
    if (activeVideoItem) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeVideoItem])

  const fetchActivities = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getBeyondClassrooms()
      if (response?.success && Array.isArray(response.data)) {
        setActivities(response.data)
      } else if (Array.isArray(response)) {
        setActivities(response)
      } else {
        setActivities([])
      }
    } catch (err) {
      console.warn('Failed to load beyond classroom activities:', err)
      setError('Unable to load activities at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!initialActivities) {
      fetchActivities()
    }
  }, [fetchActivities, initialActivities])

  // Only display active activities and sort by backend sort_order
  const activeActivities = useMemo(() => {
    return activities
      .filter((act) => act.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [activities])

  useEffect(() => {
    if (activeActivities.length > 0) {
      AOS.refresh()
    }
  }, [activeActivities])

  return (
    <section id="beyond-classroom" className="py-16 sm:py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Title and Description */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              CO-CURRICULAR EXCELLENCE
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '52px' }}
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#031c3f] tracking-tight leading-[52px] sm:leading-[52px] lg:leading-[52px]"
          >
            Education Beyond The <span className="text-[#e31e24]" style={{ lineHeight: '52px' }}>Classroom</span>
          </h2>
          <p
            style={{ lineHeight: '24px' }}
            className="text-[#111] text-sm sm:text-base mt-3 leading-[24px] max-w-2xl mx-auto"
          >
            We empower students to explore their passions, build physical stamina, and cultivate artistic talents through a diverse suite of holistic activities designed for all-round growth.
          </p>
        </div>

        {/* Loading State: Shimmer Skeletons */}
        {isLoading && (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5"
            aria-busy="true"
            aria-label="Loading beyond classroom activities"
          >
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/5] bg-slate-900/90 animate-pulse border border-slate-700/50 flex flex-col justify-between p-3.5 sm:p-4"
              >
                <div className="w-8 h-8 rounded-full bg-slate-700/80" />
                <div className="space-y-2">
                  <div className="h-2.5 w-16 bg-slate-700/80 rounded" />
                  <div className="h-4 w-28 bg-slate-700/80 rounded" />
                  <div className="h-0.5 w-12 bg-slate-700/60 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div
            className="text-center py-12 px-4 rounded-2xl bg-red-50/70 border border-red-100 max-w-xl mx-auto my-6"
            role="alert"
          >
            <p className="text-sm font-medium text-red-700 mb-3">{error}</p>
            <button
              onClick={() => fetchActivities()}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-all duration-200 shadow-sm cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && activeActivities.length === 0 && (
          <div className="text-center py-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 max-w-xl mx-auto my-6">
            <p className="text-sm text-slate-500 font-medium">
              No beyond classroom activities available at this time.
            </p>
          </div>
        )}

        {/* Dynamic Activities Grid */}
        {!isLoading && !error && activeActivities.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
            {activeActivities.map((act, index) => {
              const accentGradient = ACCENT_GRADIENTS[index % ACCENT_GRADIENTS.length]
              const imgUrl = resolveBackendImageUrl(
                act.image_url || act.image_path,
                API_BASE_URL,
                ''
              )
              const videoSource = resolveVideoPlaybackSource(act, API_BASE_URL)
              const hasVideo = Boolean(videoSource?.src)

              return (
                <div
                  key={act.id || index}
                  data-aos="fade-up"
                  data-aos-delay={(index % 5) * 50}
                  role={hasVideo ? 'button' : undefined}
                  tabIndex={hasVideo ? 0 : undefined}
                  aria-label={hasVideo ? `Play video: ${act.title}` : undefined}
                  onClick={hasVideo ? () => setActiveVideoItem(act) : undefined}
                  onKeyDown={
                    hasVideo
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setActiveVideoItem(act)
                          }
                        }
                      : undefined
                  }
                  className={`group relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[4/5] bg-slate-900 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 border border-slate-200/80 ${
                    hasVideo ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {/* Full-bleed Activity Photo with Zoom Animation */}
                  <SchoolImage
                    src={imgUrl}
                    alt={act.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    fallbackText={act.title}
                    fallbackBg="from-slate-800 to-slate-900"
                  />

                  {/* Dark Gradient Overlay: Black from below, reducing bottom to top, 0 opacity at top */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 via-50% to-transparent pointer-events-none transition-opacity duration-300" />

                  {/* Top Subtle Pill with Icon */}
                  <div className="absolute top-3 left-3 z-10">
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-md group-hover:scale-110 group-hover:bg-white group-hover:text-[#e31e24] transition-all duration-300">
                      <DynamicActivityIcon icon={act.icon} />
                    </div>
                  </div>

                  {/* Video Play Badge when video URL is present */}
                  {hasVideo && (
                    <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/30 text-white group-hover:bg-[#e31e24] group-hover:border-[#e31e24] flex items-center justify-center shadow-md transition-all duration-200">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                  )}

                  {/* Bottom Content Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 z-10 flex flex-col justify-end">
                    {act.category && act.category.trim() ? (
                      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-300/90 group-hover:text-amber-300 transition-colors">
                        {act.category}
                      </span>
                    ) : null}
                    <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight leading-snug mt-0.5 group-hover:text-white transition-colors">
                      {act.title}
                    </h3>

                    {/* Expanding Accent Underline on Hover */}
                    <div
                      className={`h-0.5 w-0 group-hover:w-full bg-gradient-to-r ${accentGradient} rounded-full mt-2 transition-all duration-300`}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {activeVideoItem && (() => {
        const videoSource = resolveVideoPlaybackSource(activeVideoItem, API_BASE_URL)
        if (!videoSource?.src) return null

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeVideoItem.title}
            onClick={() => setActiveVideoItem(null)}
            className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-slate-950 rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-white/10 text-white">
                <div className="min-w-0 pr-4">
                  <p className="text-xs sm:text-sm font-semibold truncate">
                    {activeVideoItem.title}
                    {activeVideoItem.category ? ` • ${activeVideoItem.category}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideoItem(null)}
                  aria-label="Close video modal"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#e31e24] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="relative bg-black aspect-video w-full">
                {videoSource.isEmbed ? (
                  <iframe
                    src={videoSource.src}
                    title={activeVideoItem.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={videoSource.src}
                    controls
                    autoPlay
                    className="w-full h-full bg-black"
                  />
                )}
              </div>
            </div>
          </div>
        )
      })()}
    </section>
  )
}
