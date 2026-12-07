'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Trophy,
  Share2,
  Building2,
  Users,
  ShieldCheck,
  Presentation,
  FileCheck2,
  BookOpen,
  Bus,
  Compass,
  Palette,
  Medal,
  Award,
  Sparkles,
  Heart,
  HeartPulse,
  Star,
  CheckCircle2,
  GraduationCap,
  Globe,
  Target,
  Lightbulb,
  Rocket,
  Cpu,
  Leaf,
  Activity,
  Laptop,
} from 'lucide-react'
import { getWhyChoose } from '@/services/home.service'
import type { WhyChooseItem } from '@/types/home.types'

const FALLBACK_COLORS = [
  '#dc2626',
  '#2563eb',
  '#d97706',
  '#7e22ce',
  '#059669',
  '#0284c7',
  '#16a34a',
  '#ea580c',
]

const LUCIDE_ICONS: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  trophy: Trophy,
  share: Share2,
  share2: Share2,
  building: Building2,
  building2: Building2,
  users: Users,
  user: Users,
  shield: ShieldCheck,
  shieldcheck: ShieldCheck,
  presentation: Presentation,
  filecheck: FileCheck2,
  filecheck2: FileCheck2,
  book: BookOpen,
  bookopen: BookOpen,
  bus: Bus,
  compass: Compass,
  palette: Palette,
  art: Palette,
  medal: Medal,
  award: Award,
  sparkles: Sparkles,
  heart: Heart,
  heartpulse: HeartPulse,
  star: Star,
  check: CheckCircle2,
  checkcircle: CheckCircle2,
  checkcircle2: CheckCircle2,
  graduationcap: GraduationCap,
  academic: GraduationCap,
  education: GraduationCap,
  globe: Globe,
  target: Target,
  lightbulb: Lightbulb,
  rocket: Rocket,
  cpu: Cpu,
  leaf: Leaf,
  activity: Activity,
  laptop: Laptop,
}

// Dynamic Icon renderer supporting Lucide React icons, Bootstrap icons, and FontAwesome
function DynamicWhyChooseIcon({
  icon,
  className = 'w-5 h-5 text-white',
}: {
  icon?: string | null
  className?: string
}) {
  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return <Sparkles className={className} />
  }

  const trimmed = icon.trim()

  // 1. Direct class names (Bootstrap Icons "bi bi-...", "bi-...", FontAwesome, etc.)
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
    return <i className={`${fullClass} text-xl leading-none`} />
  }

  // 2. Lucide component lookup (case-insensitive, ignores dashes/underscores/spaces)
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className={className} />
  }

  // 3. Fallback to Bootstrap icon by name
  return <i className={`bi bi-${trimmed} text-xl leading-none`} />
}

const COLOR_NAME_MAP: Record<string, string> = {
  red: '#dc2626',
  blue: '#2563eb',
  amber: '#d97706',
  purple: '#7e22ce',
  emerald: '#059669',
  sky: '#0284c7',
  green: '#16a34a',
  orange: '#ea580c',
  rose: '#e11d48',
  indigo: '#4f46e5',
  teal: '#0d9488',
  cyan: '#0891b2',
  pink: '#db2777',
  yellow: '#ca8a04',
}

// Resolve color string (hex, rgb, hsl, Tailwind color name, or CSS color name; fallback if missing)
function resolveColor(color?: string | null, fallback = '#dc2626'): string {
  if (!color || typeof color !== 'string' || !color.trim()) {
    return fallback
  }
  const trimmed = color.trim()
  const mapped = COLOR_NAME_MAP[trimmed.toLowerCase()]
  if (mapped) {
    return mapped
  }
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('rgb') ||
    trimmed.startsWith('hsl')
  ) {
    return trimmed
  }
  if (/^[a-zA-Z]+$/.test(trimmed)) {
    return trimmed
  }
  return fallback
}

