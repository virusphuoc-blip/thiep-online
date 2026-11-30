import type { Card } from '../lib/types'
import { getCategory, getTemplate, type Template } from '../templates'

export function displayNames(card: Pick<Card, 'template' | 'groom' | 'bride' | 'host' | 'title'>): { main: string; first: string; second: string; couple: boolean } {
  const couple = getCategory(getTemplate(card.template).category).couple && !!(card.groom || card.bride)
  if (couple) return { main: `${card.groom} & ${card.bride}`, first: card.groom, second: card.bride, couple: true }
  return { main: card.host || card.title, first: card.host || card.title, second: '', couple: false }
}

export function eventTitle(card: Card, t: Template, names: string): string {
  const cat = getCategory(t.category)
  return `${card.tagline || cat.eventLabel} ${names}`.trim()
}
