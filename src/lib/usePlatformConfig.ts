import { useEffect, useSyncExternalStore } from 'react'
import { firebaseConfigured } from './firebase'
import { applyCatalog, catalogReady, catalogVersion, disabledTemplates, markCatalogReady, subscribeCatalog } from '../templates'

let loading: Promise<void> | null = null

/** Tải lại danh mục / mẫu / danh sách tắt mẫu từ Firestore. */
export function reloadCatalog(): Promise<void> {
  loading = import('./db').then(({ getPlatformConfig, getCatalog }) =>
    Promise.all([getPlatformConfig(), getCatalog()]).then(([cfg, cat]) => applyCatalog(cat, cfg.disabledTemplates)),
  ).catch(() => markCatalogReady())
  return loading
}

/** Đăng ký nhận cập nhật danh mục & mẫu; `disabled` là danh sách mẫu đang tắt. */
export function usePlatformConfig() {
  useSyncExternalStore(subscribeCatalog, catalogVersion)
  useEffect(() => {
    if (!firebaseConfigured) markCatalogReady()
    else if (!loading) reloadCatalog()
  }, [])
  return { disabled: disabledTemplates(), loaded: catalogReady() || !firebaseConfigured }
}
