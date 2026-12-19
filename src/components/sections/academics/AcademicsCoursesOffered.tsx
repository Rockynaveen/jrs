'use client'

import React from 'react'
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Award,
} from 'lucide-react'
import SchoolImage from '@/components/common/SchoolImage'

interface ClassStage {
  name: string
  grades: string
  image: string
}

interface IntermediateStream {
  code: string
  subjects: string
  track: string
  image: string
}

const CLASS_STAGES: ClassStage[] = [
  {
    name: 'Pre-Primary',
    grades: 'Nursery, PP1, PP2',
    image: '/images/pre-primary-learning.jpg',
  },
  {
    name: 'Primary',
    grades: 'Classes 1-5',
    image: '/images/primary-school-study.jpg',
  },
  {
    name: 'Middle',
    grades: 'Classes 6-8',
    image: '/images/middle-school-students.jpg',
  },
  {
    name: 'Secondary',
    grades: 'Classes 9-10',
    image: '/images/classrooms/1.png',
  },
  {
    name: 'Intermediate',
    grades: 'Classes 11-12',
    image: '/images/classrooms/3.png',
  },
]

const INTERMEDIATE_STREAMS: IntermediateStream[] = [
  {
    code: 'MPC',
    subjects: 'Mathematics, Physics, Chemistry',
    track: 'Engineering & Pure Sciences',
    image: '/images/secondary-school-classroom.jpg',
  },
  {
    code: 'BiPC',
    subjects: 'Biology, Physics, Chemistry',
    track: 'Medical & Life Sciences',
    image: '/images/science-lab.jpg',
  },
  {
    code: 'MBiPC',
    subjects: 'Mathematics, Biology, Physics, Chemistry',
    track: 'Dual STEM Foundation',
    image: '/images/facilities/cognospace.jpg',
  },
  {
    code: 'CEC',
    subjects: 'Commerce, Economics, Civics',
    track: 'Business & Public Policy',
    image: '/images/facilities/library.jpg',
  },
  {
    code: 'MEC',
    subjects: 'Mathematics, Economics, Commerce',
    track: 'Finance & Quantitative Studies',
    image: '/images/facilities/smart-classroom.jpg',
  },
]

function CardBackground({
  src,
  alt,
  fallbackText,
}: {
  src: string
  alt: string
  fallbackText: string
}) {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <SchoolImage
        src={src}
        alt={alt}
        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
        fallbackText={fallbackText}
        fallbackBg="from-[#031c3f] to-[#0a2559]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#031c3f]/95 via-[#031c3f]/82 to-[#031c3f]/65 group-hover:from-[#031c3f]/90 group-hover:via-[#031c3f]/75 group-hover:to-[#031c3f]/55 transition-colors duration-300" />
    </div>
  )
}

