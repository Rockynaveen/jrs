'use client'

import React, { useEffect } from 'react'
import AOS from 'aos'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import AboutSchoolManagementCommittee from '@/components/sections/about/AboutSchoolManagementCommittee'

export default function SchoolManagementCommitteePage() {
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
      <Navbar activePage="school-management-committee" />

      <main className="flex-1">
        {/* 2. Hero Banner */}
        <PageHero
          breadcrumb="School Management Committee"
          title="School Management"
          titleHighlight="Committee"
          subtitle="Governing Body & Institutional Leadership"
          description="The School Management Committee (SMC) ensures academic integrity, statutory compliance, student welfare, and continuous institutional growth at JRS International School."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Campus"
        />

        {/* 3. SMC Cards Section */}
        <AboutSchoolManagementCommittee />
      </main>

      {/* 4. Footer */}
      <Footer />
    </div>
  )
}
