/// <reference types="astro/client" />

interface Window {
  umami?: {
    track(
      name?: string | ((props: Record<string, unknown>) => Record<string, unknown>),
      data?: Record<string, string>,
    ): Promise<unknown>;
  };
  __trackEvent?: (
    name: string,
    data: Record<string, string>,
    options?: { persist?: boolean },
  ) => void;
  __waitForUmami?: (timeoutMs: number) => Promise<boolean>;
}
