import { setRuntimeEnv } from "./functions/_shared/env.ts";
import { handler as eraseHandwriting } from "./functions/erase-handwriting/index.ts";
import { handler as extractText } from "./functions/extract-text/index.ts";
import { handler as scanOptimize } from "./functions/scan-optimize/index.ts";
import { handler as rebuildWorksheet } from "./functions/rebuild-worksheet/index.ts";
import { handler as checkHomework } from "./functions/check-homework/index.ts";
import { handler as elevenlabsTts } from "./functions/elevenlabs-tts/index.ts";

const routes: Record<string, (req: Request) => Promise<Response>> = {
  "erase-handwriting": eraseHandwriting,
  "extract-text": extractText,
  "scan-optimize": scanOptimize,
  "rebuild-worksheet": rebuildWorksheet,
  "check-homework": checkHomework,
  "elevenlabs-tts": elevenlabsTts,
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function app(req: Request): Response | Promise<Response> {
  const url = new URL(req.url);
  if (url.pathname === "/" || url.pathname === "/health") {
    return json({ status: "ok", backend: "cloudflare" });
  }

  // Accept both /function-name and the existing /functions/v1/function-name shape.
  const routeName = url.pathname.replace(/^\/(?:functions\/v1\/)?/, "").replace(/\/$/, "");
  const handler = routes[routeName];
  if (!handler) return json({ error: "Function not found" }, 404);
  return handler(req);
}

export type WorkerEnv = Record<string, string | undefined>;

export default {
  fetch(request: Request, env: WorkerEnv): Response | Promise<Response> {
    setRuntimeEnv(env);
    return app(request);
  },
};
