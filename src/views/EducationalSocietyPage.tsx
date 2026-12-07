'use client'

import React, { useEffect } from 'react'
import AOS from 'aos'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import AboutManagingCommittee from '@/components/sections/about/AboutManagingCommittee'

export default function EducationalSocietyPage() {
  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 antialiased selection:bg-red-500 selection:text-white">
      {/* 1. Navbar */}
      <Navbar activePage="educational-society" />

      <main className="flex-1">
        {/* 2. Hero Banner */}
        <PageHero bannerSlug="educational-society" />

        {/* 3. Managing Committee Section */}
        <AboutManagingCommittee />
      </main>

      {/* 4. Footer */}
      <Footer />
    </div>
  )
}
