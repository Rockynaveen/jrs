'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import { Plus, Minus, HelpCircle } from 'lucide-react'
import { getAdmissionFaqs } from '@/services/home.service'
import type { AdmissionFaqItem } from '@/types/home.types'

export default function AdmissionsFAQ() {
  const [faqs, setFaqs] = useState<AdmissionFaqItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openIndices, setOpenIndices] = useState<number[]>([0])

  const fetchFaqs = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getAdmissionFaqs()
      setFaqs(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load admission FAQs:', err)
      setError('Unable to load frequently asked questions at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFaqs()
  }, [fetchFaqs])

  const visibleFaqs = useMemo(() => {
    return faqs
      .filter((item) => item.is_active !== false)
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
  }, [faqs])

  useEffect(() => {
    if (visibleFaqs.length > 0) {
      AOS.refresh()
    }
  }, [visibleFaqs])

  const toggleFAQ = (index: number) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    )
  }

  return (
    <section className="py-[50px] bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
              ADMISSIONS FAQS
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '52px' }}
            className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#031c3f] tracking-tight leading-[52px] sm:leading-[52px] lg:leading-[52px]"
          >
            Frequently Asked <span className="text-[#e31e24]" style={{ lineHeight: '52px' }}>Questions</span>
          </h2>
          <p
            style={{ lineHeight: '36px' }}
            className="text-[#111] text-sm sm:text-base mt-2 leading-[36px]"
          >
            Find answers to commonly asked questions about admissions, academics, and life at JRS.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start animate-pulse"
            aria-busy="true"
            aria-label="Loading frequently asked questions"
          >
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white shadow-sm flex items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  {i === 0 && <div className="h-3 bg-slate-100 rounded w-full mt-3" />}
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-200 shrink-0" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div
            className="text-center py-10 px-4 rounded-2xl bg-red-50/70 border border-red-100 max-w-xl mx-auto"
            role="alert"
          >
            <p className="text-sm font-medium text-red-700 mb-3">{error}</p>
            <button
              type="button"
              onClick={fetchFaqs}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#e31e24] hover:bg-[#c9181e] rounded-full transition-all duration-200 shadow-sm cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && visibleFaqs.length === 0 && (
          <div className="text-center py-10 px-4 rounded-2xl bg-slate-50 border border-slate-200/80 max-w-xl mx-auto">
            <div className="w-11 h-11 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
              <HelpCircle className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-600 font-medium">
              No frequently asked questions available at this time.
            </p>
          </div>
        )}

        {/* FAQ Cards: 2 per row */}
        {!isLoading && !error && visibleFaqs.length > 0 && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start"
            data-aos="fade-up"
          >
            {visibleFaqs.map((faq, index) => {
              const isOpen = openIndices.includes(index)
              const isLastOdd = index === visibleFaqs.length - 1 && visibleFaqs.length % 2 !== 0

              return (
                <div
                  key={faq.id ?? index}
                  className={`border border-slate-200 rounded-2xl overflow-hidden transition-all duration-200 bg-white shadow-sm hover:shadow-md hover:border-slate-300 self-start ${
                    isLastOdd ? 'md:col-span-2 md:w-[calc(50%-10px)] md:mx-auto w-full' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left bg-white hover:bg-slate-50/80 transition-colors duration-150 gap-4 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="font-semibold text-slate-900 text-sm sm:text-[15px] leading-snug">
                      {faq.question}
                    </span>

                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isOpen
                          ? 'bg-red-50 text-[#dc2626]'
                          : 'bg-slate-100 text-[#111]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4 text-[#dc2626] stroke-[2.5]" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#111] stroke-[2.5]" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      style={{ lineHeight: '26px' }}
                      className="px-4 sm:px-5 pb-5 pt-1 text-[#111] text-xs sm:text-[14px] leading-[26px] border-t border-slate-100 bg-white whitespace-pre-line"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
