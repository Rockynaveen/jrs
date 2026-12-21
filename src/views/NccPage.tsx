'use client'

import React, { useEffect, useState } from 'react'
import AOS from 'aos'
import {
  Users,
  Dumbbell,
  ShieldCheck,
  Target,
  Activity,
  Mountain,
  Medal,
  Leaf,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import SchoolImage from '@/components/common/SchoolImage'
import Footer from '@/components/layout/Footer'

const WING_PILLARS = [
  {
    icon: Users,
    label: 'Leadership Development',
  },
  {
    icon: Dumbbell,
    label: 'Physical Fitness',
  },
  {
    icon: ShieldCheck,
    label: 'Nation Building & Civic Responsibility',
  },
]

const TRAINING_HIGHLIGHTS = [
  {
    icon: Target,
    title: 'Drill & Parade Training',
    image: '/images/ncc/ncc-1.jpg',
    imagePosition: 'object-[center_20%]',
  },
  {
    icon: Activity,
    title: 'Physical Endurance',
    image: '/images/ncc/ncc-2.jpg',
    imagePosition: 'object-[center_20%]',
  },
  {
    icon: Mountain,
    title: 'Obstacle Training',
    image: '/images/ncc/ncc-4.jpg',
    imagePosition: 'object-[center_18%]',
  },
  {
    icon: Users,
    title: 'Teamwork & Discipline',
    image: '/images/ncc/ncc-3.jpg',
    imagePosition: 'object-[center_20%]',
  },
  {
    icon: Medal,
    title: 'Leadership Activities',
    image: '/images/ncc/ncc-5.jpg',
    imagePosition: 'object-[center_20%]',
  },
  {
    icon: Leaf,
    title: 'Social Service & Community Work',
    image: '/images/ncc/ncc-1.jpg',
    imagePosition: 'object-top',
  },
]

const NCC_ACTIVITIES: {
  src: string
  alt: string
  title: string
  imagePosition?: string
}[] = [
  {
    src: '/images/ncc/ncc-1.jpg',
    alt: 'NCC cadets marching in disciplined parade formation across the campus courtyard',
    title: 'Ceremonial March Past',
    imagePosition: 'object-[center_20%]',
  },
  {
    src: '/images/ncc/ncc-2.jpg',
    alt: 'NCC cadets marching in synchronized uniform formation',
    title: 'Parade Synchrony & Discipline',
    imagePosition: 'object-[center_20%]',
  },
  {
    src: '/images/ncc/ncc-3.jpg',
    alt: 'Line of NCC cadets performing disciplined salute drill',
    title: 'Salute Drill & Cadet Leadership',
    imagePosition: 'object-[center_20%]',
  },
  {
    src: '/images/ncc/ncc-4.jpg',
    alt: 'NCC cadets standing at attention during guard of honour inspection',
    title: 'Guard of Honour & Inspection',
    imagePosition: 'object-[center_18%]',
  },
  {
    src: '/images/ncc/ncc-5.jpg',
    alt: 'NCC cadet performing a formal salute in ceremonial uniform',
    title: 'Cadet Oath & Salutation',
    imagePosition: 'object-[center_20%]',
  },
]

export default function NccPage() {
  const [startOffset, setStartOffset] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % NCC_ACTIVITIES.length))
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + NCC_ACTIVITIES.length) % NCC_ACTIVITIES.length
        )
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [lightboxIndex])

  const orderedActivities = NCC_ACTIVITIES.slice(0, 4).map((_, i) => {
    const realIndex = (i + startOffset) % NCC_ACTIVITIES.length
    return { ...NCC_ACTIVITIES[realIndex], realIndex }
  })

  const activePhoto = lightboxIndex !== null ? NCC_ACTIVITIES[lightboxIndex] : null

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-red-500 selection:text-white">
      <Navbar activePage="ncc" />

      <main className="flex-1">
        {/* Existing Site Hero Section */}
        <PageHero
          title="National Cadet"
          titleHighlight="Corps"
          breadcrumb="Beyond Classroom > NCC"
          parentBreadcrumb={{ label: 'Beyond Classroom', href: '/beyond' }}
          imageSrc="/images/ncc/ncc-3.jpg"
          imageAlt="JRS International School NCC Training"
          imagePosition="object-cover object-[center_25%]"
          cornerBadge={
            <div
              className="absolute z-20 bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:bottom-8 sm:right-8 lg:right-14 max-w-[calc(100%-2rem)]"
              data-aos="fade-left"
            >
              <div className="relative bg-gradient-to-r from-[#9e0b1a] via-[#bc1223] to-[#940917] border-2 border-white rounded-xl sm:rounded-2xl -skew-x-[10deg] px-4 sm:px-6 py-2 sm:py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)]">
                <div className="skew-x-[10deg] flex items-center gap-2.5 sm:gap-3.5">
                  {/* Yellow Megaphone Icon with Sound Waves */}
                  <svg
                    viewBox="0 0 48 48"
                    className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 -rotate-12 drop-shadow-xs"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M32 10L16 18H10C8.343 18 7 19.343 7 21V26C7 27.657 8.343 29 10 29H12L14 36.8C14.3 38 15.35 38.85 16.58 38.85H18.1C19.45 38.85 20.42 37.55 20.02 36.25L18.2 29L32 36V10Z"
                      fill="#facc15"
                    />
                    <rect x="33.5" y="12.5" width="3" height="21" rx="1.5" fill="#fde047" />
                    <path d="M39 16L43 13.5" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M40 23H44.5" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M39 30L43 32.5" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>

                  <div className="text-center leading-tight whitespace-nowrap">
                    <span className="block text-white font-semibold text-xs sm:text-sm md:text-[15px] tracking-wide">
                      Starting from this Year
                    </span>
                    <span className="block text-[#facc15] font-extrabold text-base sm:text-lg md:text-[22px] tracking-wide mt-0.5">
                      (2026 - 2027)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          }
        />

        {/* 1. About Our NCC Wing */}
        <section className="py-12 sm:py-16 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Rounded Photo */}
              <div className="lg:col-span-6" data-aos="fade-right">
                <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200/80 bg-slate-100">
                  <div className="aspect-[16/10] w-full">
                    <SchoolImage
                      src="/images/ncc/ncc-1.jpg"
                      alt="JRS International School NCC cadets marching in formation"
                      className="w-full h-full object-cover object-top"
                      fallbackText="About Our NCC Wing"
                      fallbackBg="from-[#031c3f] to-[#0a2559]"
                      priority
                    />
                  </div>
                </div>
              </div>

              {/* Right Content + 3 Circular Pillars */}
              <div className="lg:col-span-6 space-y-5" data-aos="fade-left">
                <div className="flex items-center gap-3">
                  <span className="w-[3px] h-8 bg-[#031c3f] rounded-full shrink-0" />
                  <div
                    role="heading"
                    aria-level={2}
                    className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#031c3f] tracking-tight"
                  >
                    About Our <span className="text-[#e31e24]">NCC Wing</span>
                  </div>
                </div>

                <p className="text-sm sm:text-[15px] text-[#111] leading-relaxed">
                  From this year, we are going to start the NCC training (2026-2027). At JRS International School, the NCC wing provides structured training to develop disciplined, confident and responsible citizens equipped with leadership and life skills.
                </p>

                <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-2">
                  {WING_PILLARS.map((pillar) => {
                    const IconComp = pillar.icon
                    return (
                      <div key={pillar.label} className="flex flex-col items-center text-center">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#fce7ea] text-[#e31e24] flex items-center justify-center shadow-xs mb-2.5">
                          <IconComp className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
                        </div>
                        <span className="text-xs sm:text-[13px] font-semibold text-[#031c3f] leading-snug">
                          {pillar.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Training Highlights */}
        <section className="py-2 sm:py-4 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#eaf1fb] via-[#f4f7fc] to-[#e7effa] border border-white/80 shadow-[0_12px_36px_rgba(3,28,63,0.06)] px-5 sm:px-8 lg:px-10 py-8 sm:py-10"
              data-aos="fade-up"
            >
              {/* Soft Ambient Blobs for Glassmorphism Depth */}
              <div className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#031c3f]/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -right-12 w-64 h-64 rounded-full bg-[#e31e24]/10 blur-3xl" />

              <div className="relative z-10 flex items-center justify-center gap-3 mb-7 sm:mb-8">
                <span className="w-8 sm:w-12 h-[1.5px] bg-slate-300" />
                <div
                  role="heading"
                  aria-level={2}
                  className="text-2xl sm:text-3xl font-bold text-[#031c3f] tracking-tight text-center"
                >
                  Training <span className="text-[#e31e24]">Highlights</span>
                </div>
                <span className="w-8 sm:w-12 h-[1.5px] bg-slate-300" />
              </div>

              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
                {TRAINING_HIGHLIGHTS.map((item) => {
                  const IconComp = item.icon
                  return (
                    <div
                      key={item.title}
                      tabIndex={0}
                      className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-md border border-white/85 ring-1 ring-inset ring-white/70 shadow-[0_8px_24px_rgba(3,28,63,0.06)] hover:shadow-xl hover:border-white/50 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#e31e24]/40 transition-all duration-300 p-4 sm:p-5 flex flex-col items-center text-center justify-center min-h-[144px] cursor-pointer"
                    >
                      {/* Hover / Focus Image Reveal Layer */}
                      <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <SchoolImage
                          src={item.image}
                          alt={item.title}
                          className={`w-full h-full object-cover ${item.imagePosition} scale-105 group-hover:scale-110 group-focus:scale-110 transition-transform duration-500`}
                          fallbackText={item.title}
                          fallbackBg="from-[#031c3f] to-[#0a2559]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#031c3f]/85 via-[#031c3f]/55 to-[#031c3f]/35" />
                      </div>

                      {/* Glass Card Foreground */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div className="w-11 h-11 rounded-xl bg-[#fce7ea]/85 backdrop-blur-xs border border-[#e31e24]/15 text-[#e31e24] group-hover:bg-white/20 group-hover:backdrop-blur-md group-hover:border-white/40 group-hover:text-white group-focus:bg-white/20 group-focus:border-white/40 group-focus:text-white flex items-center justify-center mb-3 transition-all duration-300 shadow-xs">
                          <IconComp className="w-5 h-5 stroke-[2]" />
                        </div>
                        <span className="text-xs sm:text-[13px] font-semibold text-[#031c3f] group-hover:text-white group-focus:text-white leading-snug transition-colors duration-300 drop-shadow-xs">
                          {item.title}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Glimpses of NCC Activities */}
        <section className="py-10 sm:py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div
                role="heading"
                aria-level={2}
                className="text-2xl sm:text-3xl font-bold text-[#031c3f] tracking-tight"
              >
                Glimpses of <span className="text-[#e31e24]">NCC Activities</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setStartOffset(
                      (prev) => (prev - 1 + NCC_ACTIVITIES.length) % NCC_ACTIVITIES.length
                    )
                  }
                  aria-label="Previous NCC activity photo"
                  className="w-8 h-8 rounded-full border border-slate-300 bg-white hover:bg-[#031c3f] hover:text-white hover:border-[#031c3f] text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStartOffset((prev) => (prev + 1) % NCC_ACTIVITIES.length)
                  }
                  aria-label="Next NCC activity photo"
                  className="w-8 h-8 rounded-full border border-slate-300 bg-white hover:bg-[#031c3f] hover:text-white hover:border-[#031c3f] text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {orderedActivities.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setLightboxIndex(item.realIndex)}
                  className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-900 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer"
                >
                  <SchoolImage
                    src={item.src}
                    alt={item.alt}
                    className={`w-full h-full object-cover ${item.imagePosition || 'object-center'} group-hover:scale-105 transition-transform duration-700`}
                    fallbackText={item.title}
                    fallbackBg="from-[#031c3f] to-[#0a2559]"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div
            className="relative max-w-4xl w-full bg-[#031c3f] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="px-5 py-4 text-white flex items-center justify-between gap-4">
              <div>
                <div className="text-sm sm:text-base font-bold">{activePhoto.title}</div>
                <p className="text-xs sm:text-sm text-slate-200 mt-0.5">{activePhoto.alt}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev - 1 + NCC_ACTIVITIES.length) % NCC_ACTIVITIES.length
                    )
                  }
                  aria-label="Previous photo"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev + 1) % NCC_ACTIVITIES.length
                    )
                  }
                  aria-label="Next photo"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
