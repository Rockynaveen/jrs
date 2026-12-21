'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import AOS from 'aos'
import { getBreadcrumbBannerBySlug } from '@/services/home.service'
import { API_BASE_URL } from '@/lib/axios'
import { resolveBackendImageUrl } from '@/lib/utils'
import type { BreadcrumbBannerItem } from '@/types/home.types'

export interface PageHeroButton {
  text: string
  href?: string
  onClick?: () => void
  icon?: 'arrow' | 'play' | 'phone'
}

export interface PageHeroProps {
  bannerSlug?: string
  breadcrumb?: string
  parentBreadcrumb?: {
    label: string
    href: string
  }
  title?: string
  titleHighlight?: string
  fallbackTitle?: string
  fallbackTitleHighlight?: string
  fallbackBreadcrumb?: string
  subtitle?: string
  description?: string
  imageSrc?: string
  imageAlt?: string
  imagePosition?: string
  overlayType?: 'default' | 'logo-blue' | 'cinematic'
  showDecorativeSwoosh?: boolean
  primaryButton?: PageHeroButton
  secondaryButton?: PageHeroButton
  rightElement?: React.ReactNode
  titleClassName?: string
  titleStyle?: React.CSSProperties
  descriptionClassName?: string
  descriptionStyle?: React.CSSProperties
  className?: string
  cornerBadge?: React.ReactNode
  children?: React.ReactNode
  renderChildren?: (banner: BreadcrumbBannerItem | null, isLoading: boolean) => React.ReactNode
}

