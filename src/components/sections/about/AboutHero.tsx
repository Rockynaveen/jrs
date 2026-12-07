'use client'

import React from 'react'
import PageHero from '@/components/common/PageHero'
import AboutStats from './AboutStats'

export default function AboutHero() {
  return (
    <PageHero
      bannerSlug="about"
      className="!h-[80vh] !min-h-[70vh] !h-[70dvh] !min-h-[70dvh]"
      renderChildren={(banner, isLoading) => (
        <AboutStats stats={banner?.stats} isLoading={isLoading} />
      )}
    />
  )
}
