'use client'

import React from 'react'
import PageHero from '@/components/common/PageHero'
import AboutStats from './AboutStats'

export default function AboutHero() {
  return (
    <PageHero
      bannerSlug="about"
      className="!h-auto !min-h-[460px] sm:!h-[70dvh] sm:!min-h-[70dvh]"
      renderChildren={(banner, isLoading) => (
        <AboutStats stats={banner?.stats} isLoading={isLoading} />
      )}
    />
  )
}
