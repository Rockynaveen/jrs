import type { ContactDetailsData, ContactSocialLink } from '@/types/home.types'

function isSocialLinkActive(value?: boolean | number | string): boolean {
  if (value === undefined || value === null) return true
  return value === true || value === 1 || value === '1'
}

/**
 * Extracts active, ordered social links from the /api/contact payload,
 * falling back to legacy *_url fields only when `social_links` is absent.
 */
export function resolveContactSocialLinks(
  contact?: ContactDetailsData | null
): ContactSocialLink[] {
  if (!contact) return []

  if (Array.isArray(contact.social_links)) {
    return contact.social_links
      .filter((item) => Boolean(item?.url?.trim()) && isSocialLinkActive(item.is_active))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  }

  const fallbackLinks: Array<{ platform: string; url?: string | null; sort_order: number }> = [
    { platform: 'Facebook', url: contact.facebook_url, sort_order: 1 },
    { platform: 'Instagram', url: contact.instagram_url, sort_order: 2 },
    { platform: 'X (Twitter)', url: contact.twitter_url, sort_order: 3 },
    { platform: 'YouTube', url: contact.youtube_url, sort_order: 4 },
    { platform: 'LinkedIn', url: contact.linkedin_url, sort_order: 5 },
  ]

  return fallbackLinks
    .filter((item): item is { platform: string; url: string; sort_order: number } =>
      Boolean(item.url?.trim())
    )
    .map((item) => ({
      platform: item.platform,
      url: item.url.trim(),
      sort_order: item.sort_order,
      is_active: true,
    }))
}
