'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import { Eye, Rocket } from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getVisionMission } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { VisionMissionItem } from '@/types/home.types'

// Helper to resolve absolute or relative image URLs from backend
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

// Dynamic icon renderer for Bootstrap icons, with Lucide fallbacks
function DynamicVisionMissionIcon({
  icon,
  cardType,
  index,
}: {
  icon?: string | null
  cardType?: string | null
  index: number
}) {
  const isVision =
    (cardType && cardType.toLowerCase().includes('vision')) || index === 0

  if (!icon || typeof icon !== 'string' || !icon.trim()) {
    return isVision ? (
      <Eye className="w-5 h-5 stroke-[2.5]" />
    ) : (
      <Rocket className="w-5 h-5 stroke-[2.5]" />
    )
  }

  const trimmed = icon.trim()

  // 1. Full class strings (e.g., "bi bi-eye", "bi-eye", "fa fa-eye")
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
    return <i className={`${fullClass} text-xl text-white leading-none`} />
  }

  // 2. Lucide icon keywords
  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  if (cleanKey === 'eye' || cleanKey === 'vision') {
    return <Eye className="w-5 h-5 stroke-[2.5]" />
  }
  if (cleanKey === 'rocket' || cleanKey === 'mission') {
    return <Rocket className="w-5 h-5 stroke-[2.5]" />
  }

  // 3. Fallback to Bootstrap icon class by name
  return <i className={`bi bi-${trimmed} text-xl text-white leading-none`} />
}

// Format eyebrow text (e.g., supports API 'eyebrow', 'type', or 'card_type')
function formatEyebrow(card: VisionMissionItem, index = 0): string {
  if (card.eyebrow && typeof card.eyebrow === 'string' && card.eyebrow.trim()) {
    return card.eyebrow.trim().toUpperCase()
  }
  const rawType = card.type || card.card_type
  if (!rawType || typeof rawType !== 'string' || !rawType.trim()) {
    return index === 0 ? 'OUR VISION' : 'OUR MISSION'
  }
  const clean = rawType.trim()
  if (clean.toLowerCase().startsWith('our ')) {
    return clean.toUpperCase()
  }
  return `OUR ${clean.toUpperCase()}`
}

// Resolve card color (hex, rgb, hsl, or CSS color name; fallback to #e31e24)
function resolveCardColor(color?: string | null): string {
  if (!color || typeof color !== 'string' || !color.trim()) {
    return '#e31e24'
  }
  const trimmed = color.trim()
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
  return '#e31e24'
}

// Resolve background photo for the card with backend URL support
function resolveCardBg(card: VisionMissionItem, index: number): string {
  if (card.image_path) {
    const resolved = resolveImageUrl(card.image_path)
    if (resolved) return resolved
  }
  if (card.image_url) {
    const resolved = resolveImageUrl(card.image_url)
    if (resolved) return resolved
  }
  const cardType = card.eyebrow || card.type || card.card_type || ''
  const isVision = cardType.toLowerCase().includes('vision') || index === 0
  return isVision ? '/images/library.jpg' : '/images/science-lab.jpg'
}

