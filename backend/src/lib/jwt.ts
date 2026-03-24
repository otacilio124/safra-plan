import jwt from 'jsonwebtoken'

import { env } from '../config.js'

type AuthPayload = {
  sub: string
  email: string
}

export function signAccessToken(payload: AuthPayload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '7d',
  })
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_SECRET) as AuthPayload
}
