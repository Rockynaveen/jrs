'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Phone,
  Mail,
  FileText,
  Award,
  Download,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { getTopBar, getAdmissionBrochure, getContactDetails } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveAdmissionBrochureUrl, openExternalPdf } from '@/lib/utils'
import { resolveContactSocialLinks } from '@/lib/social'
import { scrollToAdmissionsEnquiry } from '@/lib/scroll'
import SocialLinks from '@/components/common/SocialLinks'
import type { TopBarData, TopBarPhone, ContactDetailsData } from '@/types/home.types'

interface DropdownSubItem {
  name: string
  href: string
  target?: string
  rel?: string
}

interface DropdownItem {
  name: string
  href: string
  target?: string
  rel?: string
  isBrochureAction?: boolean
  subItems?: DropdownSubItem[]
}

interface NavLinkItem {
  name: string
  href: string
  id: string
  dropdown?: DropdownItem[]
}

interface NavbarProps {
  activePage?:
  | 'home'
  | 'about'
  | 'chairman'
  | 'principal'
  | 'educational-society'
  | 'school-management-committee'
  | 'certificates'
  | 'academics'
  | 'admissions'
  | 'beyond'
  | 'ncc'
  | 'facilities'
  | 'gallery'
  | 'media'
  | '360-degree-campus'
  | 'life-skills'
  | 'videos'
  | 'events'
  | 'contact'
  | 'careers'
}

