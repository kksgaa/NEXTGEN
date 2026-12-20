"use client";

import Script from "next/script";
import {
  BOT_ID,
  BOTPRESS_CONFIG_URL,
  BOTPRESS_CSS_URL,
  BOTPRESS_SCRIPT_URL,
  BRAND_COLOR_OVERRIDE,
  RUNTIME_URL,
} from "@/lib/chatbot";

interface BotpressConfigResponse {
  webchat?: Record<string, unknown>;
}

async function mountWebchat(): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.__nextgenWebchatMounted) return;

  window.__nextgenWebchatMounted = true;

  try {
    const res = await fetch(BOTPRESS_CONFIG_URL);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as BotpressConfigResponse;
    const api = window.VdkEdgeWebchat;
    if (!api || typeof api.mount !== "function") {
      throw new Error("VdkEdgeWebchat.mount is not available");
    }

    const mountOptions: Record<string, unknown> = {
      ...(data.webchat ?? {}),
      ...(BRAND_COLOR_OVERRIDE ? { color: BRAND_COLOR_OVERRIDE } : {}),
      mode: "bubble",
      baseUrl: RUNTIME_URL,
      botId: BOT_ID,
    };

    api.mount(mountOptions);
  } catch (error) {
    window.__nextgenWebchatMounted = false;
    console.error("[Botpress Webchat] Gagal memuat widget:", error);
  }
}

export default function BotpressWebchat() {
  return (
    <>
      <link rel="stylesheet" href={BOTPRESS_CSS_URL} precedence="default" />
      <Script
        src={BOTPRESS_SCRIPT_URL}
        strategy="lazyOnload"
        onReady={() => {
          void mountWebchat();
        }}
      />
    </>
  );
}

