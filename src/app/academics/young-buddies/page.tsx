import { Metadata } from 'next'
import ProgrammeDetailPage from '@/views/ProgrammeDetailPage'

export const metadata: Metadata = {
  title: 'Young Buddies | Academics | JRS International School, Hyderabad',
  description:
    'Explore the Young Buddies Programme at JRS International School, Narapally, Hyderabad.',
}

export default function Page() {
  return <ProgrammeDetailPage slug="young-buddies" />
}