export default function AboutVisionMission() {
  const [cards, setCards] = useState<VisionMissionItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchVisionMissionData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getVisionMission()
      const data = response?.data
      if (Array.isArray(data)) {
        setCards(data)
      } else if (Array.isArray(response)) {
        setCards(response)
      } else {
        setCards([])
      }
    } catch (err) {
      console.warn('Failed to load vision & mission data:', err)
      setError('Unable to load Vision & Mission content.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVisionMissionData()
  }, [fetchVisionMissionData])

  useEffect(() => {
    if (cards.length > 0) {
      AOS.refresh()
    }
  }, [cards])

  // Filter active cards and sort by sort_order ascending
  const activeCards = useMemo(() => {
    return cards
      .filter((c) => c.is_active !== false)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [cards])

  // Simple Loading State: 2 skeletons matching the exact card dimensions
  if (isLoading) {
    return (
      <section id="vision-mission" className="py-[50px] bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-100 min-h-[380px] sm:min-h-[420px] p-6 sm:p-8 lg:p-10 flex flex-col justify-between animate-pulse"
              >
                <div className="space-y-4 max-w-[70%]">
                  <div className="h-4 bg-slate-200 rounded w-28" />
                  <div className="h-7 bg-slate-200 rounded w-4/5" />
                  <div className="h-3.5 bg-slate-200 rounded w-full" />
                  <div className="h-3.5 bg-slate-200 rounded w-5/6" />
                </div>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  // Error State with Retry
  if (error && activeCards.length === 0) {
    return (
      <section id="vision-mission" className="py-8 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-slate-500 mb-2">{error}</p>
          <button
            type="button"
            onClick={fetchVisionMissionData}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </section>
    )
  }

  // If no cards are returned, avoid rendering empty section
  if (activeCards.length === 0) {
    return null
  }

  return (
    <section id="vision-mission" className="py-[50px] bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 ${
            activeCards.length > 1 ? 'lg:grid-cols-2' : 'lg:grid-cols-2'
          } gap-6 sm:gap-8`}
        >
          {activeCards.map((card, index) => {
            const cardColor = resolveCardColor(card.color)
            const eyebrowText = formatEyebrow(card, index)
            const bgImage = resolveCardBg(card, index)
            const cardType =
              card.eyebrow || card.type || card.card_type || (index === 0 ? 'vision' : 'mission')

            return (
              <div
                key={card.id}
                className="relative overflow-hidden rounded-3xl border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.16)] transition-all duration-300 min-h-[380px] sm:min-h-[420px] flex flex-col justify-between group"
              >
                {/* Full Background Image */}
                <div className="absolute inset-0 z-0">
                  <SchoolImage
                    src={bgImage}
                    alt={`JRS International School - ${card.title}`}
                    className="w-full h-full object-cover object-center sm:object-right transform group-hover:scale-105 transition-transform duration-700 ease-out"
                    fallbackText={card.title}
                    fallbackBg="from-slate-900 to-[#031c3f]"
                  />
                  {/* Dark Gradient Overlay for Text Visibility: Heavy dark on text side (left), fading toward right to showcase the photo */}
                  <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#031c3f]/95 via-[#031c3f]/85 via-55% to-[#031c3f]/25 pointer-events-none" />
                  {/* Mobile overlay protecting text readability */}
                  <div className="sm:hidden absolute inset-0 bg-gradient-to-t from-[#031c3f]/95 via-[#031c3f]/85 to-[#031c3f]/50 pointer-events-none" />
                </div>

                {/* Content Area on the Text Side */}
                <div className="relative z-10 p-6 sm:p-8 lg:p-9 xl:p-10 flex flex-col justify-between h-full max-w-full sm:max-w-[72%] lg:max-w-[76%] xl:max-w-[70%]">
                  <div>
                    {/* Standardized Eyebrow with Symmetrical Accent Lines */}
                    <div className="flex items-center gap-2 mb-2.5">
                      <span
                        className="w-6 h-[2px]"
                        style={{ backgroundColor: cardColor }}
                      />
                      <span
                        className="text-xs sm:text-[13px] font-bold uppercase tracking-wider"
                        style={{ color: cardColor }}
                      >
                        {eyebrowText}
                      </span>
                      <span
                        className="w-6 h-[2px]"
                        style={{ backgroundColor: cardColor }}
                      />
                    </div>

                    {/* Main Heading */}
                    <h3 className="text-xl sm:text-2xl lg:text-[25px] font-extrabold text-white leading-snug tracking-tight mt-1">
                      {card.title}
                    </h3>

                    {/* Description Paragraph */}
                    <p className="text-slate-200 text-[14px] sm:text-[15px] lg:text-[16px] lg:leading-[26px] mt-2.5 sm:mt-3 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  {/* Bottom Circular Action/Badge Icon */}
                  <div className="pt-6 sm:pt-8">
                    <div
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-full text-white flex items-center justify-center shadow-lg group-hover:scale-110 active:scale-95 transition-all duration-300"
                      style={{
                        backgroundColor: cardColor,
                      }}
                    >
                      <DynamicVisionMissionIcon
                        icon={card.icon}
                        cardType={cardType}
                        index={index}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
