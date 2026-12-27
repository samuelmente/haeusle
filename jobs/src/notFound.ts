import { ClientResponseError } from 'pocketbase'

export function ignoreNotFound(error: unknown): null {
  if (error instanceof ClientResponseError && error.status === 404) return null
  throw error
}
