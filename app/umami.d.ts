export {};

declare global {
  interface Window {
    umami?: {
      track: (
        eventName?: string | Record<string, unknown>,
        eventData?: Record<string, unknown>,
      ) => void;
      identify: (
        idOrData?: string | Record<string, unknown>,
        data?: Record<string, unknown>,
      ) => void;
    };
  }
}
