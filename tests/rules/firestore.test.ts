import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, increment, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore'

let env: RulesTestEnvironment
const ADMIN = { email: 'virusphuoc@gmail.com', email_verified: true, firebase: { sign_in_provider: 'google.com' } }
const FAKE_ADMIN = { email: 'virusphuoc@gmail.com', email_verified: true, firebase: { sign_in_provider: 'password' } }

function cardData(uid: string, slug: string, extra: Record<string, unknown> = {}) {
  return {
    ownerUid: uid,
    ownerEmail: `${uid}@test.vn`,
    slug,
    template: 'cuoi-hien-dai',
    title: 'An & Hà',
    groom: 'An',
    bride: 'Hà',
    host: '',
    tagline: '',
    eventAt: '2027-01-01T17:00',
    venueName: 'Nhà hàng',
    venueAddress: 'Hà Nội',
    mapUrl: '',
    message: 'Mời bạn',
    avatar: '',
    color: '',
    font: '',
    effects: true,
    music: 'piano',
    liveUrl: '',
    bank: { bin: '', accountNo: '', accountName: '' },
    hidden: false,
    views: 0,
    rsvpCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...extra,
  }
}

async function seedUser(uid: string, cardCount = 0) {
  await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'users', uid), { email: `${uid}@test.vn`, cardCount, lastCardId: '' }))
}

async function createAs(uid: string, cardId: string, slug: string, extra: Record<string, unknown> = {}, bump = true) {
  const db = env.authenticatedContext(uid).firestore()
  const b = writeBatch(db)
  b.set(doc(db, 'cards', cardId), cardData(uid, slug, { effects: false, ...extra }))
  b.set(doc(db, 'slugs', slug), { cardId, uid })
  if (bump) b.update(doc(db, 'users', uid), { cardCount: increment(1), lastCardId: cardId })
  return b.commit()
}

async function setVip(uid: string, days: number) {
  await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'vips', uid), { email: '', expiresAt: new Date(Date.now() + days * 86400000) }))
}

async function seed(cardId: string, uid: string, slug: string, extra: Record<string, unknown> = {}) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'cards', cardId), cardData(uid, slug, extra))
    await setDoc(doc(db, 'slugs', slug), { cardId, uid })
  })
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-thiep-online',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await seedUser('u1')
  await seedUser('u2')
})

