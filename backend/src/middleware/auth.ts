import type { NextFunction, Request, Response } from 'express'

import { verifyAccessToken } from '../lib/jwt.js'

export function requireAuth(request: Request, response: Response, next: NextFunction) {
  const authorization = request.headers.authorization

  if (!authorization?.startsWith('Bearer ')) {
    return response.status(401).json({
      message: 'Authentication token is required.',
    })
  }

  const token = authorization.slice('Bearer '.length)

  try {
    const payload = verifyAccessToken(token)

    request.auth = {
      userId: payload.sub,
      email: payload.email,
    }

    return next()
  } catch {
    return response.status(401).json({
      message: 'Authentication token is invalid or expired.',
    })
  }
}
