export const RESERVED_SLUGS = new Set([
  'admin', 'quan-tri', 'quan-ly', 'dang-nhap', 'dang-ky', 'mau', 'api', 'assets', 'static', 'www', 'thiep', 'login', 'test',
])

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/&/g, '-va-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/

/** Trả về thông báo lỗi tiếng Việt, hoặc null nếu hợp lệ. */
export function validateSlug(slug: string): string | null {
  if (slug.length < 3) return 'Tên link cần ít nhất 3 ký tự.'
  if (slug.length > 40) return 'Tên link tối đa 40 ký tự.'
  if (!SLUG_RE.test(slug)) return 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang (không ở đầu/cuối).'
  if (slug.includes('--')) return 'Không dùng hai dấu gạch ngang liền nhau.'
  if (RESERVED_SLUGS.has(slug)) return 'Tên này được hệ thống giữ lại, vui lòng chọn tên khác.'
  return null
}

/** Gợi ý các biến thể khi tên link đã có người dùng. */
export function slugVariants(base: string, eventAt: string): string[] {
  const b = base.slice(0, 30).replace(/-+$/g, '')
  const out: string[] = []
  const d = eventAt.slice(0, 10).split('-')
  if (d.length === 3) out.push(`${b}-${d[2]}${d[1]}`, `${b}-${d[0]}`)
  for (let i = 2; i <= 9; i++) out.push(`${b}-${i}`)
  return out.filter((s) => !validateSlug(s))
}
