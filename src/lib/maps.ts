/** Link chỉ đường Google Maps (không cần API key). Ưu tiên link Google Maps chủ thiệp dán. */
export function directionsUrl(mapUrl: string, venueName: string, venueAddress: string): string {
  const u = mapUrl.trim()
  if (/^https:\/\/\S+$/i.test(u)) return u
  const dest = [venueName, venueAddress].map((s) => s.trim()).filter(Boolean).join(', ')
  if (!dest) return ''
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`
}

export function isMapsLink(u: string): boolean {
  return /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\S*/i.test(u.trim())
}

export function isLiveLink(u: string): boolean {
  return /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be|facebook\.com|fb\.watch|tiktok\.com)\/\S*/i.test(u.trim())
}
