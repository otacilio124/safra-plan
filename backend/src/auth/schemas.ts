import { z } from 'zod'

export const signUpSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8).max(72),
})

export const loginSchema = signUpSchema
