'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import {
  Activity,
  Trophy,
  Bus,
  ShieldCheck,
  HeartPulse,
  Building2,
  Wifi,
  ArrowRight,
  Sparkles,
  BookOpen,
  FlaskConical,
  Brain,
  Laptop,
} from 'lucide-react'
import { getFacilities } from '@/services/home.service'
import { getFacilityHref } from '@/lib/utils'
import type { FacilityData } from '@/types/home.types'

const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  flask: FlaskConical,
  flaskconical: FlaskConical,
  science: FlaskConical,
  brain: Brain,
  cognospace: Brain,
  laptop: Laptop,
  computer: Laptop,
  trophy: Trophy,
  sports: Trophy,
  bus: Bus,
  transport: Bus,
  activity: Activity,
  building: Building2,
  building2: Building2,
  shieldcheck: ShieldCheck,
  security: ShieldCheck,
  heartpulse: HeartPulse,
  medical: HeartPulse,
  wifi: Wifi,
  book: BookOpen,
  library: BookOpen,
  sparkles: Sparkles,
}

function DynamicFacilityIcon({ icon, className = 'w-6 h-6 sm:w-7 sm:h-7' }: { icon?: string | null; className?: string }) {
  if (!icon || typeof icon !== 'string') {
    return <Sparkles className={`${className} stroke-[2.2] text-white`} />
  }

  const trimmed = icon.trim()

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return <img src={trimmed} alt="" className="w-6 h-6 sm:w-7 sm:h-7 object-contain" />
  }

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
    return <i className={`${fullClass} text-xl sm:text-2xl text-white leading-none`} />
  }

  const cleanKey = trimmed.toLowerCase().replace(/[-_\s]/g, '')
  const LucideComp = LUCIDE_ICONS[cleanKey]
  if (LucideComp) {
    return <LucideComp className={`${className} stroke-[2.2] text-white`} />
  }

  return <i className={`bi bi-${trimmed} text-xl sm:text-2xl text-white leading-none`} />
}

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<FacilityData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 600,
      once: true,
    })
  }, [])

  const fetchFacilitiesData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getFacilities()
      if (response?.success && Array.isArray(response.data)) {
        setFacilities(response.data)
      } else {
        setFacilities([])
      }
    } catch (err) {
      console.error('Failed to load facilities:', err)
      setError('Unable to load facilities at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFacilitiesData()
  }, [fetchFacilitiesData])

  // Filter only active facilities and sort by sort_order ascending
  const activeFacilities = useMemo(() => {
    return facilities
      .filter((item) => item.is_active === true || (item.is_active as unknown) === 1)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [facilities])

  useEffect(() => {
    if (activeFacilities.length > 0) {
      AOS.refresh()
    }
  }, [activeFacilities])

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Header */}
      <Navbar activePage="facilities" />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <PageHero
          breadcrumb="Facilities"
          title="State-of-the-Art"
          titleHighlight="Facilities"
          subtitle="World Class Infrastructure with Elegant Ambience."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Facilities"
        />

        {/* 3. Simple & Clean Facilities Section */}
        <section id="facilities-list" className="py-10 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
              {/* Eyebrow: — OUR CAMPUS — */}
              <div className="flex items-center justify-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
                  OUR CAMPUS
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-tight">
                State-of-the-Art <span className="text-[#e31e24]">Facilities</span>
              </h2>
              <p className="text-[#111] text-sm sm:text-base mt-2.5 leading-relaxed">
                The campus boasts of the following unique facilities to make this happen:
              </p>
            </div>

            {/* Loading State: Skeletons */}
            {isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div
                    key={n}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 flex items-center gap-3.5 sm:gap-4 shadow-xs animate-pulse"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 bg-slate-200 rounded w-4/5" />
                      <div className="h-3 bg-slate-100 rounded w-3/5" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!isLoading && error && (
              <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto">
                <p className="text-sm text-slate-600 mb-3">{error}</p>
                <button
                  type="button"
                  onClick={fetchFacilitiesData}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && activeFacilities.length === 0 && (
              <div className="text-center py-12 px-4 bg-slate-50/70 rounded-2xl border border-slate-200 max-w-lg mx-auto">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <Building2 className="w-6 h-6 text-[#031c3f]" />
                </div>
                <h3 className="text-base font-bold text-[#031c3f] mb-1">State-of-the-Art Facilities</h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Campus facility details will be updated shortly.
                </p>
              </div>
            )}

            {/* Active Facilities Grid */}
            {!isLoading && !error && activeFacilities.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {activeFacilities.map((item, index) => {
                  const href = getFacilityHref(item)
                  const content = (
                    <div
                      data-aos="fade-up"
                      data-aos-delay={index * 50}
                      className="p-4 sm:p-5 rounded-2xl bg-white hover:bg-slate-50/50 border border-slate-200/90 hover:border-[#e31e24]/40 transition-all duration-200 flex items-center gap-3.5 sm:gap-4 group shadow-xs hover:shadow-md h-full"
                    >
                      <div
                        style={{ backgroundColor: 'rgb(6, 60, 163)' }}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-md transition-transform duration-200 group-hover:scale-110"
                      >
                        <DynamicFacilityIcon icon={item.icon} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] sm:text-[14px] font-medium text-[#111] group-hover:text-[#e31e24] transition-colors leading-snug">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  )

                  if (href) {
                    return (
                      <Link key={item.id} href={href} className="block h-full">
                        {content}
                      </Link>
                    )
                  }

                  return (
                    <div key={item.id} className="block h-full">
                      {content}
                    </div>
                  )
                })}
              </div>
            )}

            {/* Invitation Glassmorphic Card with Contained Background Image */}
            <div
              className="mt-14 relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/20"
              data-aos="fade-up"
            >
              {/* Background Image confined strictly to this card */}
              <div className="absolute inset-0 z-0">
                <img
                  src="/images/campus-building.jpg"
                  alt="JRS International School Campus"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#031127]/90 via-[#031c3f]/80 to-[#031127]/90 backdrop-blur-[2px]" />
              </div>

              {/* Glassmorphic Content Layer */}
              <div className="relative z-10 w-full bg-white/10 p-6 sm:p-8 lg:p-10 backdrop-blur-md shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-10">
                  {/* Left Side: Content */}
                  <div className="flex-1 space-y-3 sm:space-y-4 text-left">
                    <div className="mb-1">
                      <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-amber-300">
                        JOIN THE JRS JOURNEY
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl lg:text-[28px] font-bold leading-snug sm:leading-[38px] text-white drop-shadow-sm">
                      We invite everyone to join us on our journey towards <span className="text-amber-300">excellence</span>.
                    </h3>

                    <p className="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-2xl">
                      Experience our vibrant learning atmosphere, state-of-the-art facilities, and nurturing environment firsthand.
                    </p>
                  </div>

                  {/* Right Side: Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-end xl:items-center gap-3 shrink-0">
                    <Link
                      href="/admissions"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 transition-all shadow-lg shadow-red-600/30 whitespace-nowrap"
                    >
                      <span>Book a Campus Tour</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/#contact"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20 backdrop-blur-sm transition-all whitespace-nowrap"
                    >
                      <span>Contact School</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 4. Footer */}
      <Footer />
    </div>
  )
}
