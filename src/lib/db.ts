import type { CatalogDoc } from '../templates'
import type { User } from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { getDb } from './firebase'
import { DEFAULT_PLANS, normalizePlans, type PlansConfig } from './plans'
import type { Card, CardData, Gift, Moment, Photo, Rsvp, SongReq, Wish } from './types'

const SUBCOLLECTIONS = ['photos', 'moments', 'gifts', 'rsvps', 'wishes', 'songs'] as const

function withId<T>(d: QueryDocumentSnapshot<DocumentData>): T {
  return { id: d.id, ...d.data() } as T
}

export const cardRef = (id: string) => doc(getDb(), 'cards', id)
const slugRef = (slug: string) => doc(getDb(), 'slugs', slug)
const sub = (cardId: string, name: (typeof SUBCOLLECTIONS)[number]) => collection(getDb(), 'cards', cardId, name)

export type CardInput = Omit<CardData, 'ownerUid' | 'ownerEmail' | 'hidden' | 'views' | 'rsvpCount' | 'createdAt' | 'updatedAt'>

export async function isSlugAvailable(slug: string): Promise<boolean> {
  try {
    return !(await getDoc(slugRef(slug))).exists()
  } catch {
    return false
  }
}

export async function createCard(user: User, input: CardInput): Promise<string> {
  await ensureUser(user)
  const id = doc(collection(getDb(), 'cards')).id
  const b = writeBatch(getDb())
  b.set(cardRef(id), {
    ...input,
    ownerUid: user.uid,
    ownerEmail: user.email || '',
    hidden: false,
    views: 0,
    rsvpCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  b.set(slugRef(input.slug), { cardId: id, uid: user.uid })
  b.update(userRef(user.uid), { cardCount: increment(1), lastCardId: id, updatedAt: serverTimestamp() })
  await b.commit()
  return id
}

export async function updateCard(id: string, patch: Partial<CardInput>) {
  await updateDoc(cardRef(id), { ...patch, updatedAt: serverTimestamp() })
}

export async function changeSlug(card: Card, newSlug: string) {
  const b = writeBatch(getDb())
  b.set(slugRef(newSlug), { cardId: card.id, uid: card.ownerUid })
  b.delete(slugRef(card.slug))
  b.update(cardRef(card.id), { slug: newSlug, updatedAt: serverTimestamp() })
  await b.commit()
}

export async function setHidden(id: string, hidden: boolean) {
  await updateDoc(cardRef(id), { hidden, updatedAt: serverTimestamp() })
}

export async function deleteCard(card: Card) {
  for (const name of SUBCOLLECTIONS) {
    const snap = await getDocs(sub(card.id, name))
    for (let i = 0; i < snap.docs.length; i += 400) {
      const b = writeBatch(getDb())
      snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref))
      await b.commit()
    }
  }
  const b = writeBatch(getDb())
  b.delete(slugRef(card.slug))
  b.delete(cardRef(card.id))
  if ((await getDoc(userRef(card.ownerUid))).exists())
    b.update(userRef(card.ownerUid), { cardCount: increment(-1), lastCardId: card.id, updatedAt: serverTimestamp() })
  await b.commit()
}

export async function getCard(id: string): Promise<Card | null> {
  const s = await getDoc(cardRef(id))
  return s.exists() ? ({ id: s.id, ...s.data() } as Card) : null
}

export async function getCardBySlug(slug: string): Promise<Card | null> {
  const s = await getDoc(slugRef(slug))
  if (!s.exists()) return null
  return getCard(String(s.data().cardId))
}

export function subscribeCard(id: string, cb: (c: Card | null) => void, onErr?: (e: Error) => void) {
  return onSnapshot(
    cardRef(id),
    (s) => cb(s.exists() ? ({ id: s.id, ...s.data() } as Card) : null),
    (e) => onErr?.(e),
  )
}

export async function listMyCards(uid: string): Promise<Card[]> {
  const snap = await getDocs(query(collection(getDb(), 'cards'), where('ownerUid', '==', uid)))
  return snap.docs.map((d) => withId<Card>(d)).sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0))
}

export async function listAllCards(): Promise<Card[]> {
  const snap = await getDocs(collection(getDb(), 'cards'))
  return snap.docs.map((d) => withId<Card>(d)).sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0))
}

export async function bumpView(id: string) {
  await updateDoc(cardRef(id), { views: increment(1) })
}

// ---- Album (tối đa 12 ảnh: p01..p12) ----
export async function listPhotos(cardId: string): Promise<Photo[]> {
  const snap = await getDocs(sub(cardId, 'photos'))
  return snap.docs.map((d) => ({ id: d.id, src: String(d.data().src || '') })).sort((a, b) => a.id.localeCompare(b.id))
}

export function freeSlot(prefix: string, used: string[], max: number): string | null {
  for (let i = 1; i <= max; i++) {
    const id = `${prefix}${String(i).padStart(2, '0')}`
    if (!used.includes(id)) return id
  }
  return null
}

export async function setPhoto(cardId: string, id: string, src: string) {
  await setDoc(doc(sub(cardId, 'photos'), id), { src })
}