export default function AcademicsCoursesOffered() {
  return (
    <section
      id="courses-offered"
      className="py-12 sm:py-16 bg-slate-50/70 overflow-hidden scroll-mt-24 border-b border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Philosophy Header */}
        <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12" data-aos="fade-up">
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="w-8 h-[2px] bg-[#031c3f]" />
            <span
              style={{ fontSize: '13px', lineHeight: '23px' }}
              className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#031c3f]"
            >
              CURRICULUM &amp; STREAMS
            </span>
            <span className="w-8 h-[2px] bg-[#031c3f]" />
          </div>

          <h2
            style={{ lineHeight: '50px' }}
            className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#031c3f] tracking-tight leading-[50px]"
          >
            Courses <span className="text-[#e31e24]" style={{ lineHeight: 'inherit' }}>Offered</span>
          </h2>
        </div>

        {/* Main Showcase Card */}
        <div
          className="rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_12px_40px_rgba(3,28,63,0.08)]"
          data-aos="fade-up"
        >
          {/* Top Deep Navy Courses Band */}
          <div className="relative bg-gradient-to-br from-[#031c3f] via-[#072756] to-[#031531] text-white p-6 sm:p-8 lg:p-10 overflow-hidden">
            {/* Subtle decorative glow accents */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#facc15]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-400/10 blur-3xl" />

            {/* Header Row with Twin Accent Bar & IIT / JEE NEET Foundation Seal */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-white/15">
              <div className="flex items-start gap-4">
                {/* Twin Gold & Blue Vertical Accent Bars */}
                <div className="flex items-stretch gap-1.5 pt-1 shrink-0" aria-hidden="true">
                  <span className="w-1.5 h-12 sm:h-14 rounded-full bg-[#facc15]" />
                  <span className="w-1.5 h-12 sm:h-14 rounded-full bg-[#38bdf8]" />
                </div>

                <div>
                  <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#facc15]">
                    Courses Offered
                  </div>
                  <p className="text-slate-200 text-sm sm:text-base mt-1.5 max-w-xl">
                    Every child explores, questions, creates and grows at their own pace.
                  </p>
                </div>
              </div>

              {/* IIT / JEE | NEET Foundation Medallion Badge */}
              <div className="shrink-0 self-start md:self-center">
                <div className="inline-flex items-center gap-3.5 rounded-2xl md:rounded-full bg-gradient-to-br from-[#fde047] via-[#facc15] to-[#f59e0b] text-[#031c3f] px-5 py-3 shadow-[0_10px_30px_rgba(250,204,21,0.3)] border border-yellow-200/80">
                  <div className="w-10 h-10 rounded-full bg-[#031c3f] text-[#facc15] flex items-center justify-center shrink-0 shadow-inner">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="leading-tight">
                    <div className="text-xs sm:text-sm font-extrabold tracking-wide text-[#e31e24]">
                      IIT / JEE &amp; NEET
                    </div>
                    <div className="text-xs sm:text-[13px] font-bold text-[#031c3f] flex items-center gap-1 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#031c3f]" />
                      <span>Foundation Programme</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2-Column Structured Grid: CLASSES | INTERMEDIATE STREAMS */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8">
              {/* Left Column: CLASSES */}
              <div className="lg:col-span-5">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#facc15]">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                      CLASSES
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-slate-200 border border-white/10">
                    Nursery – Grade 12
                  </span>
                </div>

                <div className="space-y-2.5">
                  {CLASS_STAGES.map((stage, idx) => (
                    <div
                      key={stage.name}
                      className="group relative overflow-hidden rounded-xl border border-white/15 hover:border-[#facc15]/50 px-4 py-3.5 transition-all duration-300"
                    >
                      <CardBackground
                        src={stage.image}
                        alt={`${stage.name} - ${stage.grades}`}
                        fallbackText={stage.name}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-bold text-slate-200/90 w-5">
                            0{idx + 1}
                          </span>
                          <span className="text-sm sm:text-[15px] font-bold text-[#facc15] drop-shadow-xs">
                            {stage.name}
                          </span>
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-white bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full border border-white/15 whitespace-nowrap">
                          {stage.grades}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vertical Divider on Desktop */}
              <div className="hidden lg:flex lg:col-span-1 justify-center" aria-hidden="true">
                <div className="flex gap-1.5 h-full py-2">
                  <span className="w-[1px] h-full bg-white/20" />
                  <span className="w-[1px] h-full bg-white/10" />
                </div>
              </div>

              {/* Right Column: INTERMEDIATE STREAMS */}
              <div className="lg:col-span-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#facc15]">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <span className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                      INTERMEDIATE STREAMS
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#e31e24]/25 text-amber-200 border border-[#e31e24]/40">
                    Classes 11-12
                  </span>
                </div>

                <div className="space-y-2.5">
                  {INTERMEDIATE_STREAMS.map((stream) => (
                    <div
                      key={stream.code}
                      className="group relative overflow-hidden rounded-xl border border-white/15 hover:border-[#facc15]/50 px-4 py-3.5 transition-all duration-300"
                    >
                      <CardBackground
                        src={stream.image}
                        alt={`${stream.code} - ${stream.subjects}`}
                        fallbackText={stream.code}
                      />

                      {/* Foreground Stream Content */}
                      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="inline-flex items-center justify-center min-w-[68px] px-2.5 py-1 rounded-lg bg-[#facc15] text-[#031c3f] text-xs sm:text-sm font-extrabold tracking-wide shadow-sm">
                            {stream.code}
                          </span>
                          <span className="sm:hidden text-[11px] font-medium text-slate-200">
                            {stream.track}
                          </span>
                        </div>

                        <div className="sm:text-right">
                          <div className="text-xs sm:text-sm font-semibold text-white drop-shadow-xs">
                            {stream.subjects}
                          </div>
                          <div className="hidden sm:block text-[11px] text-slate-200 mt-0.5">
                            {stream.track}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
