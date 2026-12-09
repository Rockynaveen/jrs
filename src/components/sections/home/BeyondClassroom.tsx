'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Trophy,
  Music,
  Flame,
  FlaskConical,
  Wind,
  Palette,
  Activity,
  Dumbbell,
  Sparkles,
  Bike,
  Heart,
  Compass,
  Play,
  X,
} from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { useDeferredActivation } from '@/hooks'
import { getBeyondClassrooms } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveBackendImageUrl, resolveVideoPlaybackSource } from '@/lib/utils'
import type { BeyondClassroomActivity } from '@/types/home.types'

const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  trophy: Trophy,
  sports: Trophy,
  music: Music,
  flame: Flame,
  dance: Flame,
  flask: FlaskConical,
  flaskconical: FlaskConical,
  science: FlaskConical,
  wind: Wind,
  skating: Wind,
  palette: Palette,
  art: Palette,
  painting: Palette,
  activity: Activity,
  yoga: Activity,
  dumbbell: Dumbbell,
  karate: Dumbbell,
  sparkles: Sparkles,
  bike: Bike,
  heart: Heart,
  compass: Compass,
}

// Color palettes matching the original design
const COLOR_PALETTES = [
  {
    haloBg: 'bg-rose-500/25 border-rose-400/40 shadow-[0_0_20px_rgba(244,63,94,0.45)]',
    circleBg: 'bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_2px_8px_rgba(244,63,94,0.5)]',
    dashBg: 'bg-rose-500',
  },
  {
    haloBg: 'bg-sky-500/25 border-sky-400/40 shadow-[0_0_20px_rgba(14,165,233,0.45)]',
    circleBg: 'bg-gradient-to-br from-sky-400 to-sky-600 shadow-[0_2px_8px_rgba(14,165,233,0.5)]',
    dashBg: 'bg-sky-500',
  },
  {
    haloBg: 'bg-pink-500/25 border-pink-400/40 shadow-[0_0_20px_rgba(236,72,153,0.45)]',
    circleBg: 'bg-gradient-to-br from-pink-400 to-pink-600 shadow-[0_2px_8px_rgba(236,72,153,0.5)]',
    dashBg: 'bg-pink-500',
  },
  {
    haloBg: 'bg-blue-500/25 border-blue-400/40 shadow-[0_0_20px_rgba(59,130,246,0.45)]',
    circleBg: 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-[0_2px_8px_rgba(59,130,246,0.5)]',
    dashBg: 'bg-blue-500',
  },
  {
    haloBg: 'bg-emerald-500/25 border-emerald-400/40 shadow-[0_0_20px_rgba(16,185,129,0.45)]',
    circleBg: 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_2px_8px_rgba(16,185,129,0.5)]',
    dashBg: 'bg-emerald-500',
  },
  {
    haloBg: 'bg-amber-500/25 border-amber-400/40 shadow-[0_0_20px_rgba(245,158,11,0.45)]',
    circleBg: 'bg-gradient-to-br from-amber-400 to-amber-600 shadow-[0_2px_8px_rgba(245,158,11,0.5)]',
    dashBg: 'bg-amber-500',
  },
  {
    haloBg: 'bg-purple-500/25 border-purple-400/40 shadow-[0_0_20px_rgba(168,85,247,0.45)]',
    circleBg: 'bg-gradient-to-br from-purple-400 to-purple-600 shadow-[0_2px_8px_rgba(168,85,247,0.5)]',
    dashBg: 'bg-purple-500',
  },
]

// Dynamic Icon renderer supporting image URLs, bootstrap-icons classes, and Lucide icons
function DynamicActivityIcon({ icon }: { icon?: string | null }) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] text-white" strokeWidth={2.3} />
  }

  const trimmed = icon.trim()

  // 1. Image URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return <img src={trimmed} alt="" className="w-5 h-5 object-contain" />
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
    return <i className={`${fullClass} text-[18px] text-white leading-none`} />
  }

  // 3. Lucide icon name matching
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] text-white" strokeWidth={2.3} />
  }

  // 4. Fallback to Bootstrap icon by name
  return <i className={`bi bi-${trimmed} text-[18px] text-white leading-none`} />
}

