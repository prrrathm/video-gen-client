const SESSION_TOKEN_KEY = "video-gen-session-token"

export async function initSession(): Promise<void> {
  try {
    if (localStorage.getItem(SESSION_TOKEN_KEY)) return
    const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
    const r = await fetch('${base}/auth/sessions/me', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service: "video-gen" }),
    })
    if (!r.ok) return
    const d = await r.json()
    localStorage.setItem(SESSION_TOKEN_KEY, d.session_token)
  } catch {}
}
