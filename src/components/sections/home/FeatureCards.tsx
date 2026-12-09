'use client'

import React, { useState, useEffect, useMemo } from 'react'
import AOS from 'aos'
import {
  GraduationCap,
  Sparkles,
  Award,
  ShieldCheck,
  Building2,
  BookOpen,
  Users,
  Heart,
  Star,
  Lightbulb,
  Target,
  Compass,
  Smile,
  CheckCircle,
} from 'lucide-react'
import { getFeatures } from '@/services/home.service'
import type { FeatureItem } from '@/types/home.types'

const LUCIDE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  graduationcap: GraduationCap,
  sparkles: Sparkles,
  award: Award,
  shieldcheck: ShieldCheck,
  building2: Building2,
  bookopen: BookOpen,
  users: Users,
  heart: Heart,
  star: Star,
  lightbulb: Lightbulb,
  target: Target,
  compass: Compass,
  smile: Smile,
  checkcircle: CheckCircle,
}

/**
 * Dynamically renders the icon based on backend data:
 * 1. Image URL (http/https or relative path)
 * 2. Icon class name (e.g., Bootstrap Icons "bi bi-stars", "bi bi-award-fill", etc.)
 * 3. Lucide icon name fallback
 */
function DynamicIcon({ icon }: { icon?: string | null }) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <i className="bi bi-mortarboard-fill text-2xl leading-none" />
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

  // 2. Class names (Bootstrap Icons "bi bi-...", "bi-...", FontAwesome "fa ...", etc.)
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
    return <i className={`${fullClass} text-2xl leading-none`} />
  }

  // 3. Lucide icon name lookup
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComponent = LUCIDE_ICON_MAP[cleanKey]
  if (LucideComponent) {
    return <LucideComponent className="w-6 h-6 stroke-[2]" />
  }

  // Default to standard class
  return <i className={`bi bi-${trimmed} text-2xl leading-none`} />
}

export default function FeatureCards() {
  const [features, setFeatures] = useState<FeatureItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const fetchFeaturesData = async () => {
      try {
        const response = await getFeatures()
        if (isMounted && response?.success && Array.isArray(response.data)) {
          setFeatures(response.data)
        }
      } catch (error) {
        console.error('Failed to load features:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchFeaturesData()

    return () => {
      isMounted = false
    }
  }, [])

  // Filter only active features and sort by sort_order ascending
  const activeFeatures = useMemo(() => {
    return features
      .filter((item) => item.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [features])

  useEffect(() => {
    if (activeFeatures.length > 0) {
      AOS.refresh()
    }
  }, [activeFeatures])

  if (isLoading) {
    return (
      <section className="relative z-20 bg-transparent py-10 overflow-hidden" aria-busy="true" aria-label="Loading school highlights">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5 items-stretch">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col items-center gap-3 animate-pulse min-h-[180px]"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                <div className="h-4 w-3/4 bg-slate-200 rounded mt-2" />
                <div className="h-3 w-5/6 bg-slate-100 rounded" />
                <div className="h-3 w-2/3 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (activeFeatures.length === 0) {
    return null
  }

  return (
    <section className="relative z-20 bg-transparent py-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5 items-stretch">
          {activeFeatures.map((item, index) => {
            // Dynamic color directly from the backend API
            const dynamicColor = item.color || '#e31e24'

            return (
              <div
                key={item.id}
                data-aos="fade-up"
                data-aos-delay={index * 100}
                style={{
                  boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = `${dynamicColor}60`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = ''
                }}
                className="relative bg-white rounded-2xl p-5 sm:p-6 text-center border border-slate-100 transition-all duration-300 hover:-translate-y-1.5 flex flex-col items-center justify-start h-full group sm:last:col-span-2 md:last:col-span-1 lg:last:col-span-1 sm:last:max-w-md sm:last:mx-auto md:last:max-w-none md:last:mx-0 w-full"
              >
                {/* Dynamic Badge Text from API */}
                {item.badge_text && (
                  <span
                    style={{
                      backgroundColor: `${dynamicColor}15`,
                      color: dynamicColor,
                      borderColor: `${dynamicColor}30`,
                    }}
                    className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border"
                  >
                    {item.badge_text}
                  </span>
                )}

                {/* Circular Badge Icon with Dynamic Background Color from API */}
                <div
                  style={{
                    backgroundColor: dynamicColor,
                    boxShadow: `0 4px 14px 0 ${dynamicColor}45`,
                  }}
                  className="w-12 h-12 rounded-2xl text-white flex items-center justify-center m-0 shadow-md group-hover:scale-110 transition-transform duration-300 shrink-0"
                >
                  <DynamicIcon icon={item.icon} />
                </div>

                {/* Title */}
                <h3 className="text-[15px] sm:text-base font-bold text-slate-900 m-0 leading-snug min-h-[44px] flex items-center justify-center text-center">
                  {item.title}
                </h3>

                {/* Subtitle / Description from API */}
                {(item.subtitle || item.description) && (
                  <p className="text-[13px] sm:text-sm text-[#111] leading-relaxed max-w-[210px] m-0">
                    {item.subtitle || item.description}
                  </p>
                )}

                {/* Additional Description if both subtitle and description exist */}
                {item.subtitle &&
                  item.description &&
                  item.subtitle !== item.description && (
                    <p className="text-[12px] sm:text-[13px] text-slate-600 leading-relaxed max-w-[210px] mt-1 m-0">
                      {item.description}
                    </p>
                  )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