export default function PageHero({
  bannerSlug,
  breadcrumb,
  parentBreadcrumb,
  title,
  titleHighlight,
  fallbackTitle,
  fallbackTitleHighlight,
  fallbackBreadcrumb,
  imageSrc,
  imageAlt,
  imagePosition,
  showDecorativeSwoosh = true,
  rightElement,
  className,
  titleClassName,
  titleStyle,
  cornerBadge,
  children,
  renderChildren,
}: PageHeroProps) {
  const [banner, setBanner] = useState<BreadcrumbBannerItem | null>(null)
  const [isBannerLoading, setIsBannerLoading] = useState<boolean>(Boolean(bannerSlug))
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (!bannerSlug) {
      setIsBannerLoading(false)
      return
    }

    let isMounted = true
    setIsBannerLoading(true)
    setImgError(false)

    getBreadcrumbBannerBySlug(bannerSlug)
      .then((matched) => {
        if (!isMounted) return
        setBanner(matched)
        if (matched) {
          AOS.refresh()
        }
      })
      .catch((err) => {
        console.warn(`Failed to load breadcrumb banner for "${bannerSlug}":`, err)
        if (isMounted) setBanner(null)
      })
      .finally(() => {
        if (isMounted) {
          setIsBannerLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [bannerSlug])

  const resolvedTitle = title ?? banner?.title ?? (isBannerLoading ? '' : fallbackTitle ?? '')
  const resolvedHighlight =
    titleHighlight ?? banner?.highlighted_title ?? (isBannerLoading ? '' : fallbackTitleHighlight ?? '')
  const resolvedImageUrl = useMemo(() => {
    const raw = imageSrc?.trim()
    if (raw) {
      if (raw.startsWith('/') || raw.startsWith('http://') || raw.startsWith('https://')) {
        return raw
      }
      return resolveBackendImageUrl(raw, API_BASE_URL, '')
    }
    return resolveBackendImageUrl(banner?.background_image, API_BASE_URL, '')
  }, [imageSrc, banner?.background_image])

  useEffect(() => {
    setImgError(false)
  }, [resolvedImageUrl])

  const resolvedAlt =
    imageAlt || banner?.page_name || `${resolvedTitle} ${resolvedHighlight}`.trim() || 'JRS International School'

  // Parse breadcrumb strings that may include "Home > Parent > Current"
  const breadcrumbSegments = useMemo(() => {
    const raw = (
      breadcrumb ??
      banner?.breadcrumb_title ??
      banner?.page_name ??
      (isBannerLoading ? '' : fallbackBreadcrumb ?? '')
    ).trim()
    if (!raw) return []

    const parts = raw
      .split('>')
      .map((part) => part.trim())
      .filter(Boolean)

    if (parts.length > 0 && parts[0].toLowerCase() === 'home') {
      parts.shift()
    }
    return parts
  }, [breadcrumb, banner?.breadcrumb_title, banner?.page_name, isBannerLoading, fallbackBreadcrumb])

  const finalBreadcrumb =
    breadcrumbSegments.length > 0 ? breadcrumbSegments[breadcrumbSegments.length - 1] : ''
  const intermediateBreadcrumbs =
    breadcrumbSegments.length > 1 ? breadcrumbSegments.slice(0, -1) : []

  const hasSlotContent = Boolean(children || renderChildren)
  const showSkeleton = Boolean(bannerSlug && isBannerLoading && !resolvedTitle && !finalBreadcrumb)

  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-br from-[#031c3f] via-[#0a2559] to-slate-950 text-white -mt-16 sm:-mt-20 md:-mt-[122px] pt-16 sm:pt-20 md:pt-[122px] h-[70vh] min-h-[70vh] h-[70dvh] min-h-[70dvh] flex flex-col ${
        hasSlotContent ? 'justify-between' : 'justify-center'
      } ${className || ''}`}
    >
      {/* Background Banner Image */}
      <div className="absolute inset-0 z-0">
        {resolvedImageUrl && !imgError && (
          <img
            src={resolvedImageUrl}
            alt={resolvedAlt}
            className={`w-full h-full object-cover ${
              imagePosition || 'object-center sm:object-[center_35%]'
            }`}
            onError={() => setImgError(true)}
          />
        )}

        {/* Lite Black Overlay */}
        <div className="absolute inset-0 bg-black/45 md:bg-black/40 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/35 pointer-events-none" />
      </div>

      {/* Decorative Red Curved Swoosh in Bottom-Right Corner (optional) */}
      {showDecorativeSwoosh && (
        <div className="absolute -bottom-6 -right-6 sm:-bottom-8 sm:-right-8 w-36 sm:w-56 md:w-80 h-36 sm:h-56 md:h-80 pointer-events-none z-10 overflow-hidden opacity-30 sm:opacity-75">
          <svg
            viewBox="0 0 300 300"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M 120 300 C 180 260, 260 210, 300 120 L 300 300 Z"
              fill="#e31e24"
              opacity="0.95"
            />
            <path
              d="M 170 300 C 210 270, 270 230, 300 170 L 300 300 Z"
              fill="#ff3b44"
              opacity="0.85"
            />
          </svg>
        </div>
      )}

      {/* Hero Content Container */}
      <div
        className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex flex-col justify-center ${
          hasSlotContent
            ? 'pt-3 sm:pt-4 md:pt-6 pb-44 sm:pb-32 md:pb-[130px]'
            : 'pt-3 sm:pt-4 md:pt-6 pb-6 sm:pb-8 md:pb-10'
        }`}
      >
        {/* Center: Heading & Breadcrumb */}
        <div
          className="my-auto text-center flex flex-col items-center justify-center max-w-4xl mx-auto w-full py-4 sm:py-6"
          data-aos="fade-up"
        >
          {showSkeleton ? (
            <div className="w-full flex flex-col items-center gap-3 animate-pulse">
              <div className="h-9 sm:h-11 w-64 sm:w-80 bg-white/15 rounded-xl" />
              <div className="h-4 w-40 bg-white/10 rounded-full" />
            </div>
          ) : (
            <>
              {(resolvedTitle || resolvedHighlight) && (
                <h1
                  style={titleStyle}
                  className={`text-2xl sm:text-3xl md:text-[38px] md:leading-[48px] lg:text-[44px] lg:leading-[54px] xl:text-[46px] xl:leading-[56px] font-bold tracking-tight text-white break-words text-center mx-auto ${titleClassName || ''}`}
                >
                  {resolvedTitle}{' '}
                  {resolvedHighlight && (
                    <span className="text-[#f59e0b] font-bold" style={{ lineHeight: 'inherit' }}>
                      {resolvedHighlight}
                    </span>
                  )}
                </h1>
              )}

              {finalBreadcrumb && (
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center justify-center flex-wrap gap-2 text-xs sm:text-sm font-medium text-slate-300 mt-2.5 sm:mt-3.5"
                >
                  <Link href="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                  {parentBreadcrumb &&
                    !intermediateBreadcrumbs.some(
                      (seg) => seg.toLowerCase() === parentBreadcrumb.label.toLowerCase()
                    ) && (
                      <>
                        <span className="text-slate-400 font-normal">›</span>
                        <Link
                          href={parentBreadcrumb.href}
                          className="hover:text-white transition-colors"
                        >
                          {parentBreadcrumb.label}
                        </Link>
                      </>
                    )}
                  {intermediateBreadcrumbs.map((seg) => (
                    <React.Fragment key={seg}>
                      <span className="text-slate-400 font-normal">›</span>
                      <span className="text-slate-300">{seg}</span>
                    </React.Fragment>
                  ))}
                  <span className="text-slate-400 font-normal">›</span>
                  <span className="text-[#f59e0b] font-semibold">{finalBreadcrumb}</span>
                </nav>
              )}
            </>
          )}
        </div>

        {rightElement && (
          <div className="hidden lg:flex justify-end items-center" data-aos="fade-left">
            {rightElement}
          </div>
        )}
      </div>

      {cornerBadge}

      {/* Hero Statistics Bar Slot: Layered inside relative hero section */}
      {renderChildren ? renderChildren(banner, isBannerLoading) : children}
    </section>
  )
}