describe('thiệp', () => {
  it('khách tự tạo thiệp + giữ tên link', async () => {
    await assertSucceeds(createAs('u1', 'c1', 'an-va-ha'))
  })
  it('không tạo thiệp mang UID người khác hoặc trùng link', async () => {
    const db = env.authenticatedContext('u1').firestore()
    const b = writeBatch(db)
    b.set(doc(db, 'cards', 'c1'), cardData('u2', 'abc'))
    b.set(doc(db, 'slugs', 'abc'), { cardId: 'c1', uid: 'u2' })
    await assertFails(b.commit())
    await seed('c0', 'u2', 'trung-ten')
    await assertFails(createAs('u1', 'c1', 'trung-ten'))
  })
  it('không tạo thiệp với số đếm/ẩn sai hoặc ảnh quá lớn', async () => {
    await assertFails(createAs('u1', 'c1', 'aaa', { views: 100 }))
    await assertFails(createAs('u1', 'c2', 'bbb', { hidden: true }))
    await assertFails(createAs('u1', 'c3', 'ccc', { avatar: 'x'.repeat(300000) }))
    await assertSucceeds(createAs('u1', 'c4', 'ddd', { avatar: 'data:image/jpeg;base64,' + 'x'.repeat(270000) }))
  })
  it('chỉ chủ thiệp sửa được, không tự đổi lượt xem/ẩn', async () => {
    await seed('c1', 'u1', 'abc')
    const own = env.authenticatedContext('u1').firestore()
    const other = env.authenticatedContext('u2').firestore()
    await assertSucceeds(updateDoc(doc(own, 'cards', 'c1'), { venueName: 'Mới' }))
    await assertSucceeds(updateDoc(doc(own, 'cards', 'c1'), { title: 'Sửa lại', message: 'Lời mời mới', template: 'cuoi-ngoc-trai', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(own, 'cards', 'c1'), { createdAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(own, 'cards', 'c1'), { updatedAt: new Date(2000, 1, 1) }))
    await assertFails(updateDoc(doc(other, 'cards', 'c1'), { venueName: 'Hack' }))
    await assertFails(updateDoc(doc(own, 'cards', 'c1'), { views: 999 }))
    await assertFails(updateDoc(doc(own, 'cards', 'c1'), { hidden: true }))
    await assertFails(updateDoc(doc(own, 'cards', 'c1'), { ownerUid: 'u2' }))
    await assertFails(deleteDoc(doc(other, 'cards', 'c1')))
  })
  it('chỉ liệt kê được thiệp của mình', async () => {
    await seed('c1', 'u1', 'abc')
    await seed('c2', 'u2', 'xyz')
    const db = env.authenticatedContext('u1').firestore()
    await assertSucceeds(getDocs(query(collection(db, 'cards'), where('ownerUid', '==', 'u1'))))
    await assertFails(getDocs(collection(db, 'cards')))
  })
  it('khách mời đọc thiệp, tăng lượt xem đúng 1; thiệp ẩn không đọc được', async () => {
    await seed('c1', 'u1', 'abc')
    await seed('c2', 'u1', 'an', { hidden: true })
    const guest = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDoc(doc(guest, 'cards', 'c1')))
    await assertSucceeds(updateDoc(doc(guest, 'cards', 'c1'), { views: increment(1) }))
    await assertFails(updateDoc(doc(guest, 'cards', 'c1'), { views: 50 }))
    await assertFails(updateDoc(doc(guest, 'cards', 'c1'), { title: 'Hack' }))
    await assertFails(getDoc(doc(guest, 'cards', 'c2')))
  })
  it('thiệp ẩn: khách không đọc/ghi được lời chúc, quà, album, timeline; chủ thiệp và quản trị vẫn đọc được', async () => {
    await seed('c2', 'u1', 'an', { hidden: true })
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore()
      await setDoc(doc(db, 'cards/c2/wishes/w1'), { name: 'A', text: 'Chúc mừng', createdAt: new Date() })
      await setDoc(doc(db, 'cards/c2/gifts/g01'), { name: 'Nồi', link: '', price: 0, claimed: false, claimedBy: '' })
      await setDoc(doc(db, 'cards/c2/photos/p01'), { src: 'https://x/y.jpg' })
      await setDoc(doc(db, 'cards/c2/moments/m01'), { date: '2020', title: 'Gặp nhau', desc: '', image: '' })
    })
    const guest = env.unauthenticatedContext().firestore()
    const other = env.authenticatedContext('u2').firestore()
    for (const sub of ['wishes', 'gifts', 'photos', 'moments']) {
      await assertFails(getDocs(collection(guest, `cards/c2/${sub}`)))
      await assertFails(getDocs(collection(other, `cards/c2/${sub}`)))
      await assertSucceeds(getDocs(collection(env.authenticatedContext('u1').firestore(), `cards/c2/${sub}`)))
      await assertSucceeds(getDocs(collection(env.authenticatedContext('admin', ADMIN).firestore(), `cards/c2/${sub}`)))
    }
    await assertFails(getDoc(doc(guest, 'cards/c2/wishes/w1')))
    await assertFails(getDoc(doc(guest, 'cards/c2/gifts/g01')))
    await assertFails(updateDoc(doc(guest, 'cards/c2/gifts/g01'), { claimed: true, claimedBy: 'B', claimedAt: serverTimestamp() }))
    await assertFails(setDoc(doc(guest, 'cards/c2/wishes/w2'), { name: 'B', text: 'Hi', createdAt: serverTimestamp() }))
    await seed('c1', 'u1', 'abc')
    await assertSucceeds(getDocs(collection(guest, 'cards/c1/wishes')))
    await assertSucceeds(getDocs(collection(guest, 'cards/c1/gifts')))
  })
  it('tạo thiệp phải ghi createdAt/updatedAt là giờ máy chủ', async () => {
    await assertFails(createAs('u1', 'c1', 'abc', { createdAt: new Date(2000, 1, 1) }))
    await assertSucceeds(createAs('u1', 'c1', 'abc'))
  })
  it('đổi tên link: giữ link mới, nhả link cũ', async () => {
    await seed('c1', 'u1', 'cu')
    const db = env.authenticatedContext('u1').firestore()
    const b = writeBatch(db)
    b.set(doc(db, 'slugs', 'moi'), { cardId: 'c1', uid: 'u1' })
    b.delete(doc(db, 'slugs', 'cu'))
    b.update(doc(db, 'cards', 'c1'), { slug: 'moi' })
    await assertSucceeds(b.commit())
    await assertFails(deleteDoc(doc(env.authenticatedContext('u2').firestore(), 'slugs', 'moi')))
  })
})

