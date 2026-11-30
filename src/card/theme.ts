import type { CSSProperties } from 'react'
import type { Card } from '../lib/types'
import { COLOR_RE, fontFamily, getTemplate, type Template } from '../templates'

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function isDark(hex: string): boolean {
  if (!COLOR_RE.test(hex)) return false
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140
}

/** Màu chữ đọc rõ trên nền màu chủ đạo. */
export function onColor(hex: string): string {
  return isDark(hex) ? '#ffffff' : '#1a1a1a'
}

export function themeOf(card: Pick<Card, 'template' | 'color' | 'font'>): { t: Template; style: CSSProperties; primary: string } {
  const t = getTemplate(card.template)
  const primary = COLOR_RE.test(card.color) ? card.color : t.colors.primary
  const darkBg = isDark(t.colors.bg)
  const style = {
    '--c-bg': t.colors.bg,
    '--c-surface': t.colors.surface,
    '--c-primary': primary,
    '--c-on-primary': onColor(primary),
    '--c-accent': t.colors.accent,
    '--c-text': t.colors.text,
    '--c-muted': t.colors.muted,
    '--c-border': t.colors.border,
    '--c-field': darkBg ? 'rgba(255,255,255,.06)' : '#ffffff',
    '--c-pattern': t.pattern === 'none' ? 'linear-gradient(transparent, transparent)' : t.pattern,
    '--f-head': fontFamily(card.font || t.fonts.heading),
    '--f-body': fontFamily(t.fonts.body),
    '--r': t.radius,
    colorScheme: darkBg ? 'dark' : 'light',
  } as CSSProperties
  return { t, style, primary }
}
