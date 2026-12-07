'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { getHomeBanner } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { HomeBannerData } from '@/types/home.types'

export default function ProgrammesBanner() {
  const [banner, setBanner] = useState<HomeBannerData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let isMounted = true

    const fetchBanner = async () => {
      try {
        const response = await getHomeBanner()
        if (
          isMounted &&
          response?.success &&
          (response.data?.image_full_url || response.data?.image_path)
        ) {
          setBanner(response.data)
        }
      } catch (error) {
        console.error('Failed to load home banner:', error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchBanner()

    return () => {
      isMounted = false
    }
  }, [])

  const bannerImageUrl = useMemo(() => {
    const rawPath = banner?.image_full_url || banner?.image_path
    const resolved = resolveBackendImageUrl(rawPath, API_BASE_URL, '')
    return resolved || null
  }, [banner])

  if (isLoading || !bannerImageUrl || hasError) {
    return null
  }

  return (
    <section className="py-6 sm:py-8 bg-white overflow-hidden" aria-label="Academic Programmes Announcement Banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/admissions"
          data-aos="fade-up"
          className="group relative block w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-slate-300 bg-white shadow-none transition-all duration-300 active:scale-[0.995] cursor-pointer"
          title="Click to Enquire for Admissions - IIT, JEE, NEET, Olympiad & XI-XII"
          aria-label="IIT JEE NEET Olympiad and Classes XI & XII Programmes - Click to apply for admissions"
        >
          {/* Banner Graphic - Clean and completely shadow-free */}
          <div className="relative w-full overflow-hidden">
            <img
              src={bannerImageUrl}
              alt="JRS International School - Academic Programmes Banner"
              className="w-full h-auto object-cover object-center group-hover:opacity-95 transition-opacity duration-300 block"
              loading="lazy"
              onError={() => setHasError(true)}
            />
          </div>
        </Link>
      </div>
    </section>
  )
}
