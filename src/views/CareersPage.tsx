'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import { FaWhatsapp } from 'react-icons/fa'
import {
  Users,
  GraduationCap,
  Lightbulb,
  Star,
  Mail,
  CheckCircle2,
  Send,
} from 'lucide-react'
import { getTeachingOverview, getCareerBenefits, getCareerHowToApply } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { TeachingOverviewData, CareerBenefitItem, CareerHowToApplyData } from '@/types/home.types'

// Helper to resolve relative or absolute image URLs from backend
function resolveImageUrl(imagePath?: string | null): string {
  if (!imagePath || typeof imagePath !== 'string') return '/images/admissions-bg.jpg'
  const trimmed = imagePath.trim()
  if (!trimmed) return '/images/admissions-bg.jpg'
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

export default function CareersPage() {
  const [teaching, setTeaching] = useState<TeachingOverviewData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Work Culture & Benefits State
  const [benefits, setBenefits] = useState<CareerBenefitItem[]>([])
  const [isBenefitsLoading, setIsBenefitsLoading] = useState(true)
  const [benefitsError, setBenefitsError] = useState<string | null>(null)

  // How To Apply / Application Process State
  const [howToApply, setHowToApply] = useState<CareerHowToApplyData | null>(null)
  const [isHowToApplyLoading, setIsHowToApplyLoading] = useState(true)
  const [howToApplyError, setHowToApplyError] = useState<string | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchTeachingData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getTeachingOverview()
      if (data) {
        setTeaching(data)
      } else {
        setTeaching(null)
      }
    } catch (err) {
      console.warn('Failed to load teaching overview data:', err)
      setError('Unable to load Teaching at JRS section at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchBenefitsData = useCallback(async () => {
    setIsBenefitsLoading(true)
    setBenefitsError(null)
    try {
      const data = await getCareerBenefits()
      setBenefits(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load career benefits data:', err)
      setBenefitsError('Unable to load Work Culture & Benefits at this time.')
    } finally {
      setIsBenefitsLoading(false)
    }
  }, [])

  const fetchHowToApplyData = useCallback(async () => {
    setIsHowToApplyLoading(true)
    setHowToApplyError(null)
    try {
      const data = await getCareerHowToApply()
      setHowToApply(data ?? null)
    } catch (err) {
      console.warn('Failed to load career how-to-apply data:', err)
      setHowToApplyError('Unable to load Application Process at this time.')
    } finally {
      setIsHowToApplyLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTeachingData()
    fetchBenefitsData()
    fetchHowToApplyData()
  }, [fetchTeachingData, fetchBenefitsData, fetchHowToApplyData])

  useEffect(() => {
    if (teaching) {
      AOS.refresh()
    }
  }, [teaching])

  useEffect(() => {
    if (benefits.length > 0) {
      AOS.refresh()
    }
  }, [benefits])

  useEffect(() => {
    if (howToApply) {
      AOS.refresh()
    }
  }, [howToApply])

  const parsedChecklistItems = useMemo<string[]>(() => {
    const items = howToApply?.checklist_items
    if (!items) return []
    if (Array.isArray(items)) {
      return items.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    }
    if (typeof items === 'string') {
      try {
        const parsed = JSON.parse(items)
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        }
      } catch {
        return items.split('\n').map((s) => s.trim()).filter(Boolean)
      }
    }
    return []
  }, [howToApply?.checklist_items])

  const renderHowToApplyTitle = (rawTitle?: string) => {
    if (!rawTitle) {
      return (
        <>
          Who are passionate about their field –
          <span
            style={{ lineHeight: '44px' }}
            className="text-[#e31e24] block mt-1.5 leading-[44px]"
          >
            A great future awaits you at JRS
          </span>
        </>
      )
    }

    if (rawTitle.includes('\n')) {
      const [first, ...rest] = rawTitle.split('\n')
      return (
        <>
          {first}
          <span
            style={{ lineHeight: '44px' }}
            className="text-[#e31e24] block mt-1.5 leading-[44px]"
          >
            {rest.join(' ')}
          </span>
        </>
      )
    }

    const trimmed = rawTitle.trim()
    if (trimmed.endsWith('–') || trimmed.endsWith('-')) {
      return (
        <>
          {trimmed}
          <span
            style={{ lineHeight: '44px' }}
            className="text-[#e31e24] block mt-1.5 leading-[44px]"
          >
            A great future awaits you at JRS
          </span>
        </>
      )
    }

    if (trimmed.includes(' – ')) {
      const [part1, ...rest] = trimmed.split(' – ')
      return (
        <>
          {part1} –
          <span
            style={{ lineHeight: '44px' }}
            className="text-[#e31e24] block mt-1.5 leading-[44px]"
          >
            {rest.join(' – ')}
          </span>
        </>
      )
    }

    return trimmed
  }

  const filteredBenefits = useMemo(() => {
    return benefits
      .filter((item) => item.is_active === true || (item.is_active as any) === 1)
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
  }, [benefits])

  const renderBenefitIcon = (iconClass?: string | null, index = 0) => {
    if (!iconClass || typeof iconClass !== 'string' || !iconClass.trim()) {
      const fallbackIcons = [Users, GraduationCap, Lightbulb, Star]
      const Fallback = fallbackIcons[index % fallbackIcons.length]
      return <Fallback className="w-5 h-5 stroke-[2.2] text-white" />
    }

    const trimmed = iconClass.trim()
    if (trimmed.startsWith('bi ') || trimmed.startsWith('bi-')) {
      const fullClass =
        !trimmed.includes(' ') && trimmed.startsWith('bi-')
          ? `bi ${trimmed}`
          : trimmed
      return <i className={`${fullClass} text-[20px] text-white leading-none`} />
    }

    return <i className={`bi bi-${trimmed} text-[20px] text-white leading-none`} />
  }

  const imgUrl = useMemo(() => {
    return resolveImageUrl(teaching?.image_path || (teaching as any)?.image_url)
  }, [teaching])

  const renderTitle = (rawTitle?: string) => {
    if (!rawTitle) {
      return (
        <>
          Grow. Teach. <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Inspire.</span>
          <br className="hidden sm:inline" />
          Make a <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Difference.</span>
        </>
      )
    }
    const words = rawTitle.trim().split(/\s+/)
    if (words.length <= 1) return rawTitle
    const lastWord = words.pop()
    return (
      <>
        {words.join(' ')}{' '}
        <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>
          {lastWord}
        </span>
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Header Navigation */}
      <Navbar activePage="careers" />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <PageHero
          breadcrumb="Careers"
          title="Careers"
          titleHighlight="@ JRS"
          subtitle="Be a part of a team that shapes brighter futures."
          imageSrc="/images/careers-hero.jpg"
          imageAlt="Careers at JRS International School"
          imagePosition="object-cover object-[center_35%]"
        />

        {/* 3. Section 1: Teaching at JRS */}
        {isLoading && (
          <section className="py-10 bg-white overflow-hidden animate-pulse">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-10 bg-slate-200 rounded w-4/5" />
                  <div className="space-y-2 pt-2">
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-5/6" />
                    <div className="h-4 bg-slate-100 rounded w-4/6" />
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <div className="rounded-3xl aspect-[16/10] bg-slate-200" />
                </div>
              </div>
            </div>
          </section>
        )}

        {!isLoading && error && !teaching && (
          <section className="py-10 bg-white">
            <div className="max-w-md mx-auto text-center p-6 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-sm text-slate-600 mb-3">{error}</p>
              <button
                type="button"
                onClick={fetchTeachingData}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </section>
        )}

        {!isLoading && !error && !teaching && (
          <section className="py-10 bg-white">
            <div className="max-w-md mx-auto text-center p-8 bg-slate-50/70 rounded-2xl border border-slate-200/80">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                <GraduationCap className="w-6 h-6 text-[#031c3f]" />
              </div>
              <h3 className="text-base font-bold text-[#031c3f] mb-1">
                Teaching at JRS
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Teaching overview details will be updated shortly.
              </p>
            </div>
          </section>
        )}

        {!isLoading && teaching && (
          <section className="py-10 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Left Column: Heading and Body */}
                <div className="lg:col-span-6 space-y-4" data-aos="fade-right">
                  <div>
                    {/* Eyebrow */}
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                      <span
                        style={{ fontSize: '13px', lineHeight: '23px' }}
                        className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                      >
                        TEACHING AT JRS
                      </span>
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                    </div>

                    <h2
                      style={{ fontSize: '40px', lineHeight: '50px' }}
                      className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
                    >
                      {renderTitle(teaching.title)}
                    </h2>
                  </div>

                  {/* Description Paragraph */}
                  <p
                    style={{ lineHeight: '30px' }}
                    className="text-[#111] text-sm sm:text-[15px] leading-[30px] sm:leading-[30px] pt-1 whitespace-pre-line"
                  >
                    {teaching.description}
                  </p>
                </div>

                {/* Right Column: Campus Architecture Image */}
                <div className="lg:col-span-6" data-aos="fade-left">
                  <div className="relative rounded-3xl overflow-hidden aspect-[16/10] shadow-md bg-slate-100 group">
                    <img
                      src={imgUrl}
                      alt={
                        teaching.title
                          ? `${teaching.title} - JRS International School`
                          : 'Teaching at JRS International School'
                      }
                      className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        const target = e.currentTarget
                        if (target.src !== window.location.origin + '/images/admissions-bg.jpg') {
                          target.src = '/images/admissions-bg.jpg'
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4. Section 2: "Why Join JRS?" (Work Culture & Benefits) */}
        <section className="py-10 bg-transparent overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Centered Heading */}
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10" data-aos="fade-up">
              {/* Eyebrow */}
              <div className="flex items-center justify-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span
                  style={{ fontSize: '13px', lineHeight: '23px' }}
                  className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                >
                  WORK CULTURE & BENEFITS
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>

              <h2
                style={{ fontSize: '40px', lineHeight: '50px' }}
                className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                Why Join <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>JRS?</span>
              </h2>
            </div>

            {/* Loading Skeleton */}
            {isBenefitsLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 flex items-start gap-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-3/4" />
                      <div className="h-3 bg-slate-100 rounded w-full" />
                      <div className="h-3 bg-slate-100 rounded w-4/5" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!isBenefitsLoading && benefitsError && filteredBenefits.length === 0 && (
              <div className="max-w-md mx-auto text-center p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <p className="text-sm text-slate-600 mb-3">{benefitsError}</p>
                <button
                  type="button"
                  onClick={fetchBenefitsData}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isBenefitsLoading && !benefitsError && filteredBenefits.length === 0 && (
              <div className="max-w-md mx-auto text-center p-8 bg-slate-50/70 rounded-2xl border border-slate-200/80">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-[#031c3f]" />
                </div>
                <h3 className="text-base font-bold text-[#031c3f] mb-1">
                  Work Culture & Benefits
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Benefit details will be updated shortly.
                </p>
              </div>
            )}

            {/* Dynamic Benefits Grid */}
            {!isBenefitsLoading && filteredBenefits.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredBenefits.map((item, index) => (
                  <div
                    key={item.id || index}
                    data-aos="fade-up"
                    data-aos-delay={(index % 4) * 100}
                    style={{ boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px' }}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 hover:-translate-y-1 transition-all duration-300 flex items-start gap-4 group"
                  >
                    <div
                      style={{ backgroundColor: 'rgb(6 60 163)' }}
                      className="w-12 h-12 rounded-full text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-xs"
                    >
                      {renderBenefitIcon(item.icon, index)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[15px] font-bold text-[#031c3f] leading-snug group-hover:text-[#013aa3] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-[14px] text-[#111] leading-relaxed mt-1.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 5. Section 3: "Who are passionate about their field" & "How to Apply" */}
        {isHowToApplyLoading && (
          <section className="py-10 bg-white overflow-hidden animate-pulse">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-6 space-y-4">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-10 bg-slate-200 rounded w-4/5" />
                  <div className="space-y-2 pt-2">
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-3/4" />
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <div className="rounded-3xl border border-slate-200/80 p-6 sm:p-8 bg-slate-50 space-y-4">
                    <div className="h-4 bg-slate-200 rounded w-1/4" />
                    <div className="h-8 bg-slate-200 rounded w-1/2" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-4/5" />
                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-1/3" />
                      <div className="h-4 bg-slate-100 rounded w-full" />
                      <div className="h-4 bg-slate-100 rounded w-5/6" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {!isHowToApplyLoading && howToApplyError && !howToApply && (
          <section className="py-10 bg-white">
            <div className="max-w-md mx-auto text-center p-6 bg-slate-50 rounded-2xl border border-slate-200">
              <p className="text-sm text-slate-600 mb-3">{howToApplyError}</p>
              <button
                type="button"
                onClick={fetchHowToApplyData}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
              >
                Try Again
              </button>
            </div>
          </section>
        )}

        {!isHowToApplyLoading && !howToApplyError && (!howToApply || (!howToApply.is_active && (howToApply.is_active as any) !== 1)) && (
          <section className="py-10 bg-white">
            <div className="max-w-md mx-auto text-center p-8 bg-slate-50/70 rounded-2xl border border-slate-200/80">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                <Send className="w-6 h-6 text-[#031c3f]" />
              </div>
              <h3 className="text-base font-bold text-[#031c3f] mb-1">
                Career Opportunities
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Application process details will be updated shortly.
              </p>
            </div>
          </section>
        )}

        {!isHowToApplyLoading && howToApply && (howToApply.is_active === true || (howToApply.is_active as any) === 1) && (
          <section className="py-10 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                {/* Left Column */}
                <div className="lg:col-span-6 space-y-4" data-aos="fade-right">
                  <div>
                    {/* Eyebrow */}
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                      <span
                        style={{ fontSize: '13px', lineHeight: '23px' }}
                        className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                      >
                        CAREER OPPORTUNITIES
                      </span>
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                    </div>
                    <h2
                      style={{ lineHeight: '44px' }}
                      className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#031c3f] tracking-tight leading-[44px] sm:leading-[44px] lg:leading-[44px]"
                    >
                      {renderHowToApplyTitle(howToApply.title)}
                    </h2>
                  </div>

                  {/* Description */}
                  <p className="text-[#111] text-sm sm:text-[15px] leading-relaxed pt-1 whitespace-pre-line">
                    {howToApply.description}
                  </p>
                </div>

                {/* Right Column: How to Apply Card */}
                <div className="lg:col-span-6" data-aos="fade-left">
                  <div className="relative bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 overflow-hidden shadow-xs">
                    {/* Decorative Paper Airplane Watermark */}
                    <Send className="w-16 h-16 text-slate-200/50 absolute top-5 right-5 pointer-events-none transform rotate-12" />

                    {/* Heading */}
                    <span className="text-xs sm:text-[13px] font-extrabold uppercase tracking-widest text-[#e31e24] block mb-1">
                      APPLICATION PROCESS
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#031c3f] tracking-tight mb-2.5">
                      {howToApply.card_title || 'How to Apply'}
                    </h3>

                    {/* Instructions */}
                    <p className="text-[14px] text-[#111] leading-relaxed">
                      {howToApply.card_description || 'If you are looking for an opportunity to work at JRS International School, please send your resume to:'}{' '}
                      <span className="inline-flex flex-wrap items-center gap-1.5 align-middle">
                        {/* Email */}
                        {howToApply.email && (
                          <a
                            href={`mailto:${howToApply.email}`}
                            className="inline-flex items-center gap-1.5 font-bold text-[#013aa3] hover:text-[#e31e24] hover:underline transition-colors whitespace-nowrap"
                          >
                            <Mail className="w-4 h-4 shrink-0" />
                            <span>{howToApply.email}</span>
                          </a>
                        )}

                        <span className="mx-1">or contact us on:</span>

                        {/* WhatsApp */}
                        <a
                          href="https://wa.me/919281409672"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-bold text-[#25D366] hover:text-[#128C7E] hover:underline transition-colors whitespace-nowrap"
                        >
                          <FaWhatsapp className="w-4 h-4 shrink-0" />
                          <span>+91 92814 09672</span>
                        </a>
                      </span>
                    </p>

                    {/* What to mention */}
                    {parsedChecklistItems.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-slate-100">
                        <h4 className="text-[14px] font-bold text-slate-900 mb-3">
                          Please ensure you mention:
                        </h4>

                        <ul className="space-y-2.5">
                          {parsedChecklistItems.map((req, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-[14px] text-[#111] leading-relaxed"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#013aa3] shrink-0 mt-0.5" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 6. Footer */}
      <Footer />
    </div>
  )
}
