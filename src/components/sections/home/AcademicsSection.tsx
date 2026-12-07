'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import {
  X,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getAcademicPrograms } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { AcademicProgram } from '@/types/home.types'

// Safely parse highlights which might be string[] or JSON string
function parseHighlights(highlights?: string[] | string | null): string[] {
  if (!highlights) return []
  if (Array.isArray(highlights)) return highlights
  if (typeof highlights === 'string') {
    try {
      const parsed = JSON.parse(highlights)
      if (Array.isArray(parsed)) return parsed
    } catch {
      return highlights
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean)
    }
  }
  return []
}

// Helper to resolve absolute or relative image URLs from backend
function resolveImageUrl(imageUrl?: string | null, imagePath?: string | null): string {
  const target = imageUrl || imagePath || ''
  if (!target || typeof target !== 'string') return ''
  const trimmed = target.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

export default function AcademicsSection() {
  const [programs, setPrograms] = useState<AcademicProgram[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeProgramId, setActiveProgramId] = useState<number | null>(null)

  // Fetch academic programs from API
  useEffect(() => {
    let isMounted = true

    const fetchPrograms = async () => {
      try {
        const response = await getAcademicPrograms()
        if (isMounted && response?.success && Array.isArray(response.data)) {
          setPrograms(response.data)
        }
      } catch (error) {
        console.error('Failed to load academic programs:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchPrograms()

    return () => {
      isMounted = false
    }
  }, [])

  // Filter only active programs and sort by sort_order ascending
  const activePrograms = useMemo(() => {
    return programs
      .filter((item) => item.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [programs])

  // Lock body scroll when modal is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProgramId(null)
    }

    if (activeProgramId !== null) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeProgramId])

  const currentModal = useMemo(() => {
    if (activeProgramId === null) return null
    return activePrograms.find((p) => p.id === activeProgramId) || null
  }, [activeProgramId, activePrograms])

  // If loading or no active programs, gracefully hide section without displaying hardcoded dummy data
  if (isLoading || activePrograms.length === 0) {
    return null
  }

  return (
    <section id="academics" className="py-10 bg-transparent relative scroll-mt-16 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto mb-12 sm:mb-16">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-6 sm:w-8 h-[2px] bg-[#031c3f]" />
            <span
              style={{ fontSize: '13px', lineHeight: '23px' }}
              className="text-xs sm:text-[13px] font-bold uppercase tracking-widest text-[#031c3f]"
            >
              ACADEMIC PROGRAMMES
            </span>
            <span className="w-6 sm:w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '58px' }}
            className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#031c3f] tracking-tight leading-[58px] sm:leading-[58px] lg:leading-[58px]"
          >
            Shaping <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Inquiring Minds</span> at Every Stage
          </h2>
          <p
            style={{ margin: '10px auto', lineHeight: '26px', textAlign: 'center' }}
            className="text-[#111] text-xs sm:text-base my-[10px] mx-auto text-center max-w-2xl leading-[26px] sm:leading-[26px]"
          >
            Our progressive CBSE curriculum combines academic rigor, experiential STEM learning, and competitive exam readiness from early years to senior secondary excellence (Nursery to Grade XII).
          </p>
        </div>

        {/* Academic Stage Cards with On-Scroll Sticky Stacking & Reveal */}
        <div className="space-y-8 sm:space-y-12 lg:space-y-16">
          {activePrograms.map((program, index) => {
            const imgUrl = resolveImageUrl(program.image_full_url, program.image_path)
            const highlights = parseHighlights(program.highlights)

            return (
              <div
                key={program.id}
                className="sticky [top:var(--stack-top-mobile)] sm:[top:var(--stack-top-tablet)] lg:[top:var(--stack-top-desktop)] flex flex-col lg:flex-row items-stretch rounded-2xl sm:rounded-3xl lg:rounded-[32px] overflow-hidden border border-slate-200/90 bg-white text-slate-900 group transition-all duration-300 shadow-none"
                style={{
                  ['--stack-top-mobile' as any]: `${76 + index * 20}px`,
                  ['--stack-top-tablet' as any]: `${96 + index * 26}px`,
                  ['--stack-top-desktop' as any]: `${124 + index * 32}px`,
                  zIndex: index + 10,
                }}
              >
                {/* Left Column: Image */}
                <div className="w-full lg:w-1/2 min-h-[220px] sm:min-h-[300px] lg:min-h-[460px] relative overflow-hidden bg-slate-950 shrink-0">
                  <SchoolImage
                    src={imgUrl}
                    alt={program.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    fallbackText={program.title}
                    fallbackBg="from-slate-800 via-slate-900 to-slate-800"
                  />
                </div>

                {/* Right Column: Dynamic Content Area */}
                <div className="w-full lg:w-1/2 bg-white p-5 sm:p-8 lg:p-11 text-slate-900 relative overflow-hidden flex flex-col justify-between">
                  <div className="relative z-10 space-y-3 sm:space-y-4">
                    {/* Stage Badge: Blue background with white text */}
                    {program.stage_badge && (
                      <div
                        style={{ backgroundColor: '#031c3f', color: '#ffffff' }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-white !text-white bg-[#031c3f] border border-[#031c3f]"
                      >
                        <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-white" style={{ color: '#ffffff' }} />
                        <span className="text-white !text-white" style={{ color: '#ffffff' }}>
                          {program.stage_badge}
                        </span>
                      </div>
                    )}

                    {/* Stage Title */}
                    <h3 className="text-xl sm:text-2xl lg:text-[32px] font-extrabold text-[#031c3f] tracking-tight leading-[1.25]">
                      {program.title}
                    </h3>

                    {/* Subtitle */}
                    {program.subtitle && (
                      <p className="text-[11px] sm:text-sm font-bold uppercase tracking-wider text-[#e31e24]">
                        {program.subtitle}
                      </p>
                    )}

                    {/* Description */}
                    {program.description && (
                      <p
                        style={{ lineHeight: '26px' }}
                        className="text-[#111] text-xs sm:text-base leading-[26px] max-w-xl"
                      >
                        {program.description}
                      </p>
                    )}

                    {/* Curriculum Preview Highlights */}
                    {highlights.length > 0 && (
                      <div className="pt-1 sm:pt-2 space-y-2 max-w-lg">
                        {highlights.slice(0, 3).map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm text-[#111] font-medium">
                            <CheckCircle2 className="w-4 h-4 text-[#031c3f] shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Explore Pill Button */}
                  <div className="pt-6 sm:pt-8 relative z-10 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveProgramId(program.id)}
                      className="w-full sm:w-auto justify-center bg-[#e31e24] hover:bg-[#c9181e] text-white font-extrabold text-sm sm:text-base px-7 py-3 rounded-full transition-all duration-300 shadow-lg shadow-red-600/25 hover:shadow-red-600/40 inline-flex items-center gap-2.5 group/btn cursor-pointer"
                    >
                      <span>Explore More</span>
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>

      {/* Curriculum Details Modal */}
      {currentModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveProgramId(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[#09172e] rounded-2xl sm:rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20 relative animate-scale-up text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-white/15 relative bg-white/5 sticky top-0 bg-[#09172e]/95 backdrop-blur-md z-10">
              <button
                type="button"
                onClick={() => setActiveProgramId(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {currentModal.stage_badge && (
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-400/10 text-amber-300 border border-amber-400/25 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{currentModal.stage_badge}</span>
                </div>
              )}
              <h3 className="text-xl sm:text-3xl font-extrabold text-white">{currentModal.title}</h3>
              {currentModal.subtitle && (
                <p className="text-xs text-slate-300 mt-1 font-medium">{currentModal.subtitle}</p>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4 text-white font-bold text-sm">
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Curriculum & Learning Highlights</span>
              </div>

              {parseHighlights(currentModal.highlights).length > 0 ? (
                <ul className="space-y-3 mb-6">
                  {parseHighlights(currentModal.highlights).map((highlight, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-300 mb-6 italic">No additional highlights listed.</p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  href="/admissions"
                  onClick={() => setActiveProgramId(null)}
                  className="flex-1 py-3 px-4 rounded-xl text-center text-xs sm:text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors shadow-md"
                >
                  Apply for Admission
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveProgramId(null)}
                  className="py-3 px-5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
