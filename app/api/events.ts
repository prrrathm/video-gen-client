const SESSION_TOKEN_KEY = "video-gen-session-token"
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"

async function postEvent(body: Record<string, unknown>): Promise<void> {
  try {
    const t = localStorage.getItem(SESSION_TOKEN_KEY)
    const h: Record<string, string> = { "Content-Type": "application/json" }
    if (t) h["X-Session-Token"] = t
    await fetch(`${API_BASE}/events`, { method: "POST", headers: h, body: JSON.stringify(body) })
  } catch {}
}

export async function trackClick(element: string, metadata?: Record<string, unknown>): Promise<void> {
  return postEvent({ event_type: "click", element, path: window.location.pathname, metadata });
}

export async function trackPageVisit(path: string): Promise<void> {
  return postEvent({ event_type: "page-visit", path });
}
