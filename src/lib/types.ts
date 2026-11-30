import type { Timestamp } from 'firebase/firestore'

export interface BankInfo {
  bin: string
  accountNo: string
  accountName: string
}

export interface CardData {
  ownerUid: string
  ownerEmail: string
  slug: string
  template: string
  title: string
  groom: string
  bride: string
  host: string
  tagline: string
  /** Giờ Việt Nam dạng 'YYYY-MM-DDTHH:mm'. */
  eventAt: string
  venueName: string
  venueAddress: string
  mapUrl: string
  message: string
  avatar: string
  color: string
  font: string
  effects: boolean
  music: string
  liveUrl: string
  bank: BankInfo
  hidden: boolean
  views: number
  rsvpCount: number
  createdAt?: Timestamp | null
  updatedAt?: Timestamp | null
}

export interface Card extends CardData {
  id: string
}

export interface Photo {
  id: string
  src: string
}

export interface Moment {
  id: string
  date: string
  title: string
  desc: string
  image: string
}

export interface Gift {
  id: string
  name: string
  link: string
  price: number
  claimed: boolean
  claimedBy: string
}

export interface Rsvp {
  id: string
  name: string
  guests: number
  attending: boolean
  wish: string
  createdAt?: Timestamp | null
  checkedInAt?: Timestamp | null
}

export interface Wish {
  id: string
  name: string
  text: string
  createdAt?: Timestamp | null
}

export interface SongReq {
  id: string
  song: string
  name: string
  createdAt?: Timestamp | null
}

export interface CardExtras {
  photos: Photo[]
  moments: Moment[]
  gifts: Gift[]
  wishes: Wish[]
}

export const LIMITS = {
  photos: 12,
  moments: 20,
  gifts: 30,
  imageKB: 200,
} as const
