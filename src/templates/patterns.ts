export const dots = (c: string) => `radial-gradient(${c} 1px, transparent 1.5px) 0 0/18px 18px`
export const grid = (c: string) => `linear-gradient(${c} 1px, transparent 1px) 0 0/24px 24px, linear-gradient(90deg, ${c} 1px, transparent 1px) 0 0/24px 24px`
export const diag = (c: string) => `repeating-linear-gradient(45deg, ${c} 0 2px, transparent 2px 14px)`
export const glow = (a: string, b: string) => `radial-gradient(circle at 15% 10%, ${a}, transparent 45%), radial-gradient(circle at 85% 90%, ${b}, transparent 45%)`