export async function deletePhoto(cardId: string, id: string) {
  await deleteDoc(doc(sub(cardId, 'photos'), id))
}

// ---- Timeline (m01..m20) ----
export async function listMoments(cardId: string): Promise<Moment[]> {
  const snap = await getDocs(sub(cardId, 'moments'))
  return snap.docs.map((d) => withId<Moment>(d)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
}

export async function saveMoment(cardId: string, m: Moment) {
  const { id, ...data } = m
  await setDoc(doc(sub(cardId, 'moments'), id), data)
}

export async function deleteMoment(cardId: string, id: string) {
  await deleteDoc(doc(sub(cardId, 'moments'), id))
}

// ---- Quà mong muốn (g01..g30) ----
export async function listGifts(cardId: string): Promise<Gift[]> {
  const snap = await getDocs(sub(cardId, 'gifts'))
  return snap.docs.map((d) => withId<Gift>(d)).sort((a, b) => a.id.localeCompare(b.id))
}

export function subscribeGifts(cardId: string, cb: (g: Gift[]) => void) {
  return onSnapshot(sub(cardId, 'gifts'), (s) => cb(s.docs.map((d) => withId<Gift>(d)).sort((a, b) => a.id.localeCompare(b.id))))
}

export async function saveGift(cardId: string, g: Gift) {
  const { id, ...data } = g
  await setDoc(doc(sub(cardId, 'gifts'), id), data)
}

export async function deleteGift(cardId: string, id: string) {
  await deleteDoc(doc(sub(cardId, 'gifts'), id))
}

export async function claimGift(cardId: string, id: string, by: string) {
  await updateDoc(doc(sub(cardId, 'gifts'), id), { claimed: true, claimedBy: by.trim().slice(0, 60), claimedAt: serverTimestamp() })
}

// ---- RSVP + lời chúc ----
export interface RsvpInput {
  name: string
  guests: number
  attending: boolean
  wish: string
}

export async function submitRsvp(cardId: string, r: RsvpInput): Promise<string> {
  const db = getDb()
  const ref = doc(sub(cardId, 'rsvps'))
  const b = writeBatch(db)
  b.set(ref, { name: r.name.trim(), guests: r.guests, attending: r.attending, wish: r.wish.trim(), createdAt: serverTimestamp() })
  if (r.wish.trim()) b.set(doc(sub(cardId, 'wishes'), ref.id), { name: r.name.trim(), text: r.wish.trim(), createdAt: serverTimestamp() })
  b.update(cardRef(cardId), { rsvpCount: increment(1) })
  await b.commit()
  return ref.id
}

export async function listRsvps(cardId: string): Promise<Rsvp[]> {
  const snap = await getDocs(query(sub(cardId, 'rsvps'), orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => withId<Rsvp>(d))
}

export function subscribeRsvps(cardId: string, cb: (r: Rsvp[]) => void, onErr?: (e: Error) => void) {
  return onSnapshot(
    query(sub(cardId, 'rsvps'), orderBy('createdAt', 'desc')),
    (s) => cb(s.docs.map((d) => withId<Rsvp>(d))),
    (e) => onErr?.(e),
  )
}

export async function getRsvp(cardId: string, id: string): Promise<Rsvp | null> {
  const s = await getDoc(doc(sub(cardId, 'rsvps'), id))
  return s.exists() ? ({ id: s.id, ...s.data() } as Rsvp) : null
}

export async function setCheckin(cardId: string, id: string, on: boolean) {
  await updateDoc(doc(sub(cardId, 'rsvps'), id), { checkedInAt: on ? serverTimestamp() : null })
}

export async function deleteRsvp(cardId: string, id: string) {
  await deleteDoc(doc(sub(cardId, 'rsvps'), id))
}

export function subscribeWishes(cardId: string, cb: (w: Wish[]) => void) {
  return onSnapshot(query(sub(cardId, 'wishes'), orderBy('createdAt', 'desc')), (s) => cb(s.docs.map((d) => withId<Wish>(d))))
}

export async function deleteWish(cardId: string, id: string) {
  await deleteDoc(doc(sub(cardId, 'wishes'), id))
}

// ---- Yêu cầu bài hát ----
export async function addSong(cardId: string, song: string, name: string) {
  await setDoc(doc(sub(cardId, 'songs')), { song: song.trim(), name: name.trim(), createdAt: serverTimestamp() })
}

export function subscribeSongs(cardId: string, cb: (s: SongReq[]) => void, onErr?: (e: Error) => void) {
  return onSnapshot(
    query(sub(cardId, 'songs'), orderBy('createdAt', 'desc')),
    (s) => cb(s.docs.map((d) => withId<SongReq>(d))),
    (e) => onErr?.(e),
  )
}

export async function deleteSong(cardId: string, id: string) {
  await deleteDoc(doc(sub(cardId, 'songs'), id))
}

// ---- Cấu hình nền tảng ----
export interface PlatformConfig {
  disabledTemplates: string[]
}

export async function getPlatformConfig(): Promise<PlatformConfig> {
  try {
    const s = await getDoc(doc(getDb(), 'platform', 'config'))
    const d = s.data()
    return { disabledTemplates: Array.isArray(d?.disabledTemplates) ? d.disabledTemplates : [] }
  } catch {
    return { disabledTemplates: [] }
  }
}

export async function savePlatformConfig(c: PlatformConfig) {
  await setDoc(doc(getDb(), 'platform', 'config'), { disabledTemplates: c.disabledTemplates, updatedAt: serverTimestamp() })
}

/** Danh mục & mẫu do quản trị chỉnh (platform/catalog). Không có thì dùng dữ liệu có sẵn. */
export async function getCatalog(): Promise<CatalogDoc | null> {
  try {
    const s = await getDoc(doc(getDb(), 'platform', 'catalog'))
    return s.exists() ? (s.data() as CatalogDoc) : null
  } catch {
    return null
  }
}

export async function saveCatalog(c: CatalogDoc) {
  const clean = JSON.parse(JSON.stringify({ categories: c.categories || [], overrides: c.overrides || {}, custom: c.custom || [] }))
  await setDoc(doc(getDb(), 'platform', 'catalog'), { ...clean, updatedAt: serverTimestamp() })
}

// ---- Gói Thường / VIP ----
const userRef = (uid: string) => doc(getDb(), 'users', uid)
const vipRef = (uid: string) => doc(getDb(), 'vips', uid)
const plansRef = () => doc(getDb(), 'platformConfig', 'plans')

export interface UserAccount {
  uid: string
  email: string
  cardCount: number
}

function toMs(v: unknown): number | null {
  return v instanceof Timestamp ? v.toMillis() : null
}

/** Hồ sơ đếm số thiệp (users/{uid}.cardCount), tạo khi đăng nhập lần đầu. */
export async function ensureUser(user: User): Promise<UserAccount> {
  const s = await getDoc(userRef(user.uid))
  if (s.exists()) return { uid: user.uid, email: String(s.data().email || ''), cardCount: Number(s.data().cardCount || 0) }
  await setDoc(userRef(user.uid), { email: user.email || '', cardCount: 0, lastCardId: '', createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  return { uid: user.uid, email: user.email || '', cardCount: 0 }
}

/** Quản trị: đặt lại users/{uid}.cardCount bằng số thiệp thực tế (thiệp tạo trước khi có bộ đếm). */
export async function syncCardCounts(cards: Card[]): Promise<number> {
  const count = new Map<string, { n: number; email: string }>()
  for (const c of cards) {
    const x = count.get(c.ownerUid) || { n: 0, email: c.ownerEmail || '' }
    x.n++
    count.set(c.ownerUid, x)
  }
  let fixed = 0
  for (const [uid, { n, email }] of count) {
    const s = await getDoc(userRef(uid))
    if (s.exists() && Number(s.data().cardCount) === n) continue
    if (s.exists()) await updateDoc(userRef(uid), { cardCount: n, updatedAt: serverTimestamp() })
    else await setDoc(userRef(uid), { email, cardCount: n, lastCardId: '', createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    fixed++
  }
  return fixed
}

export async function getVipExpiry(uid: string): Promise<number | null> {
  try {
    const s = await getDoc(vipRef(uid))
    return s.exists() ? toMs(s.data().expiresAt) : null
  } catch {
    return null
  }
}

export async function getPlans(): Promise<PlansConfig> {
  try {
    return normalizePlans((await getDoc(plansRef())).data())
  } catch {
    return DEFAULT_PLANS
  }
}

export async function savePlans(c: PlansConfig) {
  await setDoc(plansRef(), { freeMaxCards: c.freeMaxCards, freeFeatures: c.freeFeatures, updatedAt: serverTimestamp() })
}

export interface VipRow {
  uid: string
  email: string
  expiresAt: number | null
  cardCount: number
}

export async function listVips(): Promise<VipRow[]> {
  const [vips, users] = await Promise.all([getDocs(collection(getDb(), 'vips')), getDocs(collection(getDb(), 'users'))])
  const byUid = new Map(users.docs.map((d) => [d.id, d.data()]))
  return vips.docs
    .map((d) => ({ uid: d.id, email: String(byUid.get(d.id)?.email || d.data().email || ''), expiresAt: toMs(d.data().expiresAt), cardCount: Number(byUid.get(d.id)?.cardCount || 0) }))
    .sort((a, b) => (b.expiresAt || 0) - (a.expiresAt || 0))
}

export async function findUserByEmail(email: string): Promise<UserAccount | null> {
  const snap = await getDocs(query(collection(getDb(), 'users'), where('email', '==', email.trim().toLowerCase())))
  const d = snap.docs[0]
  return d ? { uid: d.id, email: String(d.data().email), cardCount: Number(d.data().cardCount || 0) } : null
}

export async function grantVip(uid: string, email: string, expiresAt: number) {
  await setDoc(vipRef(uid), { email, expiresAt: Timestamp.fromMillis(expiresAt), updatedAt: serverTimestamp() })
}

export async function revokeVip(uid: string) {
  await deleteDoc(vipRef(uid))
}
