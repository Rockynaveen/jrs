'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import AOS from 'aos'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import SchoolImage from '@/components/common/SchoolImage'
import {
  Quote,
  Award,
  ArrowRight,
  Target,
} from 'lucide-react'
import { getChairman } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { ChairmanData } from '@/types/home.types'

// Helper to resolve relative or absolute image URLs from backend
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

export default function ChairmanPage() {
  const [chairman, setChairman] = useState<ChairmanData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchChairmanData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getChairman()
      if (response?.success && response.data) {
        setChairman(response.data)
      } else {
        setChairman(null)
      }
    } catch (err) {
      console.warn('Failed to load chairman data:', err)
      setError('Unable to load Chairman message at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchChairmanData()
  }, [fetchChairmanData])

  useEffect(() => {
    if (chairman) {
      AOS.refresh()
    }
  }, [chairman])

  const imgUrl = resolveImageUrl(chairman?.image_path || chairman?.image_url)

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Navbar */}
      <Navbar activePage="chairman" />

      <main className="flex-1">
        {/* 2. Hero Banner */}
        <PageHero
          breadcrumb="Chairman of JRS"
          title="Chairman of"
          titleHighlight="JRS"
          subtitle="Inspiring a Culture of Inquiry, Character & Leadership."
          description="Dedicated to fostering an educational ecosystem where academic brilliance, moral integrity, and modern global competencies thrive together."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Campus"
        />

        {/* Loading State Skeleton */}
        {isLoading && (
          <section id="message" className="py-16 sm:py-20 bg-gradient-to-b from-[#f8fafc] via-white to-[#f8fafc]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 lg:p-12 animate-pulse">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  <div className="lg:col-span-5 flex flex-col items-center">
                    <div className="w-full max-w-sm aspect-[4/5] bg-slate-200 rounded-3xl" />
                  </div>
                  <div className="lg:col-span-7 space-y-4">
                    <div className="h-6 bg-slate-200 rounded w-1/3" />
                    <div className="h-8 bg-slate-200 rounded w-3/4" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="h-4 bg-slate-100 rounded w-4/5" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Error State with Retry */}
        {!isLoading && error && !chairman && (
          <div className="max-w-md mx-auto my-12 text-center p-8 bg-slate-50 rounded-2xl border border-slate-200">
            <p className="text-sm text-slate-600 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchChairmanData}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* 3. Chairman Profile & Core Message (rendered only when is_active is true) */}
        {!isLoading && chairman && chairman.is_active === true && (
          <>
            <section
              id="message"
              className="py-16 sm:py-20 bg-gradient-to-b from-[#f8fafc] via-white to-[#f8fafc] scroll-mt-20"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden p-6 sm:p-10 lg:p-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Left Column: Portrait Card */}
                    <div className="lg:col-span-5">
                      <div className="sticky top-28 space-y-6">
                        <div className="relative mx-auto max-w-sm lg:max-w-none">
                          {/* Glow Backdrop */}
                          <div className="absolute -inset-3 bg-gradient-to-tr from-red-500/15 via-amber-500/15 to-blue-900/15 rounded-3xl filter blur-xl opacity-80" />

                          {/* Portrait Frame */}
                          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0a2559] to-[#031c3f] p-2 shadow-2xl">
                            <div className="relative aspect-[4/5] rounded-[22px] overflow-hidden bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
                              {/* Inner Avatar Graphic / Photo */}
                              {imgUrl ? (
                                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl mb-4 shrink-0 bg-slate-200">
                                  <SchoolImage
                                    src={imgUrl}
                                    alt={chairman.name || 'Chairman of JRS'}
                                    className="w-full h-full object-cover object-top"
                                    fallbackText={chairman.name || 'Chairman'}
                                  />
                                </div>
                              ) : (
                                <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-[#031c3f] to-[#0a2559] text-white flex items-center justify-center shadow-xl border-4 border-white mb-4">
                                  <Award className="w-16 h-16 text-amber-400" />
                                </div>
                              )}

                              {chairman.profile_badge && (
                                <span className="text-xs font-extrabold uppercase tracking-widest text-[#dc2626]">
                                  {chairman.profile_badge}
                                </span>
                              )}

                              <h3 className="text-2xl font-extrabold text-[#031c3f] mt-1">
                                {chairman.name}
                              </h3>

                              {chairman.sub_title && (
                                <p className="text-xs font-semibold text-[#111] mt-1">
                                  {chairman.sub_title}
                                </p>
                              )}

                              {/* Floating Motto Badge */}
                              {chairman.quote && (
                                <div className="mt-6 w-full bg-white rounded-2xl p-3.5 shadow-sm border border-slate-200/80 text-center">
                                  <p className="text-xs font-bold text-[#0a2559]">
                                    &ldquo;{chairman.quote}&rdquo;
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Detailed Message */}
                    <div className="lg:col-span-7 space-y-6">
                      {/* Quote Header */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shadow-xs">
                          <Quote className="w-6 h-6" />
                        </div>
                        <div>
                          {chairman.section_badge && (
                            <span className="text-xs font-extrabold text-[#dc2626] uppercase tracking-wider block">
                              {chairman.section_badge}
                            </span>
                          )}
                          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#031c3f] tracking-tight">
                            {chairman.title}
                          </h2>
                        </div>
                      </div>

                      {/* Body Paragraphs */}
                      <div className="space-y-4 text-[#111] text-sm sm:text-base leading-relaxed">
                        {chairman.paragraph ? (
                          chairman.paragraph.includes('\n') ? (
                            chairman.paragraph
                              .split('\n')
                              .filter((p) => p.trim().length > 0)
                              .map((para, i) => <p key={i}>{para}</p>)
                          ) : (
                            <p>{chairman.paragraph}</p>
                          )
                        ) : null}
                      </div>

                      {/* Signoff */}
                      <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          {chairman.signoff_note && (
                            <p className="text-xs uppercase font-extrabold tracking-wider text-[#111]">
                              {chairman.signoff_note}
                            </p>
                          )}
                          <h4 className="text-lg font-extrabold text-[#031c3f] mt-0.5">
                            {chairman.signoff_name || chairman.name}
                          </h4>
                          {chairman.signoff_sub && (
                            <p className="text-xs text-[#111]">
                              {chairman.signoff_sub}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <Link
                            href="/admissions"
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#dc2626] hover:bg-[#b91c1c] transition-all shadow-md shadow-red-500/20 active:scale-95 cursor-pointer"
                          >
                            <span>Apply for Admission</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Commitment / Strategic Vision Section */}
            {(chairman.commitment_title || chairman.commitment_description) && (
              <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-gradient-to-r from-[#031c3f] via-[#0a2559] to-[#031737] rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="max-w-3xl space-y-4">
                      {chairman.commitment_badge && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider">
                          <Target className="w-3.5 h-3.5" />
                          <span>{chairman.commitment_badge}</span>
                        </div>
                      )}

                      {chairman.commitment_title && (
                        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                          {chairman.commitment_title}
                        </h3>
                      )}

                      {chairman.commitment_description && (
                        <p className="text-slate-200 text-sm sm:text-base leading-relaxed opacity-95">
                          {chairman.commitment_description}
                        </p>
                      )}

                      <div className="pt-4 flex flex-wrap items-center gap-4">
                        <Link
                          href="/about"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#0a2559] bg-white hover:bg-slate-100 transition-all shadow-md active:scale-95"
                        >
                          <span>Read Our School Story</span>
                        </Link>
                        <Link
                          href="/#contact"
                          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-white/30 hover:bg-white/10 transition-colors"
                        >
                          <span>Contact Leadership Office</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* 5. Footer */}
      <Footer />
    </div>
  )
}