export default function BeyondClassroom() {
  const [activities, setActivities] = useState<BeyondClassroomActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeVideoItem, setActiveVideoItem] = useState<BeyondClassroomActivity | null>(null)
  const shouldFetch = useDeferredActivation(300)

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

  // Fetch activities from API (deferred briefly for above-the-fold priority)
  useEffect(() => {
    if (!shouldFetch) return
    let isMounted = true

    const fetchActivities = async () => {
      try {
        const response = await getBeyondClassrooms()
        if (isMounted) {
          const list = Array.isArray(response)
            ? response
            : Array.isArray((response as any)?.data)
              ? (response as any).data
              : []
          setActivities(list)
        }
      } catch (error) {
        console.error('Failed to load beyond classroom activities:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchActivities()

    return () => {
      isMounted = false
    }
  }, [shouldFetch])

  // Filter only active activities and sort by sort_order ascending
  const activeActivities = useMemo(() => {
    return activities
      .filter((item) => item.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [activities])

  // If loading or no active activities, gracefully hide section without displaying hardcoded dummy data
  if (isLoading || activeActivities.length === 0) {
    return null
  }

  return (
    <section id="beyond" className="py-12 sm:py-14 bg-white overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          {/* Eyebrow: — BEYOND CLASSROOM — */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              BEYOND CLASSROOM
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-tight">
            A Platform for <span className="text-[#e31e24]">Every Talent</span>
          </h2>
        </div>

        {/* Dynamic Cards Grid matching the exact design (single row on Home page) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 lg:gap-5 xl:gap-6 items-stretch w-full">
          {activeActivities.slice(0, 5).map((item, index) => {
            const palette = COLOR_PALETTES[index % COLOR_PALETTES.length]
            const imgUrl = resolveBackendImageUrl(
              item.image_url || item.image_path,
              API_BASE_URL,
              ''
            )
            const videoSource = resolveVideoPlaybackSource(item, API_BASE_URL)
            const hasVideo = Boolean(videoSource?.src)

            return (
              <div
                key={item.id}
                data-aos="fade-up"
                data-aos-delay={index * 70}
                role={hasVideo ? 'button' : undefined}
                tabIndex={hasVideo ? 0 : undefined}
                aria-label={hasVideo ? `Play video: ${item.title.replace('\n', ' ')}` : undefined}
                onClick={hasVideo ? () => setActiveVideoItem(item) : undefined}
                onKeyDown={
                  hasVideo
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setActiveVideoItem(item)
                        }
                      }
                    : undefined
                }
                className={`group relative rounded-[22px] sm:rounded-[24px] overflow-hidden bg-slate-900 h-[290px] sm:h-[310px] lg:h-[330px] xl:h-[345px] flex flex-col justify-end transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(0,0,0,0.22)] shadow-[0_10px_28px_rgba(0,0,0,0.12)] ${
                  hasVideo ? 'cursor-pointer' : ''
                }`}
              >
                {/* Background Activity Photo */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  <SchoolImage
                    src={imgUrl}
                    alt={item.title.replace('\n', ' ')}
                    className="w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-700 ease-out"
                    fallbackText={item.title.replace('\n', ' ')}
                    fallbackBg="from-[#031c3f] to-[#0a2559]"
                  />
                  {/* Very light bottom vignette strictly for text legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Video Play Indicator Badge when video URL is present */}
                {hasVideo && (
                  <div className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/30 text-white group-hover:bg-[#e31e24] group-hover:border-[#e31e24] flex items-center justify-center shadow-md transition-all duration-200">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </div>
                )}

                {/* Full-width High-Transparency Glassmorphism Overlay */}
                <div className="relative z-10 w-full m-0">
                  <div
                    style={{
                      backgroundColor: 'rgba(10, 20, 36, 0.15)',
                      backdropFilter: 'blur(6px)',
                      WebkitBackdropFilter: 'blur(6px)',
                      borderTop: '1px solid rgba(255, 255, 255, 0.22)',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.18)',
                    }}
                    className="relative rounded-none pt-6 sm:pt-6.5 pb-2.5 sm:pb-3 px-2 sm:px-2.5 flex flex-col items-center text-center min-h-[92px] sm:min-h-[100px] justify-between transition-all duration-300 group-hover:bg-[rgba(10,20,36,0.24)] w-full"
                  >
                    {/* Centered Circular Colored Icon Badge overlapping top edge */}
                    <div className="absolute -top-5 sm:-top-5.5 left-1/2 -translate-x-1/2 flex items-center justify-center">
                      {/* Outer Translucent Glowing Ring */}
                      <div
                        className={`w-11 h-11 sm:w-11.5 sm:h-11.5 rounded-full border flex items-center justify-center backdrop-blur-md transition-transform duration-300 group-hover:scale-108 ${palette.haloBg}`}
                      >
                        {/* Inner Solid Gradient Circle */}
                        <div
                          className={`w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full flex items-center justify-center ${palette.circleBg}`}
                        >
                          <DynamicActivityIcon icon={item.icon} />
                        </div>
                      </div>
                    </div>

                    {/* Card Heading & Category */}
                    <div className="w-full flex-1 flex flex-col items-center justify-center px-1">
                      {item.category && (
                        <span className="text-[10px] sm:text-[11px] font-semibold text-white/80 uppercase tracking-wider mb-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                          {item.category}
                        </span>
                      )}
                      <h3
                        style={{ fontSize: '14px', lineHeight: '22px' }}
                        className="text-white font-bold text-[13px] sm:text-[14px] text-center leading-[20px] sm:leading-[22px] tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-pre-line"
                      >
                        {item.title}
                      </h3>
                    </div>

                    {/* Colored Underline matching icon color */}
                    <div
                      className={`w-8 sm:w-9 h-[3px] rounded-full mt-1.5 transition-all duration-300 group-hover:w-12 ${palette.dashBg}`}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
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