describe('quản trị nền tảng', () => {
  it('chỉ Google virusphuoc@gmail.com mới xem tất cả, ẩn, xóa', async () => {
    await seed('c1', 'u1', 'abc')
    const admin = env.authenticatedContext('admin', ADMIN).firestore()
    const fake = env.authenticatedContext('fake', FAKE_ADMIN).firestore()
    await assertSucceeds(getDocs(collection(admin, 'cards')))
    await assertFails(getDocs(collection(fake, 'cards')))
    await assertSucceeds(updateDoc(doc(admin, 'cards', 'c1'), { hidden: true }))
    await assertSucceeds(getDoc(doc(admin, 'cards', 'c1')))
    await assertSucceeds(setDoc(doc(admin, 'platform', 'config'), { disabledTemplates: ['tan-gia'] }))
    await assertFails(setDoc(doc(fake, 'platform', 'config'), { disabledTemplates: [] }))
    await assertSucceeds(setDoc(doc(admin, 'platform', 'catalog'), { categories: [], overrides: {}, custom: [] }))
    await assertFails(setDoc(doc(fake, 'platform', 'catalog'), { categories: [] }))
    await assertFails(setDoc(doc(env.authenticatedContext('u1').firestore(), 'platform', 'catalog'), { categories: [] }))
    await assertFails(setDoc(doc(admin, 'platform', 'other'), { x: 1 }))
    await assertSucceeds(getDoc(doc(env.unauthenticatedContext().firestore(), 'platform', 'catalog')))
    await assertSucceeds(deleteDoc(doc(admin, 'cards', 'c1')))
  })
})

