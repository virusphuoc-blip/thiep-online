export function errMsg(e: unknown): string {
  const code = (e as { code?: string }).code || ''
  if (code === 'permission-denied') return 'Bạn không có quyền thực hiện thao tác này.'
  if (code === 'unavailable') return 'Mất kết nối máy chủ, vui lòng thử lại.'
  return e instanceof Error ? e.message : 'Đã có lỗi xảy ra.'
}
