import { z } from 'zod'

export const signUpSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  fullName: z.string().trim().min(3).max(120).optional(),
  password: z.string().min(8).max(72),
})

export const loginSchema = signUpSchema.pick({
  email: true,
  password: true,
})
