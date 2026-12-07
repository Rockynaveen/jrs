'use client'

import React from 'react'
import PageHero from '@/components/common/PageHero'

export default function AcademicsHero() {
  return (
    <PageHero
      bannerSlug="academics"
      titleStyle={{ lineHeight: '52px' }}
      titleClassName="leading-[52px] sm:leading-[52px] lg:leading-[52px]"
    />
  )
}
