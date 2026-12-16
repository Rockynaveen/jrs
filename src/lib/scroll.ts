export function scrollToAdmissionsEnquiry(behavior: ScrollBehavior = 'smooth'): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false

  const isMobileOrTablet = window.innerWidth < 1024
  const target =
    (isMobileOrTablet ? document.getElementById('enquiry-form-card') : null) ||
    document.getElementById('contact') ||
    document.getElementById('enquiry-form')

  if (!target) return false

  const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 120
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 8)
  window.scrollTo({ top, behavior })
  return true
}
