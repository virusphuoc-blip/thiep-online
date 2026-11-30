import { useCallback, useEffect, useState } from 'react'
import { firebaseConfigured } from './firebase'
import { DEFAULT_PLANS, effectivePlan, featuresFor, type Features, type Plan, type PlansConfig } from './plans'

let plansCache: Promise<PlansConfig> | null = null

export function loadPlans(fresh = false): Promise<PlansConfig> {
  if (!firebaseConfigured) return Promise.resolve(DEFAULT_PLANS)
  if (!plansCache || fresh) plansCache = import('./db').then((db) => db.getPlans())
  return plansCache
}

export interface OwnerPlan {
  loading: boolean
  plan: Plan
  vipExpiresAt: number | null
  plans: PlansConfig
  features: Features
  reload: () => void
}

/** Gói hiệu lực của một chủ thiệp (VIP hết hạn = Thường) + công tắc tính năng gói Thường. */
export function useOwnerPlan(uid: string | null | undefined): OwnerPlan {
  const [state, setState] = useState<{ uid: string; vip: number | null; plans: PlansConfig } | null>(null)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!uid || !firebaseConfigured) return
    let alive = true
    Promise.all([import('./db').then((db) => db.getVipExpiry(uid)), loadPlans(tick > 0)]).then(([vip, plans]) => {
      if (alive) setState({ uid, vip, plans })
    })
    return () => {
      alive = false
    }
  }, [uid, tick])
  const reload = useCallback(() => setTick((t) => t + 1), [])
  const ready = !!state && state.uid === uid
  const plans = ready ? state.plans : DEFAULT_PLANS
  const plan = ready ? effectivePlan(state.vip) : 'free'
  return { loading: !!uid && firebaseConfigured && !ready, plan, vipExpiresAt: ready ? state.vip : null, plans, features: featuresFor(plan, plans), reload }
}
