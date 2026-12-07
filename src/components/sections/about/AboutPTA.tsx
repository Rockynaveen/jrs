'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Users, Phone, MapPin, Crown } from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'
import { getPtaMembers } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { PtaMember } from '@/types/home.types'

// Helper to resolve relative or absolute image URLs from backend
function resolveImageUrl(imagePath?: string | null): string {
  if (!imagePath || typeof imagePath !== 'string') return '/images/avatar-placeholder.jpg'
  const trimmed = imagePath.trim()
  if (!trimmed) return '/images/avatar-placeholder.jpg'
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

export default function AboutPTA() {
  const [members, setMembers] = useState<PtaMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPtaData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getPtaMembers()
      const data = response?.data
      if (Array.isArray(data)) {
        setMembers(data)
      } else if (Array.isArray(response)) {
        setMembers(response)
      } else {
        setMembers([])
      }
    } catch (err) {
      console.warn('Failed to load PTA members:', err)
      setError('Unable to load PTA members at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPtaData()
  }, [fetchPtaData])

  // Filter active members and sort by sort_order ascending
  const activeMembers = useMemo(() => {
    return members
      .filter((member) => member.is_active === true)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }, [members])

  return (
    <section id="pta" className="py-[50px] bg-white scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          {/* Eyebrow: — COMMUNITY & COLLABORATION — */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              COMMUNITY & COLLABORATION
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '50px' }}
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
          >
            Parent Teacher <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Association</span>
          </h2>
          <p className="mt-2 text-[#111] text-xs sm:text-sm max-w-2xl mx-auto">
            Promoting continuous collaboration between parents and educators to support the holistic development of our students.
          </p>
        </div>

        {/* Loading State: Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 xl:gap-6 items-stretch">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-[22px] border border-slate-200/90 overflow-hidden flex flex-col animate-pulse"
              >
                <div className="w-full aspect-[4/3.3] bg-slate-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-200" />
                    <div className="h-3 bg-slate-200 rounded w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State with Retry */}
        {!isLoading && error && (
          <div className="text-center py-8 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto">
            <p className="text-sm text-slate-600 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchPtaData}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && activeMembers.length === 0 && (
          <div className="text-center py-10 px-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-[#031c3f]" />
            </div>
            <h3 className="text-base font-bold text-[#031c3f] mb-1">
              PTA Committee Members
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              PTA member details will be updated shortly.
            </p>
          </div>
        )}

        {/* Dynamic Member Cards Grid */}
        {!isLoading && !error && activeMembers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 xl:gap-6 items-stretch">
            {activeMembers.map((member) => {
              const isChairman = (member.designation || '').toLowerCase().includes('chair')
              const imgUrl = resolveImageUrl(member.image_path || member.image_url)
              const phone = member.phone || member.contact || ''

              return (
                <div
                  key={member.id}
                  className="relative bg-white rounded-[22px] border border-slate-200/90 shadow-none hover:border-slate-300 transition-all duration-300 hover:-translate-y-1.5 flex flex-col overflow-hidden h-full group"
                >
                  {/* Image Area with Headshot & Bottom-Right Frosted Designation Badge */}
                  <div className="relative w-full aspect-[4/3.3] bg-slate-100 overflow-hidden flex-shrink-0">
                    <SchoolImage
                      src={imgUrl}
                      alt={member.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      fallbackText={member.name}
                      fallbackBg="from-slate-200 to-slate-300"
                    />

                    {/* Floating True Glassmorphism Designation Pill Badge */}
                    <div className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-10">
                      <div
                        style={
                          isChairman
                            ? {
                              background:
                                'linear-gradient(135deg, rgba(255, 255, 255, 0.38) 0%, rgba(254, 243, 199, 0.22) 100%)',
                              backdropFilter: 'blur(12px) saturate(190%)',
                              WebkitBackdropFilter: 'blur(12px) saturate(190%)',
                              border: '1.5px solid rgba(245, 158, 11, 0.65)',
                              boxShadow:
                                '0 8px 24px -4px rgba(0, 0, 0, 0.12), inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 1px 0 rgba(0, 0, 0, 0.06)',
                            }
                            : {
                              background:
                                'linear-gradient(135deg, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.12) 100%)',
                              backdropFilter: 'blur(12px) saturate(190%)',
                              WebkitBackdropFilter: 'blur(12px) saturate(190%)',
                              border: '1.5px solid rgba(255, 255, 255, 0.85)',
                              boxShadow:
                                '0 8px 24px -4px rgba(0, 0, 0, 0.12), inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 1px 0 rgba(0, 0, 0, 0.06)',
                            }
                        }
                        className="px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md transition-all duration-300 hover:scale-105"
                      >
                        {isChairman ? (
                          <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500/20 shrink-0 drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]" />
                        ) : (
                          <Users className="w-3.5 h-3.5 text-black shrink-0 drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]" />
                        )}
                        <span className="text-[11px] sm:text-[11.5px] font-extrabold uppercase tracking-wider text-black drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
                          {member.designation}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Content Area: Left Aligned with Red Map Pin & Bottom Phone Action Row */}
                  <div className="p-4 sm:p-4.5 flex flex-col flex-1 justify-between bg-white text-left">
                    <div>
                      {/* Member Name */}
                      <h3
                        style={{ lineHeight: '26px' }}
                        className="text-[15.5px] sm:text-[16px] font-bold text-[#031c3f] group-hover:text-[#013aa3] transition-colors leading-[26px] line-clamp-1"
                      >
                        {member.name}
                      </h3>

                      {/* Address with Red Location Pin */}
                      {member.address && (
                        <div className="flex items-start gap-1.5 mt-2">
                          <MapPin className="w-3.5 h-3.5 text-[#e31e24] shrink-0 mt-0.5" />
                          <span
                            style={{ lineHeight: '23px', fontWeight: 400 }}
                            className="text-xs sm:text-[12.5px] font-normal text-[#111] leading-[23px] line-clamp-2"
                          >
                            {member.address}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Phone Action Row */}
                    {phone && (
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-3">
                        <a
                          href={`tel:${phone}`}
                          className="flex items-center gap-2 group/phone"
                        >
                          <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover/phone:scale-110 bg-[#013aa3]/10 text-[#013aa3]">
                            <Phone className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-bold text-[13px] text-slate-900 group-hover/phone:text-[#013aa3] transition-colors tracking-tight">
                            {phone}
                          </span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
