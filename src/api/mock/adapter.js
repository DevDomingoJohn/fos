import { AxiosError } from 'axios'
import { loadDb, saveDb } from './db.js'
import { ApiError, routes } from './handlers.js'

function parseBody(data) {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function networkDelay() {
  return 260 + Math.random() * 300
}

export default function mockAdapter(config) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      try {
        const method = (config.method ?? 'get').toUpperCase()
        const path = (config.url ?? '')
          .split('?')[0]
          .replace(/\/+$/, '') || '/'

        const route = routes.find(
          (entry) => entry.method === method && entry.pattern.test(path),
        )
        if (!route) {
          throw new ApiError(404, `No mock endpoint for ${method} ${path}`)
        }

        const match = path.match(route.pattern)
        const ctx = {
          config,
          db: loadDb(),
          body: parseBody(config.data),
          query: config.params ?? {},
          params: match.slice(1),
          dirty: false,
        }

        const result = route.handler(ctx)
        if (ctx.dirty) saveDb(ctx.db)

        resolve({
          data: result.data,
          status: result.status ?? 200,
          statusText: 'OK',
          headers: {},
          config,
          request: {},
        })
      } catch (error) {
        if (import.meta.env.DEV && !(error instanceof ApiError)) {
          console.error('[mock-api]', config.method, config.url, error)
        }
        const status = error instanceof ApiError ? error.status : 500
        const message =
          error instanceof ApiError ? error.message : 'Something went wrong in the kitchen.'
        const payload = {
          message,
          ...(error.details ? { errors: error.details } : {}),
        }
        reject(
          new AxiosError(
            message,
            'ERR_BAD_REQUEST',
            config,
            null,
            {
              data: payload,
              status,
              statusText: 'Error',
              headers: {},
              config,
            },
          ),
        )
      }
    }, networkDelay())
  })
}
