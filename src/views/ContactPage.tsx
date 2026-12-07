'use client'

import React, { useState, useEffect, useCallback } from 'react'
import AOS from 'aos'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import {
  Send,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Building,
  Navigation,
  MapPin,
  Phone,
  Mail,
  AlertCircle,
} from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getContactDetails, getContactGrades, submitContactInquiry } from '@/services/home.service'
import type { ContactDetailsData, ContactInquiryPayload } from '@/types/home.types'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    parentName: '',
    phone: '',
    email: '',
    grade: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccessMessage, setSubmitSuccessMessage] = useState<string>('')

  // Contact Details API State
  const [contact, setContact] = useState<ContactDetailsData | null>(null)
  const [isContactLoading, setIsContactLoading] = useState(true)
  const [contactError, setContactError] = useState<string | null>(null)

  // Contact Form Grades API State
  const [grades, setGrades] = useState<string[]>([])
  const [isGradesLoading, setIsGradesLoading] = useState(true)
  const [gradesError, setGradesError] = useState<string | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 650,
      once: true,
    })
  }, [])

  const fetchContactData = useCallback(async () => {
    setIsContactLoading(true)
    setContactError(null)
    try {
      const data = await getContactDetails()
      setContact(data ?? null)
    } catch (err) {
      console.warn('Failed to load contact details:', err)
      setContactError('Unable to load contact information at this time.')
    } finally {
      setIsContactLoading(false)
    }
  }, [])

  const fetchGrades = useCallback(async () => {
    setIsGradesLoading(true)
    setGradesError(null)
    try {
      const data = await getContactGrades()
      setGrades(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Failed to load contact grades:', err)
      setGradesError('Unable to load grades')
    } finally {
      setIsGradesLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchContactData()
    fetchGrades()
  }, [fetchContactData, fetchGrades])

  useEffect(() => {
    if (contact) {
      AOS.refresh()
    }
  }, [contact])

  const updateField = (field: keyof typeof formData, value: string) => {
    if (submitted) {
      setSubmitted(false)
      setSubmitSuccessMessage('')
    }
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting || submitted) return

    setSubmitError(null)

    const trimmedName = formData.parentName.trim()
    const trimmedPhone = formData.phone.trim()
    const trimmedGrade = formData.grade.trim()
    const trimmedEmail = formData.email.trim()
    const trimmedMessage = formData.message.trim()

    if (!trimmedName) {
      setSubmitError('Please enter Parent / Guardian Name.')
      return
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, '')
    if (!trimmedPhone || !/^\+?[\d\s\-()]+$/.test(trimmedPhone) || phoneDigits.length < 10 || phoneDigits.length > 15) {
      setSubmitError('Please enter a valid phone number (10 to 15 digits).')
      return
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSubmitError('Please enter a valid email address.')
      return
    }

    if (!trimmedMessage) {
      setSubmitError('Please enter your query or message.')
      return
    }

    const payload: ContactInquiryPayload = {
      parent_name: trimmedName,
      phone: trimmedPhone,
      message: trimmedMessage,
      ...(trimmedGrade ? { grade: trimmedGrade } : {}),
      ...(trimmedEmail ? { email: trimmedEmail } : {}),
    }

    try {
      setIsSubmitting(true)
      const response = await submitContactInquiry(payload)

      if (response?.success !== false) {
        setSubmitSuccessMessage(
          response?.message ||
            'Thank you for contacting JRS International School. Our team will reach out to you shortly.'
        )
        setFormData({
          parentName: '',
          phone: '',
          email: '',
          grade: '',
          message: '',
        })
        setSubmitted(true)
      } else {
        setSubmitError(response?.message || 'Unable to submit your inquiry. Please try again.')
      }
    } catch (err: any) {
      console.warn('Contact inquiry submission failed:', err)
      const validationErrors = err?.response?.data?.errors
      if (validationErrors && typeof validationErrors === 'object') {
        const messages = Object.values(validationErrors).flat().filter(Boolean)
        if (messages.length > 0) {
          setSubmitError(messages.join(' '))
          return
        }
      }
      const apiMessage = err?.response?.data?.message
      setSubmitError(
        apiMessage ||
          'Unable to send your message right now. Please check your connection and try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Header Navigation */}
      <Navbar activePage="contact" />

      <main className="flex-1">
        {/* 2. Hero Section */}
        <PageHero
          breadcrumb="Contact Us"
          title="Get in"
          titleHighlight="Touch"
          subtitle="We're Here to Help You and Your Child."
          description="Have questions about admissions, CBSE curriculum, campus tours, or school transport? Reach out to our admissions team or visit our Narapally campus."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Campus Building"
        />

        {/* 3. Quick Contact Information Cards */}
        <section className="py-10 bg-slate-50/70 border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Loading Skeleton */}
            {isContactLoading && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl p-6 border border-slate-100 flex items-start gap-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-1/3" />
                      <div className="h-4 bg-slate-100 rounded w-full" />
                      <div className="h-3 bg-slate-100 rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!isContactLoading && contactError && !contact && (
              <div className="max-w-md mx-auto text-center p-6 bg-white rounded-2xl border border-slate-200">
                <p className="text-sm text-slate-600 mb-3">{contactError}</p>
                <button
                  type="button"
                  onClick={fetchContactData}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#031c3f] hover:bg-[#e31e24] rounded-full transition-colors cursor-pointer"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isContactLoading && !contactError && !contact && (
              <div className="max-w-md mx-auto text-center p-8 bg-white rounded-2xl border border-slate-200">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#031c3f] flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-6 h-6 text-[#031c3f]" />
                </div>
                <h3 className="text-base font-bold text-[#031c3f] mb-1">
                  Contact Information
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Contact details will be updated shortly.
                </p>
              </div>
            )}

            {/* Populated Contact Cards */}
            {!isContactLoading && contact && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Address Card */}
                {contact.address && (
                  <div
                    data-aos="fade-up"
                    data-aos-delay="0"
                    style={{ boxShadow: 'rgba(149, 157, 165, 0.12) 0px 8px 24px' }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 flex items-start gap-4 transition-all duration-300 hover:-translate-y-1 group"
                  >
                    <div
                      style={{ backgroundColor: 'rgb(6 60 163)' }}
                      className="w-12 h-12 rounded-full text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-xs"
                    >
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#031c3f] block mb-1">
                        Campus Location
                      </span>
                      {contact.map_link ? (
                        <a
                          href={contact.map_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[14px] text-[#111] hover:text-[#013aa3] leading-relaxed block transition-colors group-hover:underline"
                        >
                          {contact.address}
                        </a>
                      ) : (
                        <p className="text-[14px] text-[#111] leading-relaxed">
                          {contact.address}
                        </p>
                      )}
                      {contact.map_link && (
                        <a
                          href={contact.map_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#013aa3] hover:text-[#e31e24] mt-2 transition-colors"
                        >
                          <span>Open in Google Maps</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. Phone & WhatsApp Card */}
                {(contact.phone || contact.phone_2) && (
                  <div
                    data-aos="fade-up"
                    data-aos-delay="100"
                    style={{ boxShadow: 'rgba(149, 157, 165, 0.12) 0px 8px 24px' }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 flex items-start gap-4 transition-all duration-300 hover:-translate-y-1 group"
                  >
                    <div
                      style={{ backgroundColor: 'rgb(6 60 163)' }}
                      className="w-12 h-12 rounded-full text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-xs"
                    >
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#031c3f] block">
                        Call & WhatsApp
                      </span>
                      {contact.phone && (
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                            className="text-[15px] font-bold text-[#031c3f] hover:text-[#e31e24] transition-colors"
                          >
                            {contact.phone}
                          </a>
                          {/* WhatsApp Integration for Primary Number */}
                          <a
                            href={`https://wa.me/${contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hello JRS International School, I would like to enquire about admissions.')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Chat on WhatsApp"
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366] hover:text-white transition-all shadow-2xs"
                          >
                            <FaWhatsapp className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      )}
                      {contact.phone_2 && (
                        <div>
                          <a
                            href={`tel:${contact.phone_2.replace(/[^\d+]/g, '')}`}
                            className="text-[14px] text-slate-700 hover:text-[#e31e24] transition-colors block"
                          >
                            {contact.phone_2}
                          </a>
                        </div>
                      )}
                      <p className="text-xs text-slate-500 pt-0.5">
                        Mon – Sat: 8:30 AM to 5:00 PM
                      </p>
                    </div>
                  </div>
                )}

                {/* 3. Email Card */}
                {contact.email && (
                  <div
                    data-aos="fade-up"
                    data-aos-delay="200"
                    style={{ boxShadow: 'rgba(149, 157, 165, 0.12) 0px 8px 24px' }}
                    className="bg-white rounded-2xl p-6 border border-slate-100 flex items-start gap-4 transition-all duration-300 hover:-translate-y-1 group"
                  >
                    <div
                      style={{ backgroundColor: 'rgb(6 60 163)' }}
                      className="w-12 h-12 rounded-full text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-xs"
                    >
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#031c3f] block mb-1">
                        Email Inquiries
                      </span>
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-[14px] font-semibold text-[#031c3f] hover:text-[#e31e24] transition-colors break-all block"
                      >
                        {contact.email}
                      </a>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                        For admissions, partnerships, and general questions.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 4. Form & Map Section */}
        <section id="contact-form" className="py-10 sm:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

              {/* Left Column: Contact Form (5 cols) */}
              <div className="lg:col-span-5" data-aos="fade-right">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                      <span
                        style={{ fontSize: '13px', lineHeight: '23px' }}
                        className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
                      >
                        ONLINE INQUIRY
                      </span>
                      <span className="w-8 h-[2px] bg-[#031c3f]" />
                    </div>
                    <h2
                      style={{ lineHeight: '42px' }}
                      className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#031c3f] tracking-tight leading-[42px]"
                    >
                      Send Us a <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Message</span>
                    </h2>
                    <p className="text-[#111] text-sm sm:text-[15px] mt-2 leading-relaxed">
                      Fill in your details and our admissions counselor will get back to you within 24 hours.
                    </p>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {submitted && (
                      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-3 animate-fade-in">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-bold text-emerald-900">
                              Message Received!
                            </h3>
                            <p className="text-xs sm:text-sm text-emerald-700 mt-0.5">
                              {submitSuccessMessage ||
                                'Thank you for contacting JRS International School. Our team will reach out to you shortly.'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false)
                            setSubmitError(null)
                            setSubmitSuccessMessage('')
                            setFormData({
                              parentName: '',
                              phone: '',
                              email: '',
                              grade: '',
                              message: '',
                            })
                          }}
                          className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950 shrink-0"
                        >
                          Send another
                        </button>
                      </div>
                    )}
                    {submitError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                        <span>{submitError}</span>
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="parentName"
                        className="text-xs sm:text-[13px] font-bold text-[#111] uppercase tracking-wider"
                      >
                        Parent / Guardian Name *
                      </Label>
                      <Input
                        id="parentName"
                        type="text"
                        required
                        placeholder="e.g. Ramesh Reddy"
                        value={formData.parentName}
                        onChange={(e) => updateField('parentName', e.target.value)}
                        className="h-12 sm:h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-sm sm:text-[15px] focus-visible:ring-1 focus-visible:ring-red-500 focus-visible:border-red-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="phone"
                          className="text-xs sm:text-[13px] font-bold text-[#111] uppercase tracking-wider"
                        >
                          Phone Number *
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={formData.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          className="h-12 sm:h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-sm sm:text-[15px] focus-visible:ring-1 focus-visible:ring-red-500 focus-visible:border-red-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="grade"
                          className="text-xs sm:text-[13px] font-bold text-[#111] uppercase tracking-wider"
                        >
                          Grade of Child
                        </Label>
                        <Select
                          id="grade"
                          value={formData.grade}
                          disabled={isGradesLoading}
                          onChange={(e) => updateField('grade', e.target.value)}
                          className="h-12 sm:h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-sm sm:text-[15px] focus-visible:ring-1 focus-visible:ring-red-500 focus-visible:border-red-500 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <option value="">
                            {isGradesLoading
                              ? 'Loading grades...'
                              : gradesError
                              ? 'Select Grade (Grades unavailable)'
                              : 'Select Grade'}
                          </option>
                          {grades.map((gradeOption) => (
                            <option key={gradeOption} value={gradeOption}>
                              {gradeOption}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="email"
                        className="text-xs sm:text-[13px] font-bold text-[#111] uppercase tracking-wider"
                      >
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="e.g. name@example.com"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        className="h-12 sm:h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-sm sm:text-[15px] focus-visible:ring-1 focus-visible:ring-red-500 focus-visible:border-red-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="message"
                        className="text-xs sm:text-[13px] font-bold text-[#111] uppercase tracking-wider"
                      >
                        Your Query or Message *
                      </Label>
                      <Textarea
                        id="message"
                        required
                        rows={4}
                        placeholder="Tell us what you'd like to know about JRS..."
                        value={formData.message}
                        onChange={(e) => updateField('message', e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white p-4 text-sm sm:text-[15px] focus-visible:ring-1 focus-visible:ring-red-500 focus-visible:border-red-500 min-h-[110px]"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant={submitted ? 'default' : 'red'}
                      size="lg"
                      disabled={isSubmitting || submitted}
                      className={`w-full rounded-full text-sm sm:text-base font-semibold transition-all ${
                        submitted
                          ? 'bg-emerald-600 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 disabled:opacity-100'
                          : 'shadow-md shadow-red-500/20'
                      }`}
                    >
                      {isSubmitting ? (
                        <span>Sending message...</span>
                      ) : submitted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                          <span>Submitted</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Inquiry</span>
                          <Send className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              </div>

              {/* Right Column: Interactive Map & Location Guidance (7 cols) */}
              <div id="campus-map" className="lg:col-span-7 space-y-6" data-aos="fade-left">
                {/* Map Card */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden flex flex-col">
                  {/* Map Header */}
                  <div className="p-5 sm:p-6 bg-gradient-to-r from-[#031c3f] to-[#0a2559] text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                        <Navigation className="w-5 h-5 text-[#f59e0b]" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold">
                          JRS International School Campus
                        </h3>
                        <p className="text-xs text-slate-200">
                          {contact?.address || 'Narapally, Near Uppal Depot, Hyderabad'}
                        </p>
                      </div>
                    </div>

                    <a
                      href={contact?.map_link || 'https://maps.google.com/?q=JRS+International+School+Narapally+Hyderabad'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#031c3f] bg-white hover:bg-slate-100 transition-colors shadow-sm"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Google Maps iFrame */}
                  <div className="w-full h-[400px] sm:h-[480px] bg-slate-100 relative">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3009.007807061472!2d78.64582367390636!3d17.406331902261698!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb99d739fb75a1%3A0xb3a2624674fea4ab!2sJRS%20International%20School%20-%20Narapally%2C%20Hyderabad!5e1!3m2!1sen!2sin!4v1790770247998!5m2!1sen!2sin"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={true}
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      title="JRS International School Campus Location - Narapally, Hyderabad"
                      className="w-full h-full"
                    />
                  </div>

                  {/* Directions Footer Tip */}
                  <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-start gap-3 text-xs sm:text-sm text-[#111]">
                    <Building className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-semibold text-slate-900">Landmark:</strong> Conveniently accessible from the Hyderabad-Warangal Highway (NH 163), close to Uppal Depot and major residential zones of East Hyderabad.
                    </span>
                  </div>
                </div>

                {/* Official Social Media Channels */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-[#031c3f]">Connect on Social Media</h4>
                    <p className="text-xs text-[#111] mt-0.5">Stay updated with everyday student activities, news & campus life</p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {/* Facebook */}
                    {contact?.facebook_url && (
                      <a
                        href={contact.facebook_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Facebook"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-[#1877f2] text-[#111] hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                      </a>
                    )}

                    {/* Instagram */}
                    {contact?.instagram_url && (
                      <a
                        href={contact.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] text-[#111] hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                        </svg>
                      </a>
                    )}

                    {/* Twitter / X */}
                    {contact?.twitter_url && (
                      <a
                        href={contact.twitter_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="X (Twitter)"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-black text-[#111] hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </a>
                    )}

                    {/* YouTube */}
                    {contact?.youtube_url && (
                      <a
                        href={contact.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="YouTube"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-[#ff0000] text-[#111] hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                        </svg>
                      </a>
                    )}

                    {/* LinkedIn */}
                    {contact?.linkedin_url && (
                      <a
                        href={contact.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-[#0a66c2] text-[#111] hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 5. Footer */}
      <Footer />
    </div>
  )
}