describe('khách mời', () => {
  beforeEach(() => seed('c1', 'u1', 'abc'))
  const rsvp = { name: 'Lan', guests: 1, attending: true, wish: 'Chúc mừng', createdAt: serverTimestamp() }

  it('gửi RSVP + lời chúc + tăng rsvpCount; chỉ chủ thiệp đọc RSVP', async () => {
    const guest = env.unauthenticatedContext().firestore()
    const b = writeBatch(guest)
    b.set(doc(guest, 'cards/c1/rsvps/r1'), rsvp)
    b.set(doc(guest, 'cards/c1/wishes/r1'), { name: 'Lan', text: 'Chúc mừng', createdAt: serverTimestamp() })
    b.update(doc(guest, 'cards/c1'), { rsvpCount: increment(1) })
    await assertSucceeds(b.commit())
    await assertFails(getDoc(doc(guest, 'cards/c1/rsvps/r1')))
    await assertFails(getDoc(doc(env.authenticatedContext('u2').firestore(), 'cards/c1/rsvps/r1')))
    await assertSucceeds(getDoc(doc(env.authenticatedContext('u1').firestore(), 'cards/c1/rsvps/r1')))
    await assertSucceeds(getDocs(collection(guest, 'cards/c1/wishes')))
    await assertFails(setDoc(doc(guest, 'cards/c1/rsvps/r2'), { ...rsvp, guests: 99 }))
  })
  it('check-in: chỉ chủ thiệp, chỉ cập nhật giờ check-in', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'cards/c1/rsvps/r1'), { ...rsvp, createdAt: new Date() }))
    await setVip('u1', 30)
    const own = env.authenticatedContext('u1').firestore()
    await assertSucceeds(updateDoc(doc(own, 'cards/c1/rsvps/r1'), { checkedInAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(own, 'cards/c1/rsvps/r1'), { name: 'Đổi' }))
    await assertFails(updateDoc(doc(env.unauthenticatedContext().firestore(), 'cards/c1/rsvps/r1'), { checkedInAt: serverTimestamp() }))
  })
  it('tặng quà: chỉ khi chưa có người tặng', async () => {
    await setVip('u1', 30)
    const own = env.authenticatedContext('u1').firestore()
    await assertSucceeds(setDoc(doc(own, 'cards/c1/gifts/g01'), { name: 'Nồi chiên', link: '', price: 1000000, claimed: false, claimedBy: '' }))
    const guest = env.unauthenticatedContext().firestore()
    await assertFails(updateDoc(doc(guest, 'cards/c1/gifts/g01'), { name: 'Đổi' }))
    await assertSucceeds(updateDoc(doc(guest, 'cards/c1/gifts/g01'), { claimed: true, claimedBy: 'Lan', claimedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(guest, 'cards/c1/gifts/g01'), { claimed: true, claimedBy: 'Mai', claimedAt: serverTimestamp() }))
    await assertFails(setDoc(doc(guest, 'cards/c1/gifts/g02'), { name: 'X', link: '', price: 0, claimed: false, claimedBy: '' }))
  })
  it('yêu cầu bài hát: khách gửi, chỉ chủ thiệp xem', async () => {
    await setVip('u1', 30)
    const guest = env.unauthenticatedContext().firestore()
    await assertSucceeds(setDoc(doc(guest, 'cards/c1/songs/s1'), { song: 'Nơi này có anh', name: 'Lan', createdAt: serverTimestamp() }))
    await assertFails(getDocs(collection(guest, 'cards/c1/songs')))
    await assertSucceeds(getDocs(collection(env.authenticatedContext('u1').firestore(), 'cards/c1/songs')))
  })
  it('album / timeline: chỉ chủ thiệp ghi, tối đa 12 ảnh', async () => {
    const own = env.authenticatedContext('u1').firestore()
    await assertSucceeds(setDoc(doc(own, 'cards/c1/photos/p12'), { src: 'https://x.vn/a.jpg' }))
    await assertFails(setDoc(doc(own, 'cards/c1/photos/p13'), { src: 'https://x.vn/a.jpg' }))
    await assertFails(setDoc(doc(env.authenticatedContext('u2').firestore(), 'cards/c1/photos/p01'), { src: 'https://x.vn/a.jpg' }))
    await assertFails(setDoc(doc(own, 'cards/c1/moments/m01'), { date: '2020-01-01', title: 'Gặp nhau', desc: '', image: '' }))
    await setVip('u1', 30)
    await assertSucceeds(setDoc(doc(own, 'cards/c1/moments/m01'), { date: '2020-01-01', title: 'Gặp nhau', desc: '', image: '' }))
    await assertSucceeds(getDocs(collection(env.unauthenticatedContext().firestore(), 'cards/c1/photos')))
  })
})

