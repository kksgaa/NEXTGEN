import { NEXTGEN_CONTACT } from "@/lib/contact";

export type ChatbotProvider = "botpress" | "custom";

export const RUNTIME_URL = "https://vdk-viber-runtime-prod.bot.botpress.host";
export const BOT_ID = "a8760c1b-7500-4884-bae1-6ef1bb83a2fd";

export const BOTPRESS_SCRIPT_URL = `${RUNTIME_URL}/edge/webchat.js`;
export const BOTPRESS_CSS_URL = `${RUNTIME_URL}/edge/webchat.css`;
export const BOTPRESS_CONFIG_URL = `${RUNTIME_URL}/edge/bots/${BOT_ID}/config`;

/**
 * Opsional: isi dengan kode warna hex (mis. "#2589C8") bila ingin menimpa
 * warna dari konfigurasi Botpress. Biarkan kosong untuk memakai warna default bot.
 */
export const BRAND_COLOR_OVERRIDE = "";

export const CHATBOT_PROVIDER: ChatbotProvider =
  process.env.NEXT_PUBLIC_CHATBOT_PROVIDER === "custom" ? "custom" : "botpress";

declare global {
  interface VdkEdgeWebchatAPI {
    mount: (options: Record<string, unknown>) => unknown;
    [key: string]: unknown;
  }

  interface Window {
    VdkEdgeWebchat?: VdkEdgeWebchatAPI;
    __nextgenWebchatMounted?: boolean;
  }
}

let hasLoggedBotpressApi = false;

function buildWhatsAppUrl(question?: string): string {
  const digits = NEXTGEN_CONTACT.phone.replace(/[^0-9]/g, "");
  const base = `https://wa.me/${digits}`;
  if (!question?.trim()) return base;
  return `${base}?text=${encodeURIComponent(question.trim())}`;
}

export function openChat(question?: string): void {
  if (typeof window === "undefined") return;

  if (CHATBOT_PROVIDER === "custom") {
    window.dispatchEvent(
      new CustomEvent(
        "open-nextgen-chat",
        question ? { detail: { question } } : undefined
      )
    );
    return;
  }

  if (process.env.NODE_ENV === "development" && !hasLoggedBotpressApi) {
    hasLoggedBotpressApi = true;
    console.info(Object.keys(window.VdkEdgeWebchat ?? {}));
  }

  window.open(buildWhatsAppUrl(question), "_blank", "noopener,noreferrer");
}

