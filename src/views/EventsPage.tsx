'use client'

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import AOS from 'aos'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  Image as ImageIcon,
  AlertCircle,
  Film,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import PageHero from '@/components/common/PageHero'
import Footer from '@/components/layout/Footer'
import { getEventsPage, getEventsPageBySlug } from '@/services/home.service'
import { API_BASE_URL } from '@/services/api'
import type {
  EventsPageCategory,
  EventsPageSubTab,
  EventsPageVideoItem,
} from '@/types/home.types'

type MediaGalleryItem =
  | {
      id: string
      type: 'image'
      url: string
      title: string
      categorySlug: string
      categoryName: string
      subTabId: number
      subTabName: string
    }
  | {
      id: string
      type: 'video'
      url: string
      isExternal: boolean
      embedUrl: string | null
      title: string
      categorySlug: string
      categoryName: string
      subTabId: number
      subTabName: string
    }

function resolveMediaUrl(path?: string | null): string {
  if (!path || typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || API_BASE_URL).replace(/\/+$/, '')
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${base}${clean}`
}

function getYouTubeThumbnail(url?: string | null): string | null {
  if (!url) return null
  const match = url.match(
    /(?:youtube\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match?.[1] ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : null
}

function countSubTabMedia(subTab: EventsPageSubTab): number {
  const imageCount = Array.isArray(subTab.images) ? subTab.images.filter(Boolean).length : 0
  const videoCount = Array.isArray(subTab.videos)
    ? subTab.videos.filter((v) => Boolean(v && (v.url || v.embed_url))).length
    : 0
  return imageCount + videoCount
}

function countCategoryMedia(category: EventsPageCategory): number {
  if (!Array.isArray(category.sub_tabs)) return 0
  return category.sub_tabs.reduce((sum, sub) => sum + countSubTabMedia(sub), 0)
}

function EventGalleryImageCard({
  item,
  onClick,
}: {
  item: Extract<MediaGalleryItem, { type: 'image' }>
  onClick: () => void
}) {
  const [hasError, setHasError] = useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ aspectRatio: '1.65 / 1' }}
      className="group relative w-full rounded-xl overflow-hidden bg-[#f1f3f6] border border-slate-200/70 hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#294582]/40"
      aria-label={item.title}
    >
      {hasError ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-2 bg-[#f1f3f6] text-slate-400">
          <ImageIcon className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium truncate max-w-full px-1">
            {item.subTabName || item.categoryName}
          </span>
        </div>
      ) : (
        <img
          src={item.url}
          alt={item.title}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      )}
    </button>
  )
}

function EventGalleryVideoCard({
  item,
  onClick,
}: {
  item: Extract<MediaGalleryItem, { type: 'video' }>
  onClick: () => void
}) {
  const ytThumb = item.isExternal ? getYouTubeThumbnail(item.embedUrl || item.url) : null

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ aspectRatio: '1.65 / 1' }}
      className="group relative w-full rounded-xl overflow-hidden bg-[#0f172a] border border-slate-200/70 hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#294582]/40"
      aria-label={`Play video: ${item.title}`}
    >
      {ytThumb ? (
        <img
          src={ytThumb}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      ) : !item.isExternal && item.url ? (
        <video
          src={item.url}
          muted
          playsInline
          preload="metadata"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#031c3f] to-[#294582] flex items-center justify-center" />
      )}

      {/* Subtle Dark Overlay & Play Icon */}
      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
        <span className="w-10 h-10 rounded-full bg-white/90 text-[#294582] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200">
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </span>
      </div>

      {/* Video Tag */}
      <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold">
        <Film className="w-2.5 h-2.5" />
        <span>Video</span>
      </span>
    </button>
  )
}

export default function EventsPage() {
  const [categories, setCategories] = useState<EventsPageCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all')
  const [activeSubTabId, setActiveSubTabId] = useState<number | null>(null)
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>({})
  const [activeMediaIndex, setActiveMediaIndex] = useState<number | null>(null)
  const [isCategoryLoading, setIsCategoryLoading] = useState(false)
  const [categoryError, setCategoryError] = useState<string | null>(null)
  const activeSlugRequestRef = useRef<string>('all')

  const fetchEventsData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getEventsPage()
      const list = Array.isArray(data) ? data : []
      setCategories(list)

      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search)
        const requestedSlug = params.get('category')
        const requestedTabId = params.get('tab_id')

        if (requestedSlug || requestedTabId) {
          const matched = list.find(
            (cat) =>
              (requestedSlug && cat.slug === requestedSlug) ||
              (requestedTabId && String(cat.id) === requestedTabId)
          )

          if (matched) {
            activeSlugRequestRef.current = matched.slug
            setActiveCategorySlug(matched.slug)
            setActiveSubTabId(null)
            if (Array.isArray(matched.sub_tabs) && matched.sub_tabs.length > 0) {
              setExpandedSlugs((prev) => ({
                ...prev,
                [matched.slug]: true,
              }))
            }
          }
        }
      }
    } catch (err) {
      console.warn('Failed to load events page data:', err)
      setError('Unable to load events at this time. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
    })
  }, [])

  useEffect(() => {
    fetchEventsData()
  }, [fetchEventsData])

  // Sort categories and nested sub_tabs by sort_order
  const sortedCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0))
      .map((cat) => ({
        ...cat,
        sub_tabs: Array.isArray(cat.sub_tabs)
          ? [...cat.sub_tabs].sort(
              (a, b) => (a.sort_order ?? a.id ?? 0) - (b.sort_order ?? b.id ?? 0)
            )
          : [],
      }))
  }, [categories])

  // Build flat ordered media list from categories -> sub_tabs -> images + videos
  const allMediaItems = useMemo<MediaGalleryItem[]>(() => {
    const items: MediaGalleryItem[] = []

    sortedCategories.forEach((cat) => {
      const subTabs = Array.isArray(cat.sub_tabs) ? cat.sub_tabs : []
      subTabs.forEach((sub) => {
        const imgs = Array.isArray(sub.images) ? sub.images : []
        imgs.forEach((rawUrl, imgIdx) => {
          const resolved = resolveMediaUrl(rawUrl)
          if (!resolved) return
          items.push({
            id: `${cat.slug}-sub-${sub.id}-img-${imgIdx}`,
            type: 'image',
            url: resolved,
            title: `${sub.name || cat.name} (${imgIdx + 1})`,
            categorySlug: cat.slug,
            categoryName: cat.name,
            subTabId: sub.id,
            subTabName: sub.name,
          })
        })

        const vids: EventsPageVideoItem[] = Array.isArray(sub.videos) ? sub.videos : []
        vids.forEach((vid, vidIdx) => {
          if (!vid) return
          const resolvedUrl = resolveMediaUrl(vid.url)
          const resolvedEmbed = vid.embed_url ? vid.embed_url.trim() : null
          if (!resolvedUrl && !resolvedEmbed) return
          items.push({
            id: `${cat.slug}-sub-${sub.id}-vid-${vidIdx}`,
            type: 'video',
            url: resolvedUrl,
            isExternal: Boolean(vid.is_external),
            embedUrl: resolvedEmbed,
            title: `${sub.name || cat.name} Video ${vidIdx + 1}`,
            categorySlug: cat.slug,
            categoryName: cat.name,
            subTabId: sub.id,
            subTabName: sub.name,
          })
        })
      })
    })

    return items
  }, [sortedCategories])

  const totalCount = useMemo(() => {
    return sortedCategories.reduce((sum, cat) => sum + countCategoryMedia(cat), 0)
  }, [sortedCategories])

  const activeCategory = useMemo(() => {
    if (activeCategorySlug === 'all') return null
    return sortedCategories.find((cat) => cat.slug === activeCategorySlug) || null
  }, [sortedCategories, activeCategorySlug])

  const activeSubTab = useMemo(() => {
    if (!activeCategory || activeSubTabId === null) return null
    return activeCategory.sub_tabs.find((sub) => sub.id === activeSubTabId) || null
  }, [activeCategory, activeSubTabId])

  const dynamicSectionEyebrow =
    activeSubTab && activeCategory ? activeCategory.name : null

  const dynamicSectionTitle = activeSubTab
    ? activeSubTab.name
    : activeCategory
      ? activeCategory.name
      : sortedCategories.length === 1
        ? sortedCategories[0].name
        : 'All Categories'

  const visibleItems = useMemo(() => {
    if (activeCategorySlug === 'all') {
      return allMediaItems
    }
    return allMediaItems.filter((item) => {
      if (item.categorySlug !== activeCategorySlug) return false
      if (activeSubTabId !== null && item.subTabId !== activeSubTabId) return false
      return true
    })
  }, [allMediaItems, activeCategorySlug, activeSubTabId])

  const fetchCategoryBySlug = useCallback(async (slug: string) => {
    activeSlugRequestRef.current = slug
    setIsCategoryLoading(true)
    setCategoryError(null)
    try {
      const detail = await getEventsPageBySlug(slug)
      if (activeSlugRequestRef.current !== slug) return

      if (detail) {
        setCategories((prev) => {
          const exists = prev.some((c) => c.slug === slug)
          return exists
            ? prev.map((c) => (c.slug === slug ? detail : c))
            : [...prev, detail]
        })

        if (Array.isArray(detail.sub_tabs) && detail.sub_tabs.length > 0) {
          setExpandedSlugs((prev) => ({
            ...prev,
            [slug]: true,
          }))
        }
      }
    } catch (err) {
      if (activeSlugRequestRef.current !== slug) return
      console.warn(`Failed to load events category "${slug}":`, err)
      setCategoryError('Unable to load category details at this time. Please try again.')
    } finally {
      if (activeSlugRequestRef.current === slug) {
        setIsCategoryLoading(false)
      }
    }
  }, [])

  const handleAllClick = () => {
    if (activeCategorySlug === 'all') return
    activeSlugRequestRef.current = 'all'
    setIsCategoryLoading(false)
    setCategoryError(null)
    setActiveCategorySlug('all')
    setActiveSubTabId(null)
    setActiveMediaIndex(null)
  }

  const handleCategoryClick = (category: EventsPageCategory) => {
    const hasSubTabs = Array.isArray(category.sub_tabs) && category.sub_tabs.length > 0

    // Avoid redundant API call when the selected category has not changed
    if (activeCategorySlug === category.slug) {
      if (hasSubTabs) {
        setExpandedSlugs((prev) => ({
          ...prev,
          [category.slug]: !prev[category.slug],
        }))
      }
      return
    }

    setActiveCategorySlug(category.slug)
    setActiveSubTabId(null)
    setActiveMediaIndex(null)

    if (hasSubTabs) {
      setExpandedSlugs((prev) => ({
        ...prev,
        [category.slug]: true,
      }))
    }

    fetchCategoryBySlug(category.slug)
  }

  const handleSubTabClick = (
    categorySlug: string,
    subTabId: number,
    e: React.MouseEvent
  ) => {
    e.stopPropagation()
    setActiveCategorySlug(categorySlug)
    setActiveSubTabId((prev) => (prev === subTabId ? null : subTabId))
    setActiveMediaIndex(null)
  }

  // Modal keyboard navigation & body scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeMediaIndex === null) return
      if (e.key === 'Escape') {
        setActiveMediaIndex(null)
      } else if (e.key === 'ArrowRight' && visibleItems.length > 0) {
        setActiveMediaIndex((prev) =>
          prev !== null ? (prev + 1) % visibleItems.length : null
        )
      } else if (e.key === 'ArrowLeft' && visibleItems.length > 0) {
        setActiveMediaIndex((prev) =>
          prev !== null ? (prev - 1 + visibleItems.length) % visibleItems.length : null
        )
      }
    }

    if (activeMediaIndex !== null) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeMediaIndex, visibleItems.length])

  const activeMediaItem =
    activeMediaIndex !== null && visibleItems[activeMediaIndex]
      ? visibleItems[activeMediaIndex]
      : null

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111] antialiased selection:bg-[#294582] selection:text-white">
      {/* Navbar */}
      <Navbar activePage="events" />

      <main className="flex-1 w-full bg-white">
        {/* Hero Section with Breadcrumb */}
        <PageHero
          breadcrumb="Events"
          title="Campus"
          titleHighlight="Events"
          subtitle="Celebrating Cultural Milestones, Achievements & Student Life."
          imageSrc="/images/campus-building.jpg"
          imageAlt="JRS International School Events"
        />

        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 sm:pb-24">
          {/* Loading State */}
          {isLoading && (
            <div
              className="space-y-7 sm:space-y-9 animate-pulse"
              aria-busy="true"
              aria-label="Loading events gallery"
            >
              <div className="h-8 w-48 bg-slate-200 rounded-lg mx-auto" />
              <div className="flex flex-col lg:flex-row items-start gap-5 lg:gap-6">
                <aside className="w-full lg:w-[220px] shrink-0 space-y-2.5">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-10 rounded-xl ${
                        i === 0 ? 'bg-[#294582]/30' : 'bg-[#f1f3f6]'
                      }`}
                    />
                  ))}
                </aside>
                <section className="w-full flex-1 min-w-0">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5 lg:gap-4">
                    {[...Array(10)].map((_, i) => (
                      <div
                        key={i}
                        style={{ aspectRatio: '1.65 / 1' }}
                        className="w-full rounded-xl bg-[#f1f3f6] border border-slate-200/70"
                      />
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* Error State */}
          {!isLoading && error && (
            <div
              className="max-w-lg mx-auto text-center py-10 px-6 rounded-2xl bg-red-50/70 border border-red-100"
              role="alert"
            >
              <div className="w-11 h-11 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-red-700 mb-4">{error}</p>
              <button
                type="button"
                onClick={fetchEventsData}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#294582] hover:bg-[#1f3669] rounded-full transition-colors cursor-pointer shadow-xs"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State when API returns 0 categories */}
          {!isLoading && !error && sortedCategories.length === 0 && (
            <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-2xl bg-[#f1f3f6] border border-slate-200/70">
              <div className="w-11 h-11 rounded-full bg-white text-[#294582] flex items-center justify-center mx-auto mb-3 shadow-xs">
                <ImageIcon className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-600">
                No events available at this time.
              </p>
            </div>
          )}

          {/* 2. Dynamic Section Title & Two-Column Layout: Left Sidebar (~220px) + Right 5-Column Gallery */}
          {!isLoading && !error && sortedCategories.length > 0 && (
            <>
              <div className="text-center mb-7 sm:mb-9">
                {dynamicSectionEyebrow && (
                  <p className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#294582] mb-1">
                    {dynamicSectionEyebrow}
                  </p>
                )}
                <h2 className="text-2xl sm:text-[28px] md:text-[32px] font-bold text-[#111] tracking-tight">
                  {dynamicSectionTitle}
                </h2>
              </div>

              <div className="flex flex-col lg:flex-row items-start gap-5 lg:gap-6">
              {/* Left Sidebar - Category Filters */}
              <aside
                aria-label="Event category filters"
                className="w-full lg:w-[220px] shrink-0 space-y-2.5"
              >
                {/* All Filter */}
                <button
                  type="button"
                  onClick={handleAllClick}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left transition-all duration-150 cursor-pointer ${
                    activeCategorySlug === 'all'
                      ? 'bg-[#294582] text-white shadow-xs'
                      : 'bg-[#f1f3f6] text-[#222] hover:bg-[#e7ebf0]'
                  }`}
                >
                  <span className="text-[13px] font-medium leading-[1.3] flex-1 min-w-0">
                    All
                  </span>
                  <span
                    className={`inline-flex items-center justify-center min-w-[24px] h-[20px] px-1.5 rounded-full text-[11px] font-semibold transition-colors ${
                      activeCategorySlug === 'all'
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#444] border border-slate-200/70'
                    }`}
                  >
                    {totalCount}
                  </span>
                </button>

                {/* Dynamic Categories from API */}
                {sortedCategories.map((category) => {
                  const isActive = activeCategorySlug === category.slug
                  const subTabs = Array.isArray(category.sub_tabs) ? category.sub_tabs : []
                  const hasSubTabs = subTabs.length > 0
                  const isExpanded = Boolean(expandedSlugs[category.slug])
                  const categoryCount = countCategoryMedia(category)

                  return (
                    <div key={category.id || category.slug} className="w-full">
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(category)}
                        aria-expanded={hasSubTabs ? isExpanded : undefined}
                        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left transition-all duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-[#294582] text-white shadow-xs'
                            : 'bg-[#f1f3f6] text-[#222] hover:bg-[#e7ebf0]'
                        }`}
                      >
                        <span className="text-[13px] font-medium leading-[1.3] flex-1 min-w-0">
                          {category.name}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`inline-flex items-center justify-center min-w-[24px] h-[20px] px-1.5 rounded-full text-[11px] font-semibold transition-colors ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-white text-[#444] border border-slate-200/70'
                            }`}
                          >
                            {categoryCount}
                          </span>

                          {hasSubTabs && (
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              } ${isActive ? 'text-white/90' : 'text-slate-500'}`}
                            />
                          )}
                        </div>
                      </button>

                      {/* Expandable Sub-tabs Panel */}
                      {hasSubTabs && isExpanded && (
                        <div className="mt-1.5 ml-2 pl-2.5 border-l-2 border-slate-200 space-y-1">
                          {subTabs.map((sub) => {
                            const isSubActive = isActive && activeSubTabId === sub.id
                            const subCount = countSubTabMedia(sub)
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={(e) => handleSubTabClick(category.slug, sub.id, e)}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-[12px] transition-colors cursor-pointer ${
                                  isSubActive
                                    ? 'bg-[#294582]/10 text-[#294582] font-semibold'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                              >
                                <span className="truncate">{sub.name}</span>
                                <span className="text-[10.5px] font-medium text-slate-400 shrink-0">
                                  {subCount}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </aside>

              {/* Right Section - Responsive 5-Column Gallery Grid */}
              <section aria-label="Event gallery" className="w-full flex-1 min-w-0">
                {activeCategorySlug !== 'all' && isCategoryLoading ? (
                  <div
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5 lg:gap-4 animate-pulse"
                    aria-busy="true"
                    aria-label="Loading category media"
                  >
                    {[...Array(10)].map((_, i) => (
                      <div
                        key={i}
                        style={{ aspectRatio: '1.65 / 1' }}
                        className="w-full rounded-xl bg-[#f1f3f6] border border-slate-200/70"
                      />
                    ))}
                  </div>
                ) : activeCategorySlug !== 'all' && categoryError ? (
                  <div
                    className="text-center py-10 px-6 rounded-2xl bg-red-50/70 border border-red-100"
                    role="alert"
                  >
                    <div className="w-11 h-11 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium text-red-700 mb-4">{categoryError}</p>
                    <button
                      type="button"
                      onClick={() => fetchCategoryBySlug(activeCategorySlug)}
                      className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#294582] hover:bg-[#1f3669] rounded-full transition-colors cursor-pointer shadow-xs"
                    >
                      Try Again
                    </button>
                  </div>
                ) : visibleItems.length === 0 ? (
                  <div className="text-center py-12 px-6 rounded-xl bg-[#f1f3f6] border border-slate-200/70">
                    <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      {activeSubTabId !== null
                        ? 'No media found for this sub-tab.'
                        : 'No media found for this category.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5 lg:gap-4">
                    {visibleItems.map((item, idx) =>
                      item.type === 'image' ? (
                        <EventGalleryImageCard
                          key={item.id}
                          item={item}
                          onClick={() => setActiveMediaIndex(idx)}
                        />
                      ) : (
                        <EventGalleryVideoCard
                          key={item.id}
                          item={item}
                          onClick={() => setActiveMediaIndex(idx)}
                        />
                      )
                    )}
                  </div>
                )}
              </section>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Lightbox / Video Modal */}
      {activeMediaItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xs"
          onClick={() => setActiveMediaIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeMediaItem.title}
        >
          <div
            className="relative w-full max-w-4xl bg-slate-950 rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-white/10 text-white">
              <div className="min-w-0 pr-4">
                <p className="text-xs font-semibold text-white/70 truncate">
                  {activeMediaItem.categoryName}
                  {activeMediaItem.subTabName ? ` • ${activeMediaItem.subTabName}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMediaIndex(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Media Viewer */}
            <div className="relative bg-black flex items-center justify-center min-h-[260px] max-h-[75vh]">
              {activeMediaItem.type === 'image' ? (
                <img
                  src={activeMediaItem.url}
                  alt={activeMediaItem.title}
                  className="max-w-full max-h-[75vh] object-contain"
                />
              ) : activeMediaItem.isExternal && activeMediaItem.embedUrl ? (
                <div className="w-full aspect-video">
                  <iframe
                    src={activeMediaItem.embedUrl}
                    title={activeMediaItem.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video
                  src={activeMediaItem.url}
                  controls
                  autoPlay
                  className="max-w-full max-h-[75vh] w-full bg-black"
                />
              )}

              {/* Previous / Next Controls */}
              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveMediaIndex((prev) =>
                        prev !== null ? (prev - 1 + visibleItems.length) % visibleItems.length : 0
                      )
                    }
                    aria-label="Previous item"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveMediaIndex((prev) =>
                        prev !== null ? (prev + 1) % visibleItems.length : 0
                      )
                    }
                    aria-label="Next item"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  )
}
