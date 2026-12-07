import { Metadata } from 'next'
import ProgrammeDetailPage from '@/views/ProgrammeDetailPage'
import { getAcademicJourneys } from '@/services/home.service'
import { slugifyText } from '@/lib/utils'

const DEDICATED_ROUTE_SLUGS = new Set([
  'pre-primary-programme',
  'young-buddies',
  'butterflies-programme',
  'honey-bees-programme',
])

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = new Set<string>(['detail'])
  try {
    const res = await getAcademicJourneys()
    const items = Array.isArray(res?.data) ? res.data : []
    items.forEach((item) => {
      const slug = slugifyText(item.slug || item.title)
      if (slug && !DEDICATED_ROUTE_SLUGS.has(slug)) {
        slugs.add(slug)
      }
    })
  } catch {
    // Keep default fallback param for static export
  }

  return Array.from(slugs).map((slug) => ({ slug }))
}

export const metadata: Metadata = {
  title: 'Academic Programme | JRS International School, Hyderabad',
  description:
    'Explore academic programmes and learning journeys at JRS International School, Narapally, Hyderabad.',
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  return <ProgrammeDetailPage slug={slug} />
}
