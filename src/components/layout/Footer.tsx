'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  MapPin,
  Phone,
  Mail,
  ChevronUp,
  Heart,
  ArrowRight,
} from 'lucide-react'
import { getContactDetails, getAdmissionBrochure } from '@/services/home.service'
import { useDeferredActivation } from '@/hooks'
import { API_BASE_URL } from '@/lib/axios'
import { resolveAdmissionBrochureUrl, openExternalPdf } from '@/lib/utils'
import { resolveContactSocialLinks } from '@/lib/social'
import SocialLinks from '@/components/common/SocialLinks'
import type { ContactDetailsData, AdmissionBrochureData } from '@/types/home.types'

export default function Footer() {
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [contact, setContact] = useState<ContactDetailsData | null>(null)
  const [isContactLoading, setIsContactLoading] = useState(true)
  const [brochure, setBrochure] = useState<AdmissionBrochureData | null>(null)
  const [isBrochureLoading, setIsBrochureLoading] = useState(false)
  const [brochureFeedback, setBrochureFeedback] = useState<string | null>(null)
  const shouldFetchFooter = useDeferredActivation(350)

  useEffect(() => {
    const handleScroll = () => {
      // Hide button in Hero section, reveal only after user scrolls down past the hero
      setShowScrollTop(window.scrollY > 400)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!shouldFetchFooter) return
    let isMounted = true

    getContactDetails()
      .then((data) => {
        if (isMounted && data) setContact(data)
      })
      .catch((err) => {
        console.warn('Failed to load contact details in footer:', err)
      })
      .finally(() => {
        if (isMounted) setIsContactLoading(false)
      })

    getAdmissionBrochure()
      .then((data) => {
        if (isMounted) setBrochure(data ?? null)
      })
      .catch((err) => {
        console.warn('Failed to load admission brochure in footer:', err)
      })

    return () => {
      isMounted = false
    }
  }, [shouldFetchFooter])

  const brochureUrl = resolveAdmissionBrochureUrl(brochure, API_BASE_URL)

  const handleProspectusClick = async () => {
    if (isBrochureLoading) return
    setBrochureFeedback(null)
    setIsBrochureLoading(true)

    try {
      const latestBrochure = await getAdmissionBrochure()
      setBrochure(latestBrochure ?? null)

      if (!latestBrochure || !latestBrochure.is_active) {
        setBrochureFeedback('School prospectus is currently unavailable.')
        return
      }

      const resolvedUrl = resolveAdmissionBrochureUrl(latestBrochure, API_BASE_URL)
      if (!resolvedUrl) {
        setBrochureFeedback('Prospectus PDF file is not available right now.')
        return
      }

      openExternalPdf(resolvedUrl)
    } catch (err) {
      console.warn('Failed to open school prospectus:', err)
      setBrochureFeedback('Unable to load school prospectus. Please try again.')
    } finally {
      setIsBrochureLoading(false)
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'About JRS', href: '/about' },
    { name: 'Academics', href: '/academics' },
    { name: 'Admissions', href: '/admissions' },
    { name: 'Beyond Classroom', href: '/beyond' },
    { name: 'Amenities', href: '/facilities' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Careers', href: '/careers' },
    { name: 'Contact', href: '/contact' },
  ]

  const importantLinks = [
    {
      name: 'School Prospectus',
      href: brochureUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      isProspectus: true,
    },
    {
      name: 'Mandatory Disclosure',
      href: '/certificates',
    },
    {
      name: 'CBSE Affiliation',
      href: '/certificates',
    },
    {
      name: 'Careers',
      href: '/careers',
    },
    {
      name: 'Enquire Now',
      href: '/admissions/#enquiry-form',
    },
    {
      name: 'Online Enquiry',
      href: '/admissions/#enquiry-form',
    },
  ]

  return (
    <footer
      className="relative bg-[#031c3f] text-slate-200 overflow-hidden text-sm font-['Inter',sans-serif] font-light"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Main Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Column 1: School Identity (Col span 4) */}
          <div className="lg:col-span-4 space-y-3">
            {/* Logo in White */}
            <Link href="/" className="inline-block group">
              <img
                src="/images/logo.png"
                alt="JRS International School"
                className="h-12 sm:h-14 md:h-16 w-auto object-contain brightness-0 invert opacity-95 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-200"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
              />
            </Link>

            <div>
              <h3 className="text-white font-normal text-sm sm:text-[15px] tracking-wide leading-snug">
                JRS International School, Narapally, Hyderabad
              </h3>
              <p className="text-slate-200 text-sm leading-relaxed mt-1 max-w-sm font-light">
                Nurturing young minds with knowledge, values and a global perspective.
              </p>
            </div>

            {/* Social Media Links */}
            {(isContactLoading || resolveContactSocialLinks(contact).length > 0) && (
              <div className="pt-0.5">
                <span className="text-[11px] font-normal text-slate-300 uppercase tracking-widest block mb-1.5">
                  Connect With Us
                </span>
                <SocialLinks
                  contact={contact}
                  isLoading={isContactLoading}
                  variant="footer"
                />
              </div>
            )}
          </div>

          {/* Column 2: Quick Links (Col span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <div>
              <h4 className="text-base font-normal text-white tracking-wide">
                Quick Links
              </h4>
              <div className="w-7 h-0.5 bg-white/30 mt-1 rounded-full" />
            </div>

            <ul className="space-y-2 text-sm font-light text-slate-200">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-slate-200 hover:text-white hover:translate-x-1 transition-all duration-200 font-light"
                  >
                    <ArrowRight className="w-3 h-3 text-white/70 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Important Links (Col span 2) */}
          <div className="lg:col-span-2 space-y-3">
            <div>
              <h4 className="text-base font-normal text-white tracking-wide">
                Important Links
              </h4>
              <div className="w-7 h-0.5 bg-white/30 mt-1 rounded-full" />
            </div>

            <ul className="space-y-2 text-sm font-light text-slate-200">
              {importantLinks.map((link) => {
                if ('isProspectus' in link && link.isProspectus) {
                  return (
                    <li key={link.name}>
                      {brochureUrl ? (
                        <a
                          href={brochureUrl}
                          target={link.target || '_blank'}
                          rel={link.rel || 'noopener noreferrer'}
                          title={brochure?.title || 'School Prospectus'}
                          className="group inline-flex items-center gap-1.5 text-slate-200 hover:text-white hover:translate-x-1 transition-all duration-200 font-light"
                        >
                          <ArrowRight className="w-3 h-3 text-white/70 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                          <span>{link.name}</span>
                        </a>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isBrochureLoading}
                            onClick={handleProspectusClick}
                            className="group inline-flex items-center gap-1.5 text-slate-200 hover:text-white hover:translate-x-1 transition-all duration-200 font-light cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                          >
                            <ArrowRight className="w-3 h-3 text-white/70 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                            <span>{isBrochureLoading ? 'Loading Prospectus...' : link.name}</span>
                          </button>
                          {brochureFeedback && (
                            <p role="alert" className="text-[11px] text-amber-300 mt-1">
                              {brochureFeedback}
                            </p>
                          )}
                        </>
                      )}
                    </li>
                  )
                }

                const isExternal = link.href.startsWith('http')
                return (
                  <li key={link.name}>
                    {isExternal ? (
                      <a
                        href={link.href}
                        target={link.target || '_blank'}
                        rel={link.rel || 'noopener noreferrer'}
                        className="group inline-flex items-center gap-1.5 text-slate-200 hover:text-white hover:translate-x-1 transition-all duration-200 font-light"
                      >
                        <ArrowRight className="w-3 h-3 text-white/70 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                        <span>{link.name}</span>
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-slate-200 hover:text-white hover:translate-x-1 transition-all duration-200 font-light"
                      >
                        <ArrowRight className="w-3 h-3 text-white/70 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200" />
                        <span>{link.name}</span>
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Column 4: Contact Us & Campus Map (Col span 4) */}
          <div id="footer-contact" className="lg:col-span-4 space-y-3">
            <div>
              <h4 className="text-base font-normal text-white tracking-wide">
                Contact Us
              </h4>
              <div className="w-7 h-0.5 bg-white/30 mt-1 rounded-full" />
            </div>

            <div className="space-y-2.5 text-sm text-slate-200 font-light">
              {isContactLoading ? (
                <div className="space-y-2.5 animate-pulse">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/10 shrink-0" />
                    <div className="h-4 w-56 bg-white/10 rounded" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/10 shrink-0" />
                    <div className="h-4 w-44 bg-white/10 rounded" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/10 shrink-0" />
                    <div className="h-4 w-48 bg-white/10 rounded" />
                  </div>
                </div>
              ) : (
                <>
                  {/* Address */}
                  {contact?.address && (
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      {contact.map_link ? (
                        <a
                          href={contact.map_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="leading-relaxed hover:text-white transition-colors"
                        >
                          {contact.address}
                        </a>
                      ) : (
                        <span className="leading-relaxed">{contact.address}</span>
                      )}
                    </div>
                  )}

                  {/* Phone */}
                  {(contact?.phone || contact?.phone_2) && (
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center flex-shrink-0">
                        <Phone className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {contact.phone && (
                          <a
                            href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                            className="hover:text-white transition-colors"
                          >
                            {contact.phone}
                          </a>
                        )}
                        {contact.phone_2 && (
                          <>
                            {contact.phone && <span className="text-slate-400">,</span>}
                            <a
                              href={`tel:${contact.phone_2.replace(/[^\d+]/g, '')}`}
                              className="hover:text-white transition-colors"
                            >
                              {contact.phone_2}
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  {contact?.email && (
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 text-white flex items-center justify-center flex-shrink-0">
                        <Mail className="w-3.5 h-3.5" />
                      </div>
                      <a
                        href={`mailto:${contact.email}`}
                        className="hover:text-white transition-colors"
                      >
                        {contact.email}
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Interactive Campus Google Map Embed */}
            <div className="mt-2.5 relative rounded-xl overflow-hidden border border-white/15 shadow-md h-28 sm:h-32 w-full bg-[#02132d] group">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3009.007807061472!2d78.64582367390636!3d17.406331902261698!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb99d739fb75a1%3A0xb3a2624674fea4ab!2sJRS%20International%20School%20-%20Narapally%2C%20Hyderabad!5e1!3m2!1sen!2sin!4v1790770247998!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="JRS International School - Narapally, Hyderabad"
                className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity duration-300"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Scroll-to-Top Button (positioned above WhatsApp & live chat, vertically aligned) */}
      <button
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className={`fixed bottom-[148px] right-[25px] sm:bottom-[168px] sm:right-[32px] z-40 w-10 h-10 rounded-full bg-[#031c3f] hover:bg-[#02132d] text-white flex items-center justify-center shadow-2xl border border-white/20 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer ${
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ChevronUp className="w-5 h-5 stroke-[2.5]" />
      </button>

      {/* Bottom Copyright Strip in Logo Blue Tone */}
      <div className="relative z-10 bg-[#02142d] border-t border-white/10 py-3 px-4 sm:px-6 lg:px-8 text-[13px] font-light">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-slate-300">
          <div>
            © 2026 <span className="text-white font-normal">JRS International School</span>. All Rights Reserved.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-slate-300">
            <a href="#privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <span className="text-white/30">|</span>
            <a href="#terms" className="hover:text-white transition-colors">
              Terms & Conditions
            </a>
            <span className="text-white/30">|</span>
            <a href="#sitemap" className="hover:text-white transition-colors">
              Sitemap
            </a>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>Designed by</span>
            <a
              href="https://www.sunseaz.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-normal text-white tracking-wide no-underline hover:text-amber-400 transition-colors"
            >
              Sunseaz
            </a>
            <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500 inline-block animate-pulse" />
          </div>
        </div>
      </div>
    </footer>
  )
}
