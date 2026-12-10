import { supabase } from "@/integrations/supabase/client";

const defaultBase = "https://evelyn-eraser-api.kevinwong127.workers.dev";

export const AI_API_BASE_URL = (import.meta.env.VITE_AI_API_BASE_URL || defaultBase).replace(/\/+$/, "");

export function aiFunctionUrl(name: string): string {
  return `${AI_API_BASE_URL}/${name}`;
}

export async function invokeAiFunction<T>(name: string, body: unknown, timeoutMs = 120000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "guest";
  const { data: { session } } = await supabase.auth.getSession();
  const authToken = session?.access_token || publishableKey;

  try {
    const response = await fetch(aiFunctionUrl(name), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
        apikey: publishableKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || `Request failed: ${response.status}`) as Error & { status?: number };
      error.status = response.status;
      throw error;
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}