export default function Navbar({ activePage = 'home' }: NavbarProps) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(null)
  const [openMobileSubDropdown, setOpenMobileSubDropdown] = useState<string | null>(null)
  const [isBrochureLoading, setIsBrochureLoading] = useState(false)
  const [brochureFeedback, setBrochureFeedback] = useState<{
    type: 'error' | 'success'
    message: string
  } | null>(null)
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [topBarData, setTopBarData] = useState<TopBarData | null>(null)
  const [isTopBarLoading, setIsTopBarLoading] = useState(true)
  const [contactData, setContactData] = useState<ContactDetailsData | null>(null)
  const [isContactLoading, setIsContactLoading] = useState(true)

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])

  const showBrochureFeedback = (type: 'error' | 'success', message: string) => {
    setBrochureFeedback({ type, message })
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = setTimeout(() => {
      setBrochureFeedback(null)
    }, 4500)
  }

  const handleDownloadBrochure = async (closeMobileMenu = false) => {
    if (isBrochureLoading) return

    setIsBrochureLoading(true)
    setBrochureFeedback(null)

    try {
      const brochure = await getAdmissionBrochure()

      if (!brochure || !brochure.is_active) {
        showBrochureFeedback('error', 'Admission brochure is currently unavailable.')
        return
      }

      const resolvedUrl = resolveAdmissionBrochureUrl(brochure, API_BASE_URL)
      if (!resolvedUrl) {
        showBrochureFeedback('error', 'Brochure PDF file is not available right now.')
        return
      }

      if (closeMobileMenu) {
        setMobileMenuOpen(false)
      }

      openExternalPdf(resolvedUrl)

      showBrochureFeedback(
        'success',
        brochure.title ? `Opening ${brochure.title}...` : 'Opening Admission Brochure...'
      )
    } catch (error: any) {
      console.error('Failed to fetch admission brochure:', error)
      const apiMessage = error?.response?.data?.message
      showBrochureFeedback(
        'error',
        apiMessage || 'Unable to load brochure right now. Please try again.'
      )
    } finally {
      setIsBrochureLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    const fetchTopBarData = async () => {
      try {
        const response = await getTopBar()
        if (isMounted && response?.success && response.data) {
          setTopBarData(response.data)
        }
      } catch (error) {
        console.error('Failed to load top bar data:', error)
      } finally {
        if (isMounted) {
          setIsTopBarLoading(false)
        }
      }
    }

    fetchTopBarData()

    getContactDetails()
      .then((data) => {
        if (isMounted) setContactData(data ?? null)
      })
      .catch((error) => {
        console.warn('Failed to load contact social links in navbar:', error)
      })
      .finally(() => {
        if (isMounted) setIsContactLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleEnquireClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileMenuOpen(false)
    if (pathname === '/admissions' || pathname === '/admissions/') {
      e.preventDefault()
      if (window.location.hash !== '#enquiry-form') {
        window.history.replaceState(null, '', '/admissions/#enquiry-form')
      }
      scrollToAdmissionsEnquiry('smooth')
    }
  }

  // Primary array: phones; fallback to [phone, phone_2]; filter out empty/invalid entries
  const validPhones = useMemo(() => {
    if (!topBarData) return []
    const rawList =
      topBarData.phones && topBarData.phones.length > 0
        ? topBarData.phones
        : [topBarData.phone, topBarData.phone_2].filter(Boolean) as TopBarPhone[]

    return rawList.filter(
      (p): p is TopBarPhone =>
        Boolean(
          p &&
          typeof p.label === 'string' &&
          p.label.trim().length > 0 &&
          typeof p.href === 'string' &&
          p.href.trim().length > 0
        )
    )
  }, [topBarData])

  const navLinks: NavLinkItem[] = [
    { name: 'Home', href: '/', id: 'home' },
    {
      name: 'About JRS',
      href: '/about',
      id: 'about',
      dropdown: [
        { name: 'About JRS', href: '/about' },
        {
          name: 'Leadership',
          href: '#',
          subItems: [
            { name: 'Chairman of JRS', href: '/chairman' },
            { name: 'Principal', href: '/principal' },
          ],
        },
        {
          name: 'Committee',
          href: '#',
          subItems: [
            { name: 'Educational Society', href: '/educational-society' },
            { name: 'School Management Committee', href: '/school-management-committee' },
          ],
        },
        {
          name: 'Mandatory Disclosure',
          href: '/mandatory-disclosure',
        },
      ],
    },
    { name: 'Academics', href: '/academics', id: 'academics' },
    {
      name: 'Admissions',
      href: '/admissions',
      id: 'admissions',
      dropdown: [
        { name: 'Admissions Overview', href: '/admissions' },
        {
          name: 'Download Brochure',
          href: '#download-brochure',
          isBrochureAction: true,
        },
      ],
    },
    {
      name: 'Beyond Classroom',
      href: '/beyond',
      id: 'beyond',
      dropdown: [
        { name: 'Beyond Classroom', href: '/beyond' },
        { name: 'NCC', href: '/beyond/ncc' },
      ],
    },
    { name: 'Amenities', href: '/facilities', id: 'facilities' },
    {
      name: 'Gallery',
      href: '/gallery',
      id: 'gallery',
      dropdown: [
        { name: 'Media', href: '/media' },
        { name: '360 Degree Campus', href: '/gallery/360-degree-campus' },
        { name: 'Videos', href: '/videos' },
      ],
    },
    { name: 'Contact', href: '/contact', id: 'contact' },
    { name: 'Careers', href: '/careers', id: 'careers' },
    { name: 'Events', href: '/events', id: 'events' },
  ]

  return (
    <>
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-white border-b border-slate-100 shadow-sm transition-all duration-300 font-['Inter',sans-serif]">
        {/* Top Bar: Above Header Navigation (hidden on mobile devices, conditionally rendered when loading or is_active is true) */}
        {(isTopBarLoading || topBarData?.is_active) && (
          <div
            style={{ backgroundColor: 'rgb(240, 244, 250)', fontFamily: "'Inter', sans-serif" }}
            className="hidden md:block text-[#111] border-b border-slate-200/80 relative z-20 font-['Inter',sans-serif] font-medium"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between min-h-[34px] sm:min-h-[38px] py-1 gap-2 font-['Inter',sans-serif] font-medium">
              {/* Left Contact & Affiliation Info */}
              <div className="flex items-center gap-2 sm:gap-3 xl:gap-4 text-xs sm:text-[12px] xl:text-[13px] text-[#111] font-medium font-['Inter',sans-serif] min-w-0 shrink">
                {isTopBarLoading ? (
                  <div className="flex items-center gap-3 animate-pulse">
                    <div className="h-3.5 w-32 bg-slate-300/70 rounded" />
                    <div className="h-3.5 w-44 bg-slate-300/70 rounded" />
                    <div className="hidden xl:block h-3.5 w-32 bg-slate-300/70 rounded" />
                  </div>
                ) : (
                  <>
                    {validPhones.length > 0 && (
                      <div className="inline-flex items-center gap-1.5 text-[#111] font-medium shrink-0 font-['Inter',sans-serif]">
                        <span className="w-5 h-5 rounded-full bg-[#013aa3] text-white flex items-center justify-center shrink-0 shadow-xs mr-0.5">
                          <Phone className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                        </span>
                        {validPhones.map((phone, idx) => (
                          <React.Fragment key={`${phone.href}-${idx}`}>
                            {idx > 0 && <span className="text-slate-400">,</span>}
                            <a
                              href={phone.href}
                              style={{
                                transition: 'color 150ms ease-in-out',
                              }}
                              onMouseEnter={(e) => {
                                if (phone.highlight_color) {
                                  e.currentTarget.style.color = phone.highlight_color
                                }
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = ''
                              }}
                              className="hover:text-[#e31e24] transition-colors whitespace-nowrap"
                            >
                              {phone.label}
                            </a>
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    {topBarData?.email?.label && topBarData?.email?.href && (
                      <>
                        {validPhones.length > 0 && (
                          <span className="text-slate-400 hidden md:inline shrink-0">•</span>
                        )}
                        <a
                          href={topBarData.email.href}
                          className="hidden md:inline-flex items-center gap-2 text-[#111] hover:text-[#e31e24] transition-colors font-medium shrink truncate max-w-[200px] lg:max-w-none font-['Inter',sans-serif] group"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#013aa3] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#012f86] transition-colors">
                            <Mail className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                          </span>
                          <span className="text-[#111] font-['Inter',sans-serif] font-medium truncate group-hover:text-[#e31e24] transition-colors">
                            {topBarData.email.label}
                          </span>
                        </a>
                      </>
                    )}

                    {topBarData?.affiliation?.label && (
                      <>
                        {(validPhones.length > 0 || (topBarData?.email?.label && topBarData?.email?.href)) && (
                          <span className="text-slate-400 hidden xl:inline shrink-0">•</span>
                        )}
                        <span className="hidden xl:inline-flex items-center gap-2 text-[#111] font-medium shrink-0 font-['Inter',sans-serif] whitespace-nowrap">
                          <span className="w-5 h-5 rounded-full bg-[#013aa3] text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Award className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                          </span>
                          <span className="text-[#111] font-['Inter',sans-serif] font-medium">
                            {topBarData.affiliation.label}
                          </span>
                        </span>
                      </>
                    )}
                  </>
                )}
              </div>

              {/* Right: Mandatory Disclosure & Quick links */}
              <div className="flex items-center gap-2 sm:gap-3 xl:gap-4 text-xs sm:text-[12px] xl:text-[13px] text-[#111] font-medium shrink-0 font-['Inter',sans-serif]">
                <Link
                  href="/mandatory-disclosure"
                  className="inline-flex items-center gap-2 font-medium text-[#111] hover:text-[#e31e24] transition-colors shrink-0 font-['Inter',sans-serif] whitespace-nowrap group"
                >
                  <span className="w-5 h-5 rounded-full bg-[#013aa3] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#012f86] transition-colors">
                    <FileText className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                  </span>
                  <span className="text-[#111] font-['Inter',sans-serif] font-medium group-hover:text-[#e31e24] transition-colors">Mandatory Disclosure</span>
                </Link>

                {isTopBarLoading ? (
                  <div className="hidden sm:block h-3.5 w-28 bg-slate-300/70 rounded animate-pulse" />
                ) : topBarData?.school_prospectus?.url ? (
                  <>
                    <span className="text-slate-400 hidden sm:inline shrink-0">•</span>
                    <a
                      href={topBarData.school_prospectus.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hidden sm:inline-flex items-center gap-2 font-medium text-[#111] hover:text-[#e31e24] transition-colors shrink-0 font-['Inter',sans-serif] whitespace-nowrap group"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#013aa3] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#012f86] transition-colors animate-top-to-down">
                        <Download className="w-2.5 h-2.5 text-white stroke-[2.5]" />
                      </span>
                      <span className="text-[#111] font-['Inter',sans-serif] font-medium group-hover:text-[#e31e24] transition-colors">
                        {topBarData.school_prospectus.label || 'School Prospectus'}
                      </span>
                    </a>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* Main Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4 lg:gap-6 w-full">
            {/* Logo Area */}
            <Link href="/" className="flex items-center group py-1 shrink-0">
              <img
                src="/images/logo.png"
                alt="JRS International School"
                className="h-9 sm:h-11 md:h-11 lg:h-10 xl:h-12 2xl:h-13 w-auto object-contain shrink-0 group-hover:scale-[1.02] transition-transform duration-200"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
              />
            </Link>

            {/* Desktop Navigation Links (Responsive from laptops: lg through 2xl) */}
            <nav className="hidden lg:flex items-center gap-[10px] shrink-0">
              {navLinks.map((link) => {
                const isActive =
                  link.id === activePage ||
                  (link.id === 'about' &&
                    (activePage === 'chairman' ||
                      activePage === 'principal' ||
                      activePage === 'educational-society' ||
                      activePage === 'school-management-committee' ||
                      activePage === 'certificates')) ||
                  (link.id === 'beyond' && activePage === 'ncc') ||
                  (link.id === 'gallery' &&
                    (activePage === 'gallery' ||
                      activePage === 'media' ||
                      activePage === '360-degree-campus' ||
                      activePage === 'life-skills' ||
                      activePage === 'videos'))

                if (link.dropdown) {
                  return (
                    <div key={link.name} className="relative group">
                      <Link
                        href={link.href}
                        className={`relative inline-flex items-center gap-1 text-[13px] xl:text-[14px] 2xl:text-[15px] font-medium transition-colors hover:text-red-600 py-1.5 px-1.5 xl:px-2 rounded-md whitespace-nowrap ${isActive
                          ? 'text-red-600 font-semibold after:content-[""] after:absolute after:bottom-0 after:left-1.5 after:right-1.5 after:h-[2.5px] after:bg-[#e31e24] after:rounded-full'
                          : 'text-[#111]'
                          }`}
                      >
                        <span>{link.name}</span>
                        <ChevronDown className="w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform duration-200 group-hover:rotate-180 text-slate-400 group-hover:text-red-600 shrink-0" />
                      </Link>

                      {/* Desktop Dropdown Menu */}
                      <div className="absolute top-full left-0 pt-1.5 hidden group-hover:block z-50 min-w-[210px]">
                        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 py-2 overflow-visible ring-1 ring-black/5 animate-fade-in">
                          {link.dropdown.map((subItem) => {
                            if (subItem.subItems) {
                              return (
                                <div key={subItem.name} className="relative group/sub">
                                  <div className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#111] hover:text-red-600 hover:bg-red-50/60 transition-colors cursor-pointer">
                                    <span>{subItem.name}</span>
                                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover/sub:text-red-600 group-hover/sub:translate-x-0.5 transition-transform" />
                                  </div>

                                  {/* Desktop Nested Flyout Submenu */}
                                  <div className="absolute left-full top-0 -ml-1 pl-2 hidden group-hover/sub:block z-50 min-w-[260px]">
                                    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 py-2 overflow-hidden ring-1 ring-black/5 animate-fade-in">
                                      {subItem.subItems.map((nested) => (
                                        <Link
                                          key={nested.name}
                                          href={nested.href}
                                          target={nested.target}
                                          rel={nested.rel}
                                          className="block px-4 py-2.5 text-sm font-medium text-[#111] hover:text-red-600 hover:bg-red-50/60 transition-colors whitespace-nowrap"
                                        >
                                          {nested.name}
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )
                            }

                            if (subItem.isBrochureAction) {
                              return (
                                <button
                                  key={subItem.name}
                                  type="button"
                                  disabled={isBrochureLoading}
                                  onClick={() => handleDownloadBrochure(false)}
                                  className="w-full text-left flex items-center justify-between gap-2 px-4 py-2.5 text-sm font-medium text-[#111] hover:text-red-600 hover:bg-red-50/60 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                                >
                                  <span>{isBrochureLoading ? 'Loading brochure...' : subItem.name}</span>
                                  {isBrochureLoading && (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600 shrink-0" />
                                  )}
                                </button>
                              )
                            }

                            return (
                              <Link
                                key={subItem.name}
                                href={subItem.href}
                                target={subItem.target}
                                rel={subItem.rel}
                                className="block px-4 py-2.5 text-sm font-medium text-[#111] hover:text-red-600 hover:bg-red-50/60 transition-colors"
                              >
                                {subItem.name}
                              </Link>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )
                }

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`relative text-[13px] xl:text-[14px] 2xl:text-[15px] font-medium transition-colors hover:text-red-600 py-1.5 px-1.5 xl:px-2 rounded-md whitespace-nowrap ${isActive
                      ? 'text-red-600 font-semibold after:content-[""] after:absolute after:bottom-0 after:left-1.5 after:right-1.5 after:h-[2.5px] after:bg-[#e31e24] after:rounded-full'
                      : 'text-[#111]'
                      }`}
                  >
                    {link.name}
                  </Link>
                )
              })}
            </nav>

            {/* Right Side Actions: Enquire CTA & Mobile Toggle Button */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/admissions/#enquiry-form"
                onClick={handleEnquireClick}
                className="inline-flex items-center justify-center px-3 py-1.5 sm:px-4 sm:py-2 xl:px-5 xl:py-2.5 rounded-full text-xs sm:text-[13px] xl:text-sm font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 shadow-md shadow-red-500/20 transition-all duration-200 whitespace-nowrap"
              >
                Enquire Now
              </Link>

              {/* Mobile menu toggle button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 sm:p-2 rounded-lg text-[#111] hover:text-red-600 hover:bg-slate-100 transition-colors focus:outline-none lg:hidden shrink-0"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 shadow-xl px-4 pt-3 pb-6 space-y-2 max-h-[calc(100dvh-4.5rem)] overflow-y-auto">
            {navLinks.map((link) => {
              const isActive =
                link.id === activePage ||
                (link.id === 'about' &&
                  (activePage === 'chairman' ||
                    activePage === 'principal' ||
                    activePage === 'educational-society' ||
                    activePage === 'school-management-committee' ||
                    activePage === 'certificates')) ||
                (link.id === 'beyond' && activePage === 'ncc') ||
                (link.id === 'gallery' &&
                  (activePage === 'gallery' ||
                    activePage === 'media' ||
                    activePage === '360-degree-campus'))

              if (link.dropdown) {
                return (
                  <div key={link.name} className="space-y-1">
                    <div
                      className={`flex items-center justify-between px-3 py-2 rounded-md text-[15px] font-medium ${isActive ? 'bg-red-50 text-red-600 font-semibold' : 'text-[#111]'
                        }`}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex-1 hover:text-red-600"
                      >
                        {link.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMobileDropdown(
                            openMobileDropdown === link.id ? null : link.id
                          )
                        }
                        className="p-1 text-slate-400 hover:text-red-600 focus:outline-none"
                        aria-label="Toggle dropdown"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${openMobileDropdown === link.id ? 'rotate-180 text-red-600' : ''
                            }`}
                        />
                      </button>
                    </div>

                    {openMobileDropdown === link.id && (
                      <div className="pl-4 pr-2 py-1 space-y-1 bg-slate-50/70 rounded-lg">
                        {link.dropdown.map((subItem) => {
                          if (subItem.subItems) {
                            const isSubOpen = openMobileSubDropdown === subItem.name
                            return (
                              <div key={subItem.name} className="space-y-1">
                                <div
                                  onClick={() => setOpenMobileSubDropdown(isSubOpen ? null : subItem.name)}
                                  className="flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium text-[#111] hover:text-red-600 hover:bg-white transition-colors cursor-pointer"
                                >
                                  <span>{subItem.name}</span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform duration-200 ${isSubOpen ? 'rotate-180 text-red-600' : 'text-slate-400'
                                      }`}
                                  />
                                </div>

                                {isSubOpen && (
                                  <div className="pl-4 pr-2 py-1 space-y-1 border-l-2 border-red-200 ml-3">
                                    {subItem.subItems.map((nested) => (
                                      <Link
                                        key={nested.name}
                                        href={nested.href}
                                        target={nested.target}
                                        rel={nested.rel}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block px-3 py-1.5 rounded-md text-[13px] font-medium text-[#111] hover:text-red-600 hover:bg-white transition-colors"
                                      >
                                        {nested.name}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )
                          }

                          if (subItem.isBrochureAction) {
                            return (
                              <button
                                key={subItem.name}
                                type="button"
                                disabled={isBrochureLoading}
                                onClick={() => handleDownloadBrochure(true)}
                                className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm font-medium text-[#111] hover:text-red-600 hover:bg-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                              >
                                <span>{isBrochureLoading ? 'Loading brochure...' : subItem.name}</span>
                                {isBrochureLoading && (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600 shrink-0" />
                                )}
                              </button>
                            )
                          }

                          return (
                            <Link
                              key={subItem.name}
                              href={subItem.href}
                              target={subItem.target}
                              rel={subItem.rel}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block px-3 py-2 rounded-md text-sm font-medium text-[#111] hover:text-red-600 hover:bg-white transition-colors"
                            >
                              {subItem.name}
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md text-[15px] font-medium transition-colors ${isActive
                    ? 'bg-red-50 text-red-600 font-semibold'
                    : 'text-[#111] hover:bg-slate-50 hover:text-red-600'
                    }`}
                >
                  {link.name}
                </Link>
              )
            })}
            <div className="pt-2">
              <Link
                href="/admissions/#enquiry-form"
                onClick={handleEnquireClick}
                className="w-full text-center block px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-[#dc2626] hover:bg-[#b91c1c] shadow-md shadow-red-500/20"
              >
                Enquire Now
              </Link>
            </div>

            {/* Social Media Links in Mobile Drawer */}
            {(isContactLoading || resolveContactSocialLinks(contactData).length > 0) && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-3">
                <span className="text-xs font-semibold text-slate-500 mr-1">Follow Us:</span>
                <SocialLinks
                  contact={contactData}
                  isLoading={isContactLoading}
                  variant="navbar"
                />
              </div>
            )}
          </div>
        )}
      </header>
      {/* Spacer to preserve document flow underneath the fixed header */}
      <div
        className={`w-full shrink-0 pointer-events-none transition-all duration-200 ${
          isTopBarLoading || topBarData?.is_active ? 'h-16 sm:h-20 md:h-[122px]' : 'h-16 sm:h-20'
        }`}
        aria-hidden="true"
      />
      {brochureFeedback && (
        <div
          role={brochureFeedback.type === 'error' ? 'alert' : 'status'}
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs sm:text-sm font-medium animate-fade-in ${
            brochureFeedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {brochureFeedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          )}
          <span>{brochureFeedback.message}</span>
          <button
            type="button"
            onClick={() => setBrochureFeedback(null)}
            aria-label="Close notification"
            className="ml-1 opacity-70 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  )
}
