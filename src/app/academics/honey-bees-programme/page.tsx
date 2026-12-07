import { Metadata } from 'next'
import ProgrammeDetailPage from '@/views/ProgrammeDetailPage'

export const metadata: Metadata = {
  title: 'Honey Bees Programme | Academics | JRS International School, Hyderabad',
  description:
    'Explore the Honey Bees Programme at JRS International School, Narapally, Hyderabad.',
}

export default function Page() {
  return <ProgrammeDetailPage slug="honey-bees-programme" />
}
