import { Metadata } from 'next'
import EventsPage from '@/views/EventsPage'

export const metadata: Metadata = {
  title: 'Events | JRS International School, Hyderabad',
  description:
    'Explore institutional events, cultural celebrations, festival highlights, awareness days, and student activities at JRS International School, Hyderabad.',
}

export default function Page() {
  return <EventsPage />
}
