import { Metadata } from 'next'
import ProgrammeDetailPage from '@/views/ProgrammeDetailPage'

export const metadata: Metadata = {
  title: 'Pre Primary Programme | Academics | JRS International School, Hyderabad',
  description:
    'Explore the Pre Primary Programme at JRS International School, Narapally, Hyderabad.',
}

export default function Page() {
  return <ProgrammeDetailPage slug="pre-primary-programme" />
}
