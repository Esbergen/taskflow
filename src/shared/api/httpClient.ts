/** Error thrown for every non-2xx response, so callers get one predictable error shape. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export interface RequestOptions {
  signal?: AbortSignal
}

/**
 * Minimal REST client. Feature API modules depend on this interface (not on fetch),
 * so the transport can be replaced or faked in tests without touching business logic.
 */
export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
}

interface HttpClientConfig {
  baseUrl: string
  /** Called before every request; returns the bearer token if the user is logged in. */
  getToken: () => string | null
}

export function createHttpClient({ baseUrl, getToken }: HttpClientConfig): HttpClient {
  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' })
    if (body !== undefined) headers.set('Content-Type', 'application/json')
    const token = getToken()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: options?.signal,
      })
    } catch (error) {
      // Cancelled requests are not errors for the user - let the caller ignore them.
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      throw new ApiError(0, 'Network error: the server is unreachable')
    }

    const data: unknown =
      response.status === 204 ? null : await response.json().catch(() => null)

    if (!response.ok) {
      const message =
        (data as { message?: string } | null)?.message ??
        `Request failed with status ${response.status}`
      throw new ApiError(response.status, message)
    }
    return data as T
  }

  return {
    get: <T>(path: string, options?: RequestOptions) =>
      request<T>('GET', path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('POST', path, body, options),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PATCH', path, body, options),
  }
}

/** Converts anything thrown into a message that can be shown in the UI. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Unexpected error'
}
