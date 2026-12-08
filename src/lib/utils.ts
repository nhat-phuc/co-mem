import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount)
}

export function generateUserCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'CM-'
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function generateTreeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'TREE-'
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function generateOrderCode(): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `ORD${date}${rand}`
}

export function getTreeStage(waterDrops: number): 'SEED' | 'SEEDLING' | 'GROWING' | 'COMPLETED' {
  if (waterDrops >= 300) return 'COMPLETED'
  if (waterDrops >= 150) return 'GROWING'
  if (waterDrops >= 50) return 'SEEDLING'
  return 'SEED'
}

export function getStageLabel(stage: string): string {
  const map: Record<string, string> = {
    SEED: 'Gieo hạt',
    SEEDLING: 'Cây con',
    GROWING: 'Cây trưởng thành',
    COMPLETED: 'Hoàn thành',
  }
  return map[stage] || stage
}

export function getRegionLabel(region: string): string {
  const map: Record<string, string> = {
    NORTH: 'Miền Bắc',
    CENTRAL: 'Miền Trung',
    SOUTH: 'Miền Nam',
  }
  return map[region] || region
}
