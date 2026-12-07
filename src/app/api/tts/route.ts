import { NextRequest, NextResponse } from "next/server";
import {
  VOICE_PROFILES,
  VoiceRole,
  cleanTextForSpeech,
  computeVoiceCacheKey,
} from "@/lib/voice-config";
import {
  CustomTtsOptions,
  synthesizeNaturalSpeech,
} from "@/lib/tts-synthesizer";

export const runtime = "nodejs";

const MAX_CACHE_ITEMS = 80;
const audioCache = new Map<string, Buffer>();

function getCached(key: string): Buffer | undefined {
  const hit = audioCache.get(key);
  if (hit) {
    audioCache.delete(key);
    audioCache.set(key, hit);
  }
  return hit;
}

function setCached(key: string, buf: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ITEMS) {
    const oldest = audioCache.keys().next().value;
    if (oldest) audioCache.delete(oldest);
  }
  audioCache.set(key, buf);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text?: string;
      role?: VoiceRole;
      customTts?: CustomTtsOptions;
    };
    const role: VoiceRole =
      body.role && body.role in VOICE_PROFILES ? body.role : "gentle";
    const cleaned = cleanTextForSpeech(body.text || "").slice(0, 600);

    if (!cleaned) {
      return NextResponse.json({ error: "Empty text" }, { status: 400 });
    }

    const useCustom =
      body.customTts?.ttsMode === "custom" && Boolean(body.customTts.ttsApiKey?.trim());
    const cacheKey = `${useCustom ? "custom" : "neural"}::${computeVoiceCacheKey(role, cleaned)}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return new NextResponse(new Uint8Array(cached), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=3600",
          "X-TTS-Cache": "HIT",
        },
      });
    }

    const buffer = await synthesizeNaturalSpeech(role, cleaned, body.customTts);
    if (buffer.length < 512) {
      return NextResponse.json(
        { error: "Empty synthesis result" },
        { status: 502 }
      );
    }

    setCached(cacheKey, buffer);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
        "X-TTS-Cache": "MISS",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Neural TTS unavailable" },
      { status: 503 }
    );
  }
}
