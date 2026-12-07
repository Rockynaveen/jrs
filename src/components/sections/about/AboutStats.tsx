'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { GraduationCap, ShieldCheck, Users, Sparkles, Award, Building2 } from 'lucide-react'
import type { BreadcrumbBannerStat } from '@/types/home.types'

const STAT_ICON_COLORS = [
  'text-amber-300',
  'text-emerald-300',
  'text-sky-300',
  'text-purple-300',
]

function renderStatIcon(icon?: string | null, index = 0) {
  const colorClass = STAT_ICON_COLORS[index % STAT_ICON_COLORS.length]
  const baseClass = `w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 stroke-[2] ${colorClass}`
  const trimmed = (icon || '').trim().toLowerCase()

  if (!trimmed) {
    return <Sparkles className={baseClass} />
  }
  if (trimmed.includes(' ') || trimmed.startsWith('bi-') || trimmed.startsWith('fa-')) {
    const fullClass = !trimmed.includes(' ') && trimmed.startsWith('bi-') ? `bi ${trimmed}` : trimmed
    return <i className={`${fullClass} text-2xl sm:text-3xl md:text-4xl leading-none ${colorClass}`} />
  }

  const normalized = trimmed.replace(/[-_\s]/g, '')
  if (normalized === 'graduationcap') return <GraduationCap className={baseClass} />
  if (normalized === 'shieldcheck') return <ShieldCheck className={baseClass} />
  if (normalized === 'users') return <Users className={baseClass} />
  if (normalized === 'sparkles') return <Sparkles className={baseClass} />
  if (normalized === 'award') return <Award className={baseClass} />
  if (normalized === 'building' || normalized === 'building2') return <Building2 className={baseClass} />

  return <i className={`bi bi-${trimmed} text-2xl sm:text-3xl md:text-4xl leading-none ${colorClass}`} />
}

function parseStatValue(rawValue: string): {
  numeric: number | null
  prefix: string
  suffix: string
} {
  const trimmed = (rawValue || '').trim()
  const match = trimmed.match(/^([^\d]*)(\d+)(.*)$/)
  if (!match) {
    return { numeric: null, prefix: '', suffix: trimmed }
  }
  const numeric = Number(match[2])
  if (!Number.isFinite(numeric)) {
    return { numeric: null, prefix: '', suffix: trimmed }
  }
  return {
    numeric,
    prefix: match[1] || '',
    suffix: match[3] || '',
  }
}

function CountUpNumber({
  value,
  prefix = '',
  suffix = '',
  start = false,
  duration = 1800,
}: {
  value: number
  prefix?: string
  suffix?: string
  start: boolean
  duration?: number
}) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!start) {
      setCount(0)
      return
    }

    let startTime: number | null = null
    let animationFrameId: number

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easedProgress = 1 - Math.pow(1 - progress, 3)
      const currentVal = Math.min(value, Math.round(easedProgress * value))
      setCount(currentVal)

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate)
      } else {
        setCount(value)
      }
    }

    animationFrameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrameId)
  }, [start, value, duration])

  return (
    <span>
      {prefix}
      {count}
      {suffix}
    </span>
  )
}

export interface AboutStatsProps {
  stats?: BreadcrumbBannerStat[]
  isLoading?: boolean
}

export default function AboutStats({ stats = [], isLoading = false }: AboutStatsProps) {
  const [isVisible, setIsVisible] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const sortedStats = useMemo(() => {
    return [...stats].sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [stats])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: '40px' }
    )

    observer.observe(node)

    return () => observer.disconnect()
  }, [sortedStats.length])

  if (!isLoading && sortedStats.length === 0) {
    return null
  }

  return (
    <div
      ref={containerRef}
      data-aos="fade-up"
      data-aos-delay="200"
      className="hero-stats absolute inset-x-0 bottom-3 sm:bottom-5 md:bottom-[26px] lg:bottom-[32px] z-[2] px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex sm:grid grid-cols-4 gap-2.5 sm:gap-3 md:gap-3.5 lg:gap-4 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      {isLoading
        ? [1, 2, 3, 4].map((n) => (
            <div
              key={n}
              style={{ borderRadius: '12px' }}
              className="rounded-[12px] h-[76px] sm:h-[82px] md:h-[88px] min-w-[210px] sm:min-w-0 w-full shrink-0 p-3.5 bg-white/[0.06] backdrop-blur-md border border-white/15 animate-pulse flex items-center gap-3.5"
            >
              <div className="w-9 h-9 rounded-lg bg-white/15 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-16 bg-white/20 rounded" />
                <div className="h-3 w-28 bg-white/15 rounded" />
              </div>
            </div>
          ))
        : sortedStats.map((item, idx) => {
            const parsed = parseStatValue(item.value)

            return (
              <div
                key={item.id ?? item.label}
                style={{ borderRadius: '12px' }}
                className="group relative overflow-hidden rounded-[12px] h-[76px] sm:h-[82px] md:h-[88px] min-w-[210px] sm:min-w-0 w-full shrink-0 p-2.5 sm:p-3 md:p-3.5 bg-transparent hover:bg-white/[0.06] backdrop-blur-md border border-white/20 hover:border-white/40 shadow-[0_4px_24px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 flex items-center justify-start px-3.5 sm:px-4 md:px-5 gap-3 sm:gap-3.5 md:gap-4"
              >
                {/* Subtle top ambient light highlight */}
                <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

                {/* Clean Icon without background */}
                <div className="flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                  {renderStatIcon(item.icon, idx)}
                </div>

                {/* Statistic Text (Number + Description) */}
                <div className="flex flex-col text-left min-w-0">
                  <h3 className="text-white text-base sm:text-lg md:text-[20px] lg:text-[22px] font-extrabold leading-tight m-0 mb-0.5 whitespace-nowrap tracking-tight font-['Manrope',sans-serif]">
                    {parsed.numeric !== null ? (
                      <CountUpNumber
                        value={parsed.numeric}
                        prefix={parsed.prefix}
                        suffix={parsed.suffix}
                        duration={1600 + idx * 150}
                        start={isVisible}
                      />
                    ) : (
                      <span>{item.value}</span>
                    )}
                  </h3>
                  <p className="text-white/80 text-[10.5px] sm:text-[11.5px] md:text-[12px] font-medium leading-tight m-0 whitespace-nowrap truncate font-['Inter',sans-serif]">
                    {item.label}
                  </p>
                </div>
              </div>
            )
          })}
    </div>
  )
}