export default function AboutWhyChoose() {
  const [items, setItems] = useState<WhyChooseItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchWhyChooseData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getWhyChoose()
      const data = response?.data
      if (Array.isArray(data)) {
        setItems(data)
      } else if (Array.isArray(response)) {
        setItems(response)
      } else {
        setItems([])
      }
    } catch (err) {
      console.warn('Failed to load why choose us data:', err)
      setError('Unable to load Why Choose Us content.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchWhyChooseData()
  }, [fetchWhyChooseData])

  // Show only active items sorted by sort_order ascending
  const activeItems = useMemo(() => {
    return items
      .filter((item) => item.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [items])

  // Partition items into top 5 feature cards (2nd style) and remaining compact badges (1st style)
  // If backend explicitly marks items as 'badge', respect that split; otherwise keep top 5 as cards and rest as compact badges
  const { featureCards, badgeItems } = useMemo(() => {
    const explicitBadges = activeItems.filter(
      (item) => Boolean(item.type && item.type.toLowerCase() === 'badge')
    )
    if (explicitBadges.length > 0) {
      return {
        featureCards: activeItems.filter(
          (item) => !item.type || item.type.toLowerCase() !== 'badge'
        ),
        badgeItems: explicitBadges,
      }
    }
    return {
      featureCards: activeItems.slice(0, 5),
      badgeItems: activeItems.slice(5),
    }
  }, [activeItems])

  // If no items are returned after loading, gracefully avoid empty space
  if (!isLoading && !error && activeItems.length === 0) {
    return null
  }

  return (
    <section id="why-choose" className="py-[50px] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              WHY CHOOSE JRS
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>
          <h2
            style={{ lineHeight: '50px' }}
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
          >
            What Makes JRS <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Different?</span>
          </h2>
        </div>

        {/* Loading State: Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-100 p-6 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col items-center justify-between animate-pulse min-h-[220px]"
              >
                <div className="flex flex-col items-center w-full space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-200 mb-1" />
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State with Retry */}
        {!isLoading && error && activeItems.length === 0 && (
          <div className="text-center py-8 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto">
            <p className="text-sm text-slate-600 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchWhyChooseData}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Dynamic Feature Cards Grid */}
        {!isLoading && featureCards.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {featureCards.map((item, index) => {
              const color = resolveColor(
                item.icon_color,
                FALLBACK_COLORS[index % FALLBACK_COLORS.length]
              )

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-100 p-6 text-center shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col items-center justify-between"
                >
                  <div className="flex flex-col items-center w-full">
                    {/* Colored Circular Icon Badge */}
                    <div
                      style={{ backgroundColor: color }}
                      className="w-12 h-12 rounded-full text-white flex items-center justify-center shadow-sm mb-4 shrink-0 transition-transform duration-200 hover:scale-105"
                    >
                      <DynamicWhyChooseIcon icon={item.icon} className="w-5 h-5 text-white" />
                    </div>

                    <h3 className="text-sm sm:text-[15px] font-bold text-[#031c3f] leading-snug">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="text-[14px] text-[#111] leading-relaxed mt-2.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Optional Dynamic Badges Grid (if badge items are returned) */}
        {!isLoading && badgeItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-4.5 mt-6">
            {badgeItems.map((badge, index) => {
              const color = resolveColor(
                badge.icon_color,
                FALLBACK_COLORS[index % FALLBACK_COLORS.length]
              )

              return (
                <div
                  key={badge.id}
                  className="bg-white rounded-xl border border-slate-100 p-4 sm:p-4.5 text-center shadow-[0_1px_6px_rgba(0,0,0,0.02)] hover:border-slate-300 hover:shadow-sm hover:bg-slate-50/60 transition-all flex flex-col items-center justify-center min-h-[100px]"
                >
                  <div className="mb-2.5" style={{ color }}>
                    <DynamicWhyChooseIcon icon={badge.icon} className="w-5 h-5" />
                  </div>
                  <span className="text-[14px] sm:text-[15px] font-medium text-[#111] leading-snug">
                    {badge.title}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
