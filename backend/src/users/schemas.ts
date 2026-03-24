import { z } from 'zod'

export const createManagedUserSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8).max(72),
  role: z.enum(['ADMIN', 'MANAGER', 'VIEWER']),
  accessibleFarmIds: z.array(z.string().cuid()).default([]),
})