describe('gói Thường / VIP', () => {
  it('Thường: tạo tối đa 10 thiệp, thiệp 11 bị chặn; phải tăng bộ đếm', async () => {
    await assertFails(createAs('u1', 'c0', 'khong-dem', {}, false))
    for (let i = 1; i <= 10; i++) await assertSucceeds(createAs('u1', `c${i}`, `thiep-so-${i}`))
    await assertFails(createAs('u1', 'c11', 'thiep-so-11'))
    await assertFails(createAs('u1', 'c11', 'thiep-so-11', {}, false))
    await assertFails(updateDoc(doc(env.authenticatedContext('u1').firestore(), 'users', 'u1'), { cardCount: 0, lastCardId: 'c1' }))
    await assertFails(createAs('u1', 'c11', 'thiep-so-11'))
  })
  it('giới hạn lấy từ platformConfig/plans; VIP không giới hạn; VIP hết hạn = Thường', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'platformConfig/plans'), { freeMaxCards: 1, freeFeatures: { songs: true } }))
    await assertSucceeds(createAs('u1', 'c1', 'mot'))
    await assertFails(createAs('u1', 'c2', 'hai'))
    await setVip('u1', -1)
    await assertFails(createAs('u1', 'c2', 'hai'))
    await setVip('u1', 30)
    await assertSucceeds(createAs('u1', 'c2', 'hai'))
    await assertSucceeds(createAs('u1', 'c3', 'thiep-ba'))
  })
  it('không tự sửa bộ đếm / tự nâng VIP', async () => {
    const db = env.authenticatedContext('u1').firestore()
    await assertFails(updateDoc(doc(db, 'users/u1'), { cardCount: 0, lastCardId: 'x' }))
    await assertFails(setDoc(doc(db, 'vips/u1'), { email: '', expiresAt: new Date(Date.now() + 86400000) }))
    await assertFails(setDoc(doc(db, 'platformConfig/plans'), { freeMaxCards: 100, freeFeatures: {} }))
    const admin = env.authenticatedContext('admin', ADMIN).firestore()
    await assertSucceeds(setDoc(doc(admin, 'vips/u1'), { email: 'u1@test.vn', expiresAt: new Date(Date.now() + 86400000) }))
    await assertSucceeds(setDoc(doc(admin, 'platformConfig/plans'), { freeMaxCards: 5, freeFeatures: { bank: true } }))
    await assertSucceeds(getDoc(doc(env.unauthenticatedContext().firestore(), 'vips/u1')))
  })
  it('Thường không ghi được trường VIP; VIP được; VIP hết hạn vẫn sửa thông tin khác', async () => {
    await assertFails(createAs('u1', 'c1', 'aaa', { liveUrl: 'https://youtube.com/live/x' }))
    await assertFails(createAs('u1', 'c2', 'bbb', { effects: true }))
    await seed('c3', 'u1', 'ccc', { effects: false })
    const own = env.authenticatedContext('u1').firestore()
    await assertFails(updateDoc(doc(own, 'cards/c3'), { color: '#c2185b' }))
    await assertFails(updateDoc(doc(own, 'cards/c3'), { bank: { bin: '970436', accountNo: '0123', accountName: 'A' } }))
    await setVip('u1', 30)
    await assertSucceeds(updateDoc(doc(own, 'cards/c3'), { color: '#c2185b', effects: true, liveUrl: 'https://youtube.com/live/x' }))
    await setVip('u1', -1)
    await assertSucceeds(updateDoc(doc(own, 'cards/c3'), { venueName: 'Đổi chỗ' }))
    await assertFails(updateDoc(doc(own, 'cards/c3'), { font: 'Pacifico' }))
    await assertSucceeds(updateDoc(doc(own, 'cards/c3'), { color: '', font: '' }))
  })
  it('admin tắt RSVP gói Thường thì khách không gửi được; xóa thiệp giảm bộ đếm', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'platformConfig/plans'), { freeMaxCards: 10, freeFeatures: { rsvp: false } }))
    await seed('c1', 'u1', 'abc')
    const guest = env.unauthenticatedContext().firestore()
    await assertFails(setDoc(doc(guest, 'cards/c1/rsvps/r1'), { name: 'Lan', guests: 0, attending: true, wish: '', createdAt: serverTimestamp() }))
    await assertSucceeds(createAs('u1', 'c2', 'xyz'))
    const own = env.authenticatedContext('u1').firestore()
    await assertFails(deleteDoc(doc(own, 'cards/c2')))
    const b = writeBatch(own)
    b.delete(doc(own, 'cards/c2'))
    b.update(doc(own, 'users/u1'), { cardCount: increment(-1), lastCardId: 'c2' })
    await assertSucceeds(b.commit())
  })
})
