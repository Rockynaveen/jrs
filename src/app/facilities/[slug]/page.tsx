import { Metadata } from 'next'
import FacilityDetailPage from '@/views/FacilityDetailPage'
import { getFacilities } from '@/services/home.service'
import { getFacilitySlug } from '@/lib/utils'

const DEFAULT_SLUGS = [
  'smart-classrooms',
  'science-computer-labs',
  'cognospace',
  'library',
  'sports-facilities',
  'transport',
  'detail',
]

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = new Set<string>(DEFAULT_SLUGS)
  try {
    const res = await getFacilities()
    const items = Array.isArray(res?.data) ? res.data : []
    items.forEach((item) => {
      const slug = getFacilitySlug(item.title)
      if (slug) slugs.add(slug)
    })
  } catch {
    // Keep default fallback params for static export
  }

  return Array.from(slugs).map((slug) => ({ slug }))
}

export const metadata: Metadata = {
  title: 'Infrastructure & Facilities | JRS International School, Hyderabad',
  description:
    'Explore world-class campus facilities and amenities at JRS International School, Narapally, Hyderabad.',
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  return <FacilityDetailPage slug={slug} />
}
