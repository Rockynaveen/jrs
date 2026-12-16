'use client'

import React from 'react'
import { Globe } from 'lucide-react'
import { resolveContactSocialLinks } from '@/lib/social'
import type { ContactDetailsData, ContactSocialLink } from '@/types/home.types'

type SocialPlatformKey =
  | 'facebook'
  | 'instagram'
  | 'twitter'
  | 'youtube'
  | 'linkedin'
  | 'whatsapp'
  | 'other'

export type SocialLinksVariant = 'footer' | 'navbar' | 'contact'

function normalizePlatform(item: Pick<ContactSocialLink, 'platform' | 'icon'>): SocialPlatformKey {
  const haystack = `${item.platform || ''} ${item.icon || ''}`.toLowerCase()
  if (haystack.includes('facebook')) return 'facebook'
  if (haystack.includes('instagram')) return 'instagram'
  if (haystack.includes('x-twitter') || haystack.includes('twitter') || /\bx\b/.test(haystack)) {
    return 'twitter'
  }
  if (haystack.includes('youtube')) return 'youtube'
  if (haystack.includes('linkedin')) return 'linkedin'
  if (haystack.includes('whatsapp')) return 'whatsapp'
  return 'other'
}

const HOVER_CLASSES: Record<SocialPlatformKey, string> = {
  facebook: 'hover:bg-[#1877f2]',
  instagram:
    'hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7]',
  twitter: 'hover:bg-black',
  youtube: 'hover:bg-[#ff0000]',
  linkedin: 'hover:bg-[#0a66c2]',
  whatsapp: 'hover:bg-[#25D366]',
  other: 'hover:bg-[#e31e24]',
}

function SocialPlatformIcon({
  platformKey,
  icon,
  sizeClass,
}: {
  platformKey: SocialPlatformKey
  icon?: string | null
  sizeClass: string
}) {
  switch (platformKey) {
    case 'facebook':
      return (
        <svg className={`${sizeClass} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg className={`${sizeClass} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      )
    case 'twitter':
      return (
        <svg className={`${sizeClass} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg className={`${sizeClass} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg className={`${sizeClass} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      )
    case 'whatsapp':
      return (
        <svg className={`${sizeClass} fill-current`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.507 14.307l-.009.075c-.301-.15-1.777-.878-2.052-.978-.276-.1-.476-.15-.676.15-.2.3-.776.978-.952 1.178-.175.2-.351.225-.651.075s-1.268-.468-2.416-1.492c-.894-.798-1.497-1.783-1.673-2.083-.175-.3-.019-.462.131-.611.136-.134.301-.35.451-.525.15-.175.2-.3.301-.5.1-.2.05-.375-.025-.525s-.676-1.63-.927-2.234c-.244-.588-.492-.508-.676-.517l-.576-.01c-.2 0-.526.075-.802.375-.276.3-1.053 1.03-1.053 2.513s1.078 2.915 1.228 3.116c.15.2 2.122 3.24 5.141 4.544 3.019 1.304 3.019.869 3.57.819.551-.05 1.777-.726 2.028-1.428.25-.701.25-1.303.175-1.428-.075-.125-.275-.2-.576-.35zm-5.518 7.391c-1.892 0-3.649-.519-5.163-1.423l-.37-.222-3.834 1.006 1.024-3.738-.242-.385c-.991-1.579-1.516-3.415-1.516-5.305 0-5.526 4.494-10.02 10.023-10.02 2.678 0 5.195 1.043 7.087 2.937 1.892 1.893 2.934 4.411 2.934 7.089 0 5.526-4.494 10.02-10.023 10.021zm8.508-18.529c-2.273-2.273-5.294-3.525-8.508-3.525-6.626 0-12.02 5.394-12.02 12.02 0 2.115.553 4.18 1.603 6l-1.704 6.222 6.368-1.671c1.751.955 3.732 1.469 5.753 1.469 6.626 0 12.02-5.394 12.02-12.02 0-3.214-1.252-6.236-3.525-8.509z" />
        </svg>
      )
    default: {
      const trimmedIcon = icon?.trim() || ''
      if (trimmedIcon.includes('bi-') || trimmedIcon.startsWith('bi ')) {
        const iconClass = trimmedIcon.startsWith('bi-') ? `bi ${trimmedIcon}` : trimmedIcon
        return <i className={`${iconClass} leading-none`} aria-hidden="true" />
      }
      return <Globe className={sizeClass} aria-hidden="true" />
    }
  }
}

interface SocialLinksProps {
  contact?: ContactDetailsData | null
  isLoading?: boolean
  variant: SocialLinksVariant
}

const VARIANT_CONFIG: Record<
  SocialLinksVariant,
  {
    wrapperClass: string
    skeletonClass: string
    linkBaseClass: string
    iconSizeClass: string
  }
> = {
  footer: {
    wrapperClass: 'flex items-center gap-2',
    skeletonClass: 'w-8 h-8 rounded-lg bg-white/10',
    linkBaseClass:
      'w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center transition-all duration-200 border border-white/10 hover:border-transparent hover:-translate-y-0.5 shadow-sm',
    iconSizeClass: 'w-3.5 h-3.5',
  },
  navbar: {
    wrapperClass: 'flex items-center justify-center gap-3',
    skeletonClass: 'w-8 h-8 rounded-full bg-slate-200',
    linkBaseClass:
      'w-8 h-8 rounded-full bg-slate-100 text-[#111] hover:text-white flex items-center justify-center transition-colors',
    iconSizeClass: 'w-3.5 h-3.5',
  },
  contact: {
    wrapperClass: 'flex items-center gap-2.5 shrink-0',
    skeletonClass: 'w-9 h-9 rounded-xl bg-slate-200',
    linkBaseClass:
      'w-9 h-9 rounded-xl bg-slate-100 text-[#111] hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-sm',
    iconSizeClass: 'w-4 h-4',
  },
}

export default function SocialLinks({
  contact,
  isLoading = false,
  variant,
}: SocialLinksProps) {
  const styles = VARIANT_CONFIG[variant]
  const links = resolveContactSocialLinks(contact)

  if (isLoading) {
    return (
      <div className={`${styles.wrapperClass} animate-pulse`}>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={styles.skeletonClass} />
        ))}
      </div>
    )
  }

  if (links.length === 0) {
    return null
  }

  return (
    <div className={styles.wrapperClass}>
      {links.map((item) => {
        const platformKey = normalizePlatform(item)
        return (
          <a
            key={`${item.platform}-${item.url}`}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.platform}
            className={`${styles.linkBaseClass} ${HOVER_CLASSES[platformKey]}`}
          >
            <SocialPlatformIcon
              platformKey={platformKey}
              icon={item.icon}
              sizeClass={styles.iconSizeClass}
            />
          </a>
        )
      })}
    </div>
  )
}
