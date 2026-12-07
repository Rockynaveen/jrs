import { Metadata } from 'next'
import ProgrammeDetailPage from '@/views/ProgrammeDetailPage'

export const metadata: Metadata = {
  title: 'Butterflies Programme | Academics | JRS International School, Hyderabad',
  description:
    'Explore the Butterflies Programme at JRS International School, Narapally, Hyderabad.',
}

export default function Page() {
  return <ProgrammeDetailPage slug="butterflies-programme" />
}
