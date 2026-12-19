'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { useDeferredActivation } from '@/hooks'
import { getEvents } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { SchoolEvent } from '@/types/home.types'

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

// Helper to extract or fallback date badge day & month
function getBadgeDayAndMonth(event: SchoolEvent): { day: string; month: string } {
  if (event.badge_day && event.badge_month) {
    return { day: event.badge_day, month: event.badge_month }
  }
  if (event.event_date) {
    const d = new Date(event.event_date)
    if (!isNaN(d.getTime())) {
      const day = d.getDate().toString().padStart(2, '0')
      const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
      return { day, month }
    }
  }
  return { day: event.badge_day || '', month: event.badge_month || '' }
}

export default function EventsSection() {
  const [events, setEvents] = useState<SchoolEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const shouldFetch = useDeferredActivation(450)

  // Fetch events from backend API
  useEffect(() => {
    if (!shouldFetch) return
    let isMounted = true

    const fetchEvents = async () => {
      try {
        const response = await getEvents()
        if (isMounted && response?.success && Array.isArray(response.data)) {
          setEvents(response.data)
        }
      } catch (error) {
        console.error('Failed to load school events:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchEvents()

    return () => {
      isMounted = false
    }
  }, [shouldFetch])

  // Filter only active events and sort by sort_order ascending
  const activeEvents = useMemo(() => {
    return events
      .filter((item) => item.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [events])

  // Gracefully hide section when loading or when there are no active events in the database
  if (isLoading || activeEvents.length === 0) {
    return null
  }

  return (
    <section id="events" className="py-10 bg-transparent overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Heading & Description */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
                  LATEST EVENTS
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>
              <h2
                style={{ lineHeight: '50px' }}
                className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                What's Happening <br className="hidden sm:block" />
                at <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>JRS</span>
              </h2>
            </div>

            <p className="text-[15px] sm:text-base text-[#111] leading-relaxed">
              Explore our recent events, celebrations and achievements that make JRS a vibrant place to learn and grow.
            </p>

            <div>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-[#e31e24] hover:bg-red-700 active:scale-95 shadow-md shadow-red-600/20 transition-all duration-200 cursor-pointer"
              >
                <span>View All Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Event Cards Grid */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {activeEvents.map((event) => {
                const badge = getBadgeDayAndMonth(event)
                const imgUrl = resolveImageUrl(event.image_path)

                return (
                  <div
                    key={event.id}
                    style={{ boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px' }}
                    className="bg-white rounded-2xl border border-slate-100 hover:border-red-200 transition-all duration-300 overflow-hidden flex flex-col h-full group"
                  >
                    {/* Event Image */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 shrink-0">
                      <SchoolImage
                        src={imgUrl}
                        alt={event.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        fallbackText={event.title}
                        fallbackBg="from-slate-100 via-rose-50 to-slate-200"
                      />

                      {/* Date Badge over image */}
                      {(badge.day || badge.month) && (
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs rounded-xl py-1 px-2.5 shadow-sm border border-slate-100 flex flex-col items-center leading-tight">
                          {badge.day && (
                            <span className="text-sm font-bold text-[#e31e24]">
                              {badge.day}
                            </span>
                          )}
                          {badge.month && (
                            <span className="text-[10px] font-bold text-[#031c3f] tracking-wider uppercase">
                              {badge.month}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Card Content Body */}
                    <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <h3 className="text-[15px] sm:text-base font-bold text-[#031c3f] leading-snug group-hover:text-[#e31e24] transition-colors line-clamp-2">
                          {event.title}
                        </h3>
                        {event.description && (
                          <p className="text-[13px] sm:text-[13.5px] text-[#111] leading-relaxed mt-2 line-clamp-3">
                            {event.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 mt-4 border-t border-slate-100">
                        <Link
                          href={
                            event.linked_tab?.slug
                              ? `/events/?category=${encodeURIComponent(event.linked_tab.slug)}`
                              : event.event_tab_id
                                ? `/events/?tab_id=${event.event_tab_id}`
                                : '/events/'
                          }
                          className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#e31e24] hover:text-[#b91c1c] transition-colors group/link cursor-pointer"
                        >
                          <span>Explore event</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
