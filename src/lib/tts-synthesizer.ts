import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import {
  VOICE_PROFILES,
  VoiceRole,
  cleanTextForSpeech,
  escapeSsmlText,
} from "@/lib/voice-config";

export interface CustomTtsOptions {
  ttsMode?: "neural" | "custom";
  ttsBaseUrl?: string;
  ttsApiKey?: string;
  ttsModel?: string;
  ttsVoice?: string;
}

interface SpokenSegment {
  text: string;
  pauseAfterMs: number;
  rateDelta: number;
  pitchDelta: number;
}

/**
 * Generates compliant silent MPEG-2 Layer III frames matching
 * OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3:
 * Header: FF F3 64 C4 (24kHz, 48kbps, Mono, 144 bytes/frame, 24ms/frame).
 */
function buildMp3Silence(durationMs: number): Buffer {
  const frameCount = Math.max(1, Math.round(durationMs / 24));
  const frame = Buffer.alloc(144, 0);
  frame[0] = 0xff;
  frame[1] = 0xf3;
  frame[2] = 0x64;
  frame[3] = 0xc4;
  return Buffer.concat(Array.from({ length: frameCount }, () => frame));
}

/**
 * Breaks interviewer text into natural spoken clauses with human-like
 * breath pauses and subtle prosody micro-variations (anti-announcer rhythm).
 */
function splitIntoSpokenSegments(
  role: VoiceRole,
  rawText: string
): SpokenSegment[] {
  const cleaned = cleanTextForSpeech(rawText);
  if (!cleaned) return [];

  // Special pacing for the calming breathing guide
  if (role === "breath") {
    const lines = cleaned
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return lines.map((line, idx) => ({
      text: line,
      pauseAfterMs:
        idx === 0 ? 550 : idx === 1 ? 1150 : idx === 2 ? 950 : 0,
      rateDelta: idx === 1 || idx === 2 ? -4 : 0,
      pitchDelta: idx === 2 ? -1 : 0,
    }));
  }

  const paragraphs = cleaned
    .split(/\n\n+/)
    .map((p) => p.replace(/\n/g, " ").trim())
    .filter(Boolean);

  const segments: SpokenSegment[] = [];

  paragraphs.forEach((para, pIdx) => {
    const isLastPara = pIdx === paragraphs.length - 1;

    // Split long paragraphs on sentence punctuation for natural breath breaks
    if (para.length > 42) {
      const sentenceParts = para
        .split(/(?<=[。！？!?……])/)
        .map((s) => s.trim())
        .filter(Boolean);

      // Merge overly short fragments into pairs so we keep <= 4 segments total
      const merged: string[] = [];
      for (const s of sentenceParts) {
        if (
          merged.length > 0 &&
          (merged[merged.length - 1].length < 18 || merged.length >= 3)
        ) {
          merged[merged.length - 1] += s;
        } else {
          merged.push(s);
        }
      }

      merged.forEach((part, sIdx) => {
        const isEndOfPara = sIdx === merged.length - 1;
        segments.push({
          text: part,
          pauseAfterMs: isEndOfPara
            ? isLastPara
              ? 0
              : 480
            : 260,
          rateDelta: pIdx === 0 && sIdx === 0 ? -3 : isLastPara && isEndOfPara ? 1 : 0,
          pitchDelta: isLastPara && isEndOfPara ? 1 : 0,
        });
      });
    } else {
      segments.push({
        text: para,
        pauseAfterMs: isLastPara ? 0 : 480,
        rateDelta: pIdx === 0 ? -3 : 1,
        pitchDelta: pIdx === 0 ? 0 : 1,
      });
    }
  });

  // Cap at 5 segments to keep live synthesis brisk
  if (segments.length <= 5) return segments;
  const head = segments.slice(0, 4);
  const tailText = segments
    .slice(4)
    .map((s) => s.text)
    .join(" ");
  return [
    ...head,
    { text: tailText, pauseAfterMs: 0, rateDelta: 0, pitchDelta: 0 },
  ];
}

function formatSigned(val: number, unit: "%" | "Hz"): string {
  return `${val >= 0 ? "+" : ""}${val}${unit}`;
}

async function synthesizeSegment(
  voiceName: string,
  text: string,
  rate: string,
  pitch: string
): Promise<Buffer> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 12000,
    synthesisTimeoutMs: 25000,
  });

  try {
    await tts.setMetadata(
      voiceName,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
    );

    const { audioStream } = tts.toStream(escapeSsmlText(text), {
      rate,
      pitch,
    });

    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  } finally {
    tts.close();
  }
}

async function tryCustomCloudTts(
  text: string,
  custom?: CustomTtsOptions
): Promise<Buffer | null> {
  if (custom?.ttsMode !== "custom" || !custom.ttsApiKey?.trim()) {
    return null;
  }

  const baseUrl = (
    custom.ttsBaseUrl?.trim() || "https://api.openai.com/v1"
  ).replace(/\/+$/, "");
  const model = custom.ttsModel?.trim() || "gpt-4o-mini-tts";
  const voice = custom.ttsVoice?.trim() || "nova";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    const res = await fetch(`${baseUrl}/audio/speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${custom.ttsApiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        voice,
        input: cleanTextForSpeech(text),
        response_format: "mp3",
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return arr.byteLength > 512 ? Buffer.from(arr) : null;
  } catch {
    return null;
  }
}

/**
 * Synthesizes natural, conversational Chinese speech with real breath pauses
 * and subtle clause-level prosody variation.
 */
export async function synthesizeNaturalSpeech(
  role: VoiceRole,
  rawText: string,
  customTts?: CustomTtsOptions
): Promise<Buffer> {
  // Optional ultra-realistic commercial TTS if user configured one
  const cloudBuf = await tryCustomCloudTts(rawText, customTts);
  if (cloudBuf) return cloudBuf;

  const profile = VOICE_PROFILES[role];
  const segments = splitIntoSpokenSegments(role, rawText);
  if (segments.length === 0) {
    throw new Error("No speakable text");
  }

  const parts: Buffer[] = [];

  for (const seg of segments) {
    const rate = formatSigned(profile.baseRateOffset + seg.rateDelta, "%");
    const pitch = formatSigned(profile.basePitchOffset + seg.pitchDelta, "Hz");

    const buf = await synthesizeSegment(profile.voiceName, seg.text, rate, pitch);
    if (buf.length > 0) {
      parts.push(buf);
      if (seg.pauseAfterMs > 0) {
        parts.push(buildMp3Silence(seg.pauseAfterMs));
      }
    }
  }

  return Buffer.concat(parts);
}
