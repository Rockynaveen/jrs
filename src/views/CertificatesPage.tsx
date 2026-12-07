'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import AOS from 'aos'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import {
  FileText,
  Download,
  ExternalLink,
  X,
  Play,
  ArrowUpDown,
  Search,
} from 'lucide-react'
import { getMandatoryDisclosure } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type { MandatoryDisclosureData } from '@/types/home.types'

// Helper to resolve document/PDF/link URLs from backend
function resolveFileUrl(filePath?: string | null): string {
  if (!filePath || typeof filePath !== 'string') return ''
  const trimmed = filePath.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  if (trimmed.startsWith('/certificates/')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

export default function CertificatesPage() {
  const [disclosure, setDisclosure] = useState<MandatoryDisclosureData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [selectedPdf, setSelectedPdf] = useState<{
    title: string
    pdfUrl: string
    authority?: string
  } | null>(null)

  const [smcSearch, setSmcSearch] = useState('')
  const [entriesPerPage, setEntriesPerPage] = useState('10')

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  const fetchMandatoryDisclosureData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await getMandatoryDisclosure()
      if (response) {
        setDisclosure(response)
      } else {
        setDisclosure(null)
      }
    } catch (err) {
      console.warn('Failed to load mandatory disclosure data:', err)
      setError('Unable to load Mandatory Disclosure at this time.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMandatoryDisclosureData()
  }, [fetchMandatoryDisclosureData])

  useEffect(() => {
    if (disclosure) {
      AOS.refresh()
    }
  }, [disclosure])

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPdf(null)
      }
    }
    if (selectedPdf) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [selectedPdf])

  // Handle document click
  const handleDocumentClick = (title: string, rawUrl: string, authority?: string) => {
    const url = resolveFileUrl(rawUrl)
    if (!url) return

    if (
      url.toLowerCase().endsWith('.pdf') ||
      url.includes('/certificates/') ||
      url.includes('uploads/')
    ) {
      setSelectedPdf({
        title,
        pdfUrl: url,
        authority,
      })
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  // Split title for styling
  const titleParts = useMemo(() => {
    const rawTitle = disclosure?.header?.title || 'Mandatory Public Disclosure'
    const words = rawTitle.trim().split(/\s+/)
    if (words.length <= 1) return { title: words[0], highlight: '' }
    const highlight = words.pop() || ''
    return { title: words.join(' '), highlight }
  }, [disclosure])

  // Filter SMC items
  const smcItems = disclosure?.school_management_committee?.items || []
  const filteredSmc = useMemo(() => {
    if (!smcSearch.trim()) return smcItems
    const q = smcSearch.toLowerCase()
    return smcItems.filter((item: any) => {
      const title = item.title ?? item.name ?? item.info ?? ''
      const authority = item.authority ?? item.issued_by ?? ''
      return title.toLowerCase().includes(q) || authority.toLowerCase().includes(q)
    })
  }, [smcItems, smcSearch])

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Navbar */}
      <Navbar activePage="certificates" />

      <main className="flex-1">
        {/* 2. Hero Banner */}
        <PageHero
          breadcrumb={disclosure?.header?.breadcrumb || 'Home > Mandatory Disclosure'}
          title={titleParts.title}
          titleHighlight={titleParts.highlight}
          subtitle={disclosure?.header?.subtitle || 'CBSE Public Disclosure & Statutory Compliance'}
          description={
            disclosure?.header?.description ||
            'In compliance with CBSE regulations, here are the mandatory public disclosures, statutory certificates, infrastructure details, and academic records for JRS International School.'
          }
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Campus"
        />

        {/* 3. Main Tables Section */}
        <section className="py-[50px] bg-white scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">

            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
              {/* Eyebrow */}
              <div className="flex items-center justify-center gap-2.5 mb-2.5">
                <span className="w-8 h-[2px] bg-[#031c3f]" />
                <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]">
                  {disclosure?.header?.eyebrow || 'STATUTORY COMPLIANCE & PUBLIC DISCLOSURE'}
                </span>
                <span className="w-8 h-[2px] bg-[#031c3f]" />
              </div>

              <h2
                style={{ lineHeight: '50px' }}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px] sm:leading-[50px] lg:leading-[50px]"
              >
                {titleParts.title}{' '}
                <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>
                  {titleParts.highlight}
                </span>
              </h2>
              <p
                style={{ margin: '10px auto', lineHeight: '26px' }}
                className="text-[#111] text-xs sm:text-[15px] my-[10px] mx-auto text-center max-w-2xl leading-[26px] sm:leading-[26px]"
              >
                {disclosure?.header?.description ||
                  'In compliance with CBSE regulations, here are the mandatory public disclosures, statutory certificates, infrastructure details, and academic records for JRS International School.'}
              </p>
            </div>

            {/* Loading State Skeletons */}
            {isLoading && (
              <div className="space-y-10 animate-pulse">
                {[1, 2, 3, 4].map((sec) => (
                  <div key={sec} className="space-y-3">
                    <div className="h-6 bg-slate-200 rounded w-1/4" />
                    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                      <div className="h-4 bg-slate-200 rounded w-full" />
                      <div className="h-4 bg-slate-100 rounded w-5/6" />
                      <div className="h-4 bg-slate-100 rounded w-4/6" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State with Retry */}
            {!isLoading && error && (
              <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto">
                <p className="text-sm text-slate-600 mb-3">{error}</p>
                <button
                  type="button"
                  onClick={fetchMandatoryDisclosureData}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Dynamic Content */}
            {!isLoading && !error && (
              <>
                {/* SECTION 1: General Information */}
                <section data-aos="fade-up">
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <span className="w-1.5 h-6 bg-[#e31e24] rounded-full inline-block shrink-0" />
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#031c3f] tracking-tight font-['Manrope',sans-serif]">
                      {disclosure?.general_information?.title || 'General Information'}
                    </h3>
                    {(disclosure?.general_information?.count ?? 0) > 0 && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#031c3f]">
                        {disclosure?.general_information?.count}
                      </span>
                    )}
                  </div>

                  {(!disclosure?.general_information?.items ||
                    disclosure.general_information.items.length === 0) ? (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 sm:p-10 text-center">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-2.5">
                        <FileText className="w-5 h-5 text-[#031c3f]" />
                      </div>
                      <h4 className="text-sm font-bold text-[#031c3f] mb-1 font-['Manrope',sans-serif]">
                        No General Information Records
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        General information details will be updated shortly.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
                      {/* Mobile Card View */}
                      <div className="block md:hidden divide-y divide-slate-100">
                        {disclosure.general_information.items.map((item: any, idx: number) => {
                          const sno = item.sno ?? item.s_no ?? item.id ?? idx + 1
                          const info = item.info ?? item.title ?? item.name ?? item.key ?? ''
                          const details = item.details ?? item.value ?? item.description ?? ''
                          return (
                            <div
                              key={item.id ?? sno}
                              className="p-3.5 sm:p-4 hover:bg-slate-50/60 transition-colors"
                            >
                              <div className="flex items-start gap-2.5 mb-1.5">
                                <span className="w-5 h-5 rounded-md bg-[#031c3f]/10 text-[#031c3f] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                                  {sno}
                                </span>
                                <h4 className="text-xs font-bold text-[#031c3f] uppercase tracking-wider leading-snug">
                                  {info}
                                </h4>
                              </div>
                              <p className="pl-7.5 text-xs sm:text-[13.5px] text-[#111] leading-relaxed font-medium">
                                {details}
                              </p>
                            </div>
                          )
                        })}
                      </div>

                      {/* Desktop & Tablet Table View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#f0f5fc] border-b border-slate-200 text-xs sm:text-[13px] font-bold text-[#031c3f] uppercase tracking-wider font-['Manrope',sans-serif]">
                              <th scope="col" className="py-3 px-4 sm:px-6 w-16 text-left">
                                S.NO.
                              </th>
                              <th scope="col" className="py-3 px-4 sm:px-6 w-5/12">
                                INFORMATION
                              </th>
                              <th scope="col" className="py-3 px-4 sm:px-6 w-7/12">
                                DETAILS
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[13.5px] sm:text-[14px] text-[#111] font-['Inter',sans-serif]">
                            {disclosure.general_information.items.map((item: any, idx: number) => {
                              const sno = item.sno ?? item.s_no ?? item.id ?? idx + 1
                              const info = item.info ?? item.title ?? item.name ?? item.key ?? ''
                              const details = item.details ?? item.value ?? item.description ?? ''
                              return (
                                <tr
                                  key={item.id ?? sno}
                                  className="hover:bg-slate-50/80 transition-colors"
                                >
                                  <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-500">
                                    {sno}
                                  </td>
                                  <td className="py-3.5 px-4 sm:px-6 font-semibold text-[#031c3f] leading-relaxed">
                                    {info}
                                  </td>
                                  <td className="py-3.5 px-4 sm:px-6 text-[#111] leading-relaxed font-normal">
                                    {details}
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>

                {/* SECTION 2: Documents And Information */}
                <section data-aos="fade-up">
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <span className="w-1.5 h-6 bg-[#e31e24] rounded-full inline-block shrink-0" />
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#031c3f] tracking-tight font-['Manrope',sans-serif]">
                      {disclosure?.documents_and_information?.title || 'Documents and Information'}
                    </h3>
                    {(disclosure?.documents_and_information?.count ?? 0) > 0 && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#031c3f]">
                        {disclosure?.documents_and_information?.count}
                      </span>
                    )}
                  </div>

                  {(!disclosure?.documents_and_information?.items ||
                    disclosure.documents_and_information.items.length === 0) ? (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 sm:p-10 text-center">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-2.5">
                        <FileText className="w-5 h-5 text-[#031c3f]" />
                      </div>
                      <h4 className="text-sm font-bold text-[#031c3f] mb-1 font-['Manrope',sans-serif]">
                        No Documents and Information Records
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Official documents and certificates will be uploaded shortly.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
                      {/* Mobile Card View */}
                      <div className="block md:hidden divide-y divide-slate-100">
                        {disclosure.documents_and_information.items.map((doc: any, idx: number) => {
                          const sno = doc.sno ?? doc.s_no ?? doc.id ?? idx + 1
                          const title = doc.title ?? doc.info ?? doc.name ?? ''
                          const authority = doc.authority ?? doc.issued_by ?? ''
                          const btnLabel =
                            doc.btnLabel ?? doc.btn_label ?? doc.button_text ?? doc.label ?? 'View Document'
                          const fileUrl =
                            doc.pdfUrl ??
                            doc.pdf_url ??
                            doc.file_path ??
                            doc.document_url ??
                            doc.document_path ??
                            doc.file ??
                            doc.url ??
                            doc.href ??
                            ''

                          return (
                            <div
                              key={doc.id ?? sno}
                              className="p-3.5 sm:p-4 space-y-2.5 hover:bg-slate-50/60 transition-colors"
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="w-6 h-6 rounded-md bg-[#031c3f]/10 text-[#031c3f] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                  {sno}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-xs sm:text-[13px] font-semibold text-[#031c3f] leading-snug">
                                    {title}
                                  </h4>
                                  {authority && (
                                    <p className="text-[11px] text-slate-500 mt-1 leading-tight">
                                      {authority}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="pl-8.5">
                                {fileUrl ? (
                                  <button
                                    type="button"
                                    onClick={() => handleDocumentClick(btnLabel || title, fileUrl, authority)}
                                    className="w-full bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs py-2 px-3 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer inline-flex items-center justify-center gap-1.5 font-['Inter',sans-serif]"
                                  >
                                    <FileText className="w-3.5 h-3.5 shrink-0" />
                                    <span>{btnLabel}</span>
                                  </button>
                                ) : (
                                  <span className="w-full bg-slate-100 text-slate-500 border border-slate-200 font-medium text-xs py-2 px-3 rounded-lg tracking-wide inline-flex items-center justify-center gap-1.5 font-['Inter',sans-serif]">
                                    <FileText className="w-3.5 h-3.5 shrink-0" />
                                    <span>{btnLabel}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      {/* Desktop & Tablet Table View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#f0f5fc] border-b border-slate-200 text-xs sm:text-[13px] font-bold text-[#031c3f] uppercase tracking-wider font-['Manrope',sans-serif]">
                              <th scope="col" className="py-3 px-4 sm:px-6 w-16 text-left">
                                S.NO.
                              </th>
                              <th scope="col" className="py-3 px-4 sm:px-6">
                                DOCUMENTS / INFORMATION
                              </th>
                              <th
                                scope="col"
                                className="py-3 px-4 sm:px-6 w-[230px] text-center sm:text-left"
                              >
                                UPLOAD DOCUMENTS
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[13.5px] sm:text-[14px] text-[#111] font-['Inter',sans-serif]">
                            {disclosure.documents_and_information.items.map(
                              (doc: any, idx: number) => {
                                const sno = doc.sno ?? doc.s_no ?? doc.id ?? idx + 1
                                const title = doc.title ?? doc.info ?? doc.name ?? ''
                                const authority = doc.authority ?? doc.issued_by ?? ''
                                const btnLabel =
                                  doc.btnLabel ??
                                  doc.btn_label ??
                                  doc.button_text ??
                                  doc.label ??
                                  'View Document'
                                const fileUrl =
                                  doc.pdfUrl ??
                                  doc.pdf_url ??
                                  doc.file_path ??
                                  doc.document_url ??
                                  doc.document_path ??
                                  doc.file ??
                                  doc.url ??
                                  doc.href ??
                                  ''

                                return (
                                  <tr
                                    key={doc.id ?? sno}
                                    className="hover:bg-slate-50/80 transition-colors"
                                  >
                                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-500">
                                      {sno}
                                    </td>
                                    <td className="py-3.5 px-4 sm:px-6 text-[#031c3f] font-medium leading-relaxed">
                                      {title}
                                    </td>
                                    <td className="py-3.5 px-4 sm:px-6">
                                      {fileUrl ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDocumentClick(btnLabel || title, fileUrl, authority)
                                          }
                                          className="bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs sm:text-[12.5px] px-3.5 py-1.5 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 font-['Inter',sans-serif]"
                                        >
                                          <FileText className="w-3.5 h-3.5 shrink-0" />
                                          <span>{btnLabel}</span>
                                        </button>
                                      ) : (
                                        <span className="bg-slate-100 text-slate-500 border border-slate-200 font-medium text-xs sm:text-[12.5px] px-3.5 py-1.5 rounded-lg tracking-wide inline-flex items-center gap-1.5 font-['Inter',sans-serif]">
                                          <FileText className="w-3.5 h-3.5 shrink-0" />
                                          <span>{btnLabel}</span>
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                )
                              }
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>

                {/* SECTION 3: School Infrastructure */}
                <section data-aos="fade-up">
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <span className="w-1.5 h-6 bg-[#e31e24] rounded-full inline-block shrink-0" />
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#031c3f] tracking-tight font-['Manrope',sans-serif]">
                      {disclosure?.school_infrastructure?.title || 'School Infrastructure'}
                    </h3>
                    {(disclosure?.school_infrastructure?.count ?? 0) > 0 && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#031c3f]">
                        {disclosure?.school_infrastructure?.count}
                      </span>
                    )}
                  </div>

                  {(!disclosure?.school_infrastructure?.items ||
                    disclosure.school_infrastructure.items.length === 0) ? (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 sm:p-10 text-center">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-2.5">
                        <FileText className="w-5 h-5 text-[#031c3f]" />
                      </div>
                      <h4 className="text-sm font-bold text-[#031c3f] mb-1 font-['Manrope',sans-serif]">
                        No School Infrastructure Records
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Infrastructure specifications and details will be updated shortly.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
                      {/* Mobile Card View */}
                      <div className="block md:hidden divide-y divide-slate-100">
                        {disclosure.school_infrastructure.items.map((item: any, idx: number) => {
                          const sno = item.sno ?? item.s_no ?? item.id ?? idx + 1
                          const info = item.info ?? item.title ?? item.name ?? ''
                          const details = item.details ?? item.value ?? ''
                          const docUrl =
                            item.docAction?.pdfUrl ??
                            item.pdfUrl ??
                            item.pdf_url ??
                            item.file_path ??
                            item.document_url ??
                            ''
                          const docLabel =
                            item.docAction?.label ?? item.doc_label ?? item.btnLabel ?? 'View Document'
                          const docTitle = item.docAction?.title ?? info
                          const docAuthority = item.docAction?.authority ?? ''
                          const videoUrl =
                            item.action?.href ?? item.video_url ?? item.youtube_url ?? item.href ?? ''
                          const videoLabel = item.action?.label ?? 'Watch Video'

                          return (
                            <div
                              key={item.id ?? sno}
                              className="p-3.5 sm:p-4 space-y-2 hover:bg-slate-50/60 transition-colors"
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-md bg-[#031c3f]/10 text-[#031c3f] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                                  {sno}
                                </span>
                                <h4 className="text-xs sm:text-[13px] font-bold text-[#031c3f] leading-snug">
                                  {info}
                                </h4>
                              </div>
                              <div className="pl-7.5 text-xs text-[#111]">
                                {docUrl ? (
                                  <div className="space-y-2">
                                    {details && (
                                      <span className="block font-medium text-slate-800">
                                        {details}
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDocumentClick(docTitle, docUrl, docAuthority)
                                      }
                                      className="w-full bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs py-2 px-3 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer inline-flex items-center justify-center gap-1.5 font-['Inter',sans-serif]"
                                    >
                                      <FileText className="w-3.5 h-3.5 shrink-0" />
                                      <span>{docLabel}</span>
                                    </button>
                                  </div>
                                ) : videoUrl ? (
                                  <a
                                    href={videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full bg-[#e31e24]/10 hover:bg-[#e31e24] text-[#e31e24] hover:text-white border border-[#e31e24]/20 font-semibold text-xs py-2 px-3 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer inline-flex items-center justify-center gap-1.5 font-['Inter',sans-serif]"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                                    <span>{videoLabel}</span>
                                  </a>
                                ) : (
                                  <span className="font-medium text-slate-800">{details}</span>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      {/* Desktop & Tablet Table View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#f0f5fc] border-b border-slate-200 text-xs sm:text-[13px] font-bold text-[#031c3f] uppercase tracking-wider font-['Manrope',sans-serif]">
                              <th scope="col" className="py-3 px-4 sm:px-6 w-16 text-left">
                                S.NO.
                              </th>
                              <th scope="col" className="py-3 px-4 sm:px-6 w-1/2">
                                INFORMATION
                              </th>
                              <th scope="col" className="py-3 px-4 sm:px-6 w-1/2">
                                DETAILS
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[13.5px] sm:text-[14px] text-[#111] font-['Inter',sans-serif]">
                            {disclosure.school_infrastructure.items.map(
                              (item: any, idx: number) => {
                                const sno = item.sno ?? item.s_no ?? item.id ?? idx + 1
                                const info = item.info ?? item.title ?? item.name ?? ''
                                const details = item.details ?? item.value ?? ''
                                const docUrl =
                                  item.docAction?.pdfUrl ??
                                  item.pdfUrl ??
                                  item.pdf_url ??
                                  item.file_path ??
                                  item.document_url ??
                                  ''
                                const docLabel =
                                  item.docAction?.label ??
                                  item.doc_label ??
                                  item.btnLabel ??
                                  'View Document'
                                const docTitle = item.docAction?.title ?? info
                                const docAuthority = item.docAction?.authority ?? ''
                                const videoUrl =
                                  item.action?.href ??
                                  item.video_url ??
                                  item.youtube_url ??
                                  item.href ??
                                  ''
                                const videoLabel = item.action?.label ?? 'Watch Video'

                                return (
                                  <tr
                                    key={item.id ?? sno}
                                    className="hover:bg-slate-50/80 transition-colors"
                                  >
                                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-500">
                                      {sno}
                                    </td>
                                    <td className="py-3.5 px-4 sm:px-6 text-[#031c3f] font-semibold leading-relaxed">
                                      {info}
                                    </td>
                                    <td className="py-3.5 px-4 sm:px-6 text-[#111] leading-relaxed font-normal">
                                      {docUrl ? (
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                          <span>{details}</span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDocumentClick(docTitle, docUrl, docAuthority)
                                            }
                                            className="bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs sm:text-[12.5px] px-3.5 py-1.5 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 w-fit font-['Inter',sans-serif]"
                                          >
                                            <FileText className="w-3.5 h-3.5 shrink-0" />
                                            <span>{docLabel}</span>
                                          </button>
                                        </div>
                                      ) : videoUrl ? (
                                        <a
                                          href={videoUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="bg-[#e31e24]/10 hover:bg-[#e31e24] text-[#e31e24] hover:text-white border border-[#e31e24]/20 font-semibold text-xs sm:text-[12.5px] px-3.5 py-1.5 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 font-['Inter',sans-serif]"
                                        >
                                          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                                          <span>{videoLabel}</span>
                                        </a>
                                      ) : (
                                        details
                                      )}
                                    </td>
                                  </tr>
                                )
                              }
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>

                {/* SECTION 4: School Management Committee */}
                <section data-aos="fade-up">
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <span className="w-1.5 h-6 bg-[#e31e24] rounded-full inline-block shrink-0" />
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#031c3f] tracking-tight font-['Manrope',sans-serif]">
                      {disclosure?.school_management_committee?.title || 'School Management Committee'}
                    </h3>
                    {(disclosure?.school_management_committee?.count ?? 0) > 0 && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#031c3f]">
                        {disclosure?.school_management_committee?.count}
                      </span>
                    )}
                  </div>

                  {(!disclosure?.school_management_committee?.items ||
                    disclosure.school_management_committee.items.length === 0) ? (
                    <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 sm:p-10 text-center">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-2.5">
                        <FileText className="w-5 h-5 text-[#031c3f]" />
                      </div>
                      <h4 className="text-sm font-bold text-[#031c3f] mb-1 font-['Manrope',sans-serif]">
                        No School Management Committee Records
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        SMC disclosure information will be updated shortly.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* DataTables-style controls */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3 text-xs sm:text-[13px] text-[#111] font-['Inter',sans-serif]">
                        <div className="flex items-center gap-1.5">
                          <span>Show</span>
                          <select
                            value={entriesPerPage}
                            onChange={(e) => setEntriesPerPage(e.target.value)}
                            className="border border-slate-300 rounded-lg px-2.5 py-1 text-xs sm:text-[13px] bg-white text-slate-800 focus:outline-hidden focus:border-[#013aa3] focus:ring-1 focus:ring-[#013aa3]"
                          >
                            <option value="10">10</option>
                            <option value="25">25</option>
                            <option value="50">50</option>
                          </select>
                          <span>entries per page</span>
                        </div>

                        <div className="flex items-center gap-1.5 w-full sm:w-auto">
                          <span>Search:</span>
                          <input
                            type="text"
                            value={smcSearch}
                            onChange={(e) => setSmcSearch(e.target.value)}
                            placeholder="Search records..."
                            className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs sm:text-[13px] bg-white text-slate-800 focus:outline-hidden focus:border-[#013aa3] focus:ring-1 focus:ring-[#013aa3] w-full sm:w-52"
                          />
                        </div>
                      </div>

                      {/* SMC Table & Cards */}
                      <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
                        {/* Mobile Card View */}
                        <div className="block md:hidden divide-y divide-slate-100">
                          {filteredSmc.length > 0 ? (
                            filteredSmc.map((item: any, idx: number) => {
                              const sno = item.sno ?? item.s_no ?? item.id ?? idx + 1
                              const title = item.title ?? item.name ?? item.info ?? ''
                              const authority = item.authority ?? item.issued_by ?? ''
                              const btnLabel =
                                item.btnLabel ?? item.btn_label ?? item.label ?? 'View Details'
                              const href =
                                item.href ??
                                item.link ??
                                item.url ??
                                item.pdfUrl ??
                                item.pdf_url ??
                                item.file_path ??
                                '/school-management-committee'

                              return (
                                <div
                                  key={item.id ?? sno}
                                  className="p-3.5 sm:p-4 space-y-2.5 hover:bg-slate-50/60 transition-colors"
                                >
                                  <div className="flex items-start gap-2.5">
                                    <span className="w-6 h-6 rounded-md bg-[#031c3f]/10 text-[#031c3f] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                      {sno}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="text-xs sm:text-[13px] font-semibold text-[#031c3f] leading-snug">
                                        {title}
                                      </h4>
                                      {authority && (
                                        <p className="text-[11px] text-slate-500 mt-1 leading-tight">
                                          {authority}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="pl-8.5">
                                    {href.startsWith('/') ? (
                                      <Link
                                        href={href}
                                        className="w-full bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs py-2 px-3 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer inline-flex items-center justify-center gap-1.5 font-['Inter',sans-serif]"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                        <span>{btnLabel}</span>
                                      </Link>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => handleDocumentClick(title, href, authority)}
                                        className="w-full bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs py-2 px-3 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer inline-flex items-center justify-center gap-1.5 font-['Inter',sans-serif]"
                                      >
                                        <FileText className="w-3.5 h-3.5 shrink-0" />
                                        <span>{btnLabel}</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )
                            })
                          ) : (
                            <div className="p-6 text-center text-slate-500 text-xs italic">
                              No matching records found
                            </div>
                          )}
                        </div>

                        {/* Desktop & Tablet Table View */}
                        <div className="hidden md:block overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#f0f5fc] border-b border-slate-200 text-xs sm:text-[13px] font-bold text-[#031c3f] uppercase tracking-wider font-['Manrope',sans-serif]">
                                <th scope="col" className="py-3 px-4 sm:px-6 w-16 text-left">
                                  <div className="inline-flex items-center gap-1 cursor-pointer select-none">
                                    <span>S.NO.</span>
                                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                                  </div>
                                </th>
                                <th scope="col" className="py-3 px-4 sm:px-6">
                                  <div className="inline-flex items-center gap-1 cursor-pointer select-none">
                                    <span>DOCUMENTS / INFORMATION</span>
                                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                                  </div>
                                </th>
                                <th scope="col" className="py-3 px-4 sm:px-6 w-[230px]">
                                  <div className="inline-flex items-center gap-1 cursor-pointer select-none">
                                    <span>UPLOAD DOCUMENTS</span>
                                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                                  </div>
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-[13.5px] sm:text-[14px] text-[#111] font-['Inter',sans-serif]">
                              {filteredSmc.length > 0 ? (
                                filteredSmc.map((item: any, idx: number) => {
                                  const sno = item.sno ?? item.s_no ?? item.id ?? idx + 1
                                  const title = item.title ?? item.name ?? item.info ?? ''
                                  const authority = item.authority ?? item.issued_by ?? ''
                                  const btnLabel =
                                    item.btnLabel ?? item.btn_label ?? item.label ?? 'View Details'
                                  const href =
                                    item.href ??
                                    item.link ??
                                    item.url ??
                                    item.pdfUrl ??
                                    item.pdf_url ??
                                    item.file_path ??
                                    '/school-management-committee'

                                  return (
                                    <tr
                                      key={item.id ?? sno}
                                      className="hover:bg-slate-50/80 transition-colors"
                                    >
                                      <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-500">
                                        {sno}
                                      </td>
                                      <td className="py-3.5 px-4 sm:px-6 text-[#031c3f] font-semibold leading-relaxed">
                                        {title}
                                      </td>
                                      <td className="py-3.5 px-4 sm:px-6">
                                        {href.startsWith('/') ? (
                                          <Link
                                            href={href}
                                            className="bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs sm:text-[12.5px] px-3.5 py-1.5 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 font-['Inter',sans-serif]"
                                          >
                                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                            <span>{btnLabel}</span>
                                          </Link>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleDocumentClick(title, href, authority)
                                            }
                                            className="bg-[#013aa3]/10 hover:bg-[#013aa3] text-[#013aa3] hover:text-white border border-[#013aa3]/20 font-semibold text-xs sm:text-[12.5px] px-3.5 py-1.5 rounded-lg tracking-wide shadow-2xs hover:shadow-xs transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 font-['Inter',sans-serif]"
                                          >
                                            <FileText className="w-3.5 h-3.5 shrink-0" />
                                            <span>{btnLabel}</span>
                                          </button>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                })
                              ) : (
                                <tr>
                                  <td
                                    colSpan={3}
                                    className="py-6 text-center text-slate-500 italic"
                                  >
                                    No matching records found
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* DataTables-style pagination info */}
                      <div className="flex items-center justify-between mt-3 text-xs sm:text-[13px] text-[#111] font-['Inter',sans-serif]">
                        <div>
                          Showing 1 to {filteredSmc.length} of {smcItems.length} entries
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled
                            className="border border-slate-300 rounded px-2.5 py-0.5 text-xs text-slate-400 bg-slate-50 cursor-not-allowed"
                          >
                            ‹
                          </button>
                          <span className="border border-[#013aa3] bg-[#013aa3]/10 text-[#013aa3] rounded px-2.5 py-0.5 text-xs font-semibold">
                            1
                          </span>
                          <button
                            type="button"
                            disabled
                            className="border border-slate-300 rounded px-2.5 py-0.5 text-xs text-slate-400 bg-slate-50 cursor-not-allowed"
                          >
                            ›
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </section>
              </>
            )}

          </div>
        </section>
      </main>

      {/* 4. Full View PDF Modal Dialog */}
      {selectedPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs animate-fade-in">
          <div
            className="relative w-full max-w-5xl h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#031c3f] to-[#0a2f64] text-white">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h3 className="text-sm sm:text-base font-bold tracking-tight">
                    {selectedPdf.title}
                  </h3>
                  {selectedPdf.authority && (
                    <p className="text-[11px] text-slate-300">
                      {selectedPdf.authority}
                    </p>
                  )}
                </div>
              </div>

              {/* Action & Close Buttons */}
              <div className="flex items-center gap-2">
                <a
                  href={selectedPdf.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-white/15 hover:bg-white/25 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in Tab</span>
                </a>
                <a
                  href={selectedPdf.pdfUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPdf(null)}
                  className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ml-1"
                  aria-label="Close viewer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Viewer */}
            <div className="flex-1 w-full bg-slate-100 overflow-hidden relative">
              <iframe
                src={`${selectedPdf.pdfUrl}#toolbar=1`}
                title={selectedPdf.title}
                className="w-full h-full border-0 bg-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* 5. Footer */}
      <Footer />
    </div>
  )
}
