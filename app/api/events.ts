export async function trackClick(
  element: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  try {
    if (typeof window === "undefined") return;
    window.umami?.track(element, metadata);
  } catch {
    // silent — event tracking is optional
  }
}

export async function trackPageVisit(_path: string): Promise<void> {
  // Umami tracks page views and SPA route changes automatically.
}
