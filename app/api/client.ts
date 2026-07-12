const SESSION_TOKEN_KEY = 'video-gen-session-token'
const ACCESS_TOKEN_KEY = 'video-gen-access-token'

export class HttpClient {
  baseUrl: string
  defaultTimeout: number = 30000

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
  }

  getAccessToken(): string | null { try { return localStorage.getItem(ACCESS_TOKEN_KEY) } catch { return null } }
  setAccessToken(token: string): void { try { localStorage.setItem(ACCESS_TOKEN_KEY, token) } catch {} }
  clearAccessToken(): void { try { localStorage.removeItem(ACCESS_TOKEN_KEY) } catch {} }
  getSessionToken(): string | null { try { return localStorage.getItem(SESSION_TOKEN_KEY) } catch { return null } }
  setSessionToken(token: string): void { try { localStorage.setItem(SESSION_TOKEN_KEY, token) } catch {} }
  clearSessionToken(): void { try { localStorage.removeItem(SESSION_TOKEN_KEY) } catch {} }

  async request<T>(method: string, path: string, body?: unknown, options?: { timeout?: number; headers?: Record<string, string> }): Promise<T> {
    const controller = new AbortController()
    const timeout = options?.timeout || this.defaultTimeout
    const timeoutId = setTimeout(() => controller.abort(), timeout)
    const url = `${this.baseUrl}${path}`
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...options?.headers }
    const at = this.getAccessToken()
    if (at) headers['Authorization'] = `Bearer ${at}`
    const st = this.getSessionToken()
    if (st) headers['X-Session-Token'] = st
    try {
      const r = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: controller.signal })
      const t = await r.text()
      if (!r.ok) {
        let msg: string
        try { const o = JSON.parse(t); msg = o?.error || o?.message || `HTTP ${r.status}` } catch { msg = `HTTP ${r.status}${t ? ': ' + t : ''}` }
        throw new Error(msg)
      }
      return t ? JSON.parse(t) : null as T
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') throw new Error('Request timeout')
      throw e
    } finally { clearTimeout(timeoutId) }
  }

  post<T>(path: string, body?: unknown): Promise<T> { return this.request<T>('POST', path, body) }
  get<T>(path: string): Promise<T> { return this.request<T>('GET', path) }
}

export const httpClient = new HttpClient()
