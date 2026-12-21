import { Metadata } from 'next'
import NccPage from '@/views/NccPage'

export const metadata: Metadata = {
  title: 'NCC Training (2026-2027) | Beyond Classroom | JRS International School, Hyderabad',
  description:
    'From this year, JRS International School is starting NCC training (2026-2027) to nurture discipline, leadership, fitness, and national spirit.',
}

export default function Page() {
  return <NccPage />
}
