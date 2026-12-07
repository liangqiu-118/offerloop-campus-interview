"use client";

import pregenManifest from "@/data/pregen-audio-manifest.json";
import {
  BREATH_GUIDE_TEXT,
  VOICE_PROFILES,
  VoiceRole,
  cleanTextForSpeech,
  computeVoiceCacheKey,
} from "@/lib/voice-config";
import { AiConfig, InterviewerPersona } from "@/types/offerloop";

const staticManifest = pregenManifest as Record<string, string>;
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

export interface VoicePlayCallbacks {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

class NeuralVoicePlayer {
  private currentAudio: HTMLAudioElement | null = null;
  private currentAbort: AbortController | null = null;
  private blobCache = new Map<string, string>();
  private activeToken = 0;
  private playbackRate = 1.0;

  public getPlaybackRate(): number {
    return this.playbackRate;
  }

  public setPlaybackRate(rate: number): void {
    this.playbackRate = rate;
    if (this.currentAudio) {
      this.currentAudio.playbackRate = rate;
    }
  }

  public stop(): void {
    this.activeToken += 1;
    if (this.currentAbort) {
      this.currentAbort.abort();
      this.currentAbort = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = "";
      } catch {
        // Ignore cleanup errors
      }
      this.currentAudio = null;
    }
  }

  private playUrl(
    url: string,
    token: number,
    callbacks?: VoicePlayCallbacks,
    applyRate = true
  ): Promise<void> {
    return new Promise((resolve) => {
      if (token !== this.activeToken || typeof window === "undefined") {
        resolve();
        return;
      }

      const audio = new Audio(url);
      audio.preload = "auto";
      audio.playbackRate = applyRate ? this.playbackRate : 1.0;
      this.currentAudio = audio;

      audio.onplay = () => {
        if (token === this.activeToken) {
          callbacks?.onStart?.();
        }
      };

      audio.onended = () => {
        if (token === this.activeToken) {
          this.currentAudio = null;
          callbacks?.onEnd?.();
        }
        resolve();
      };

      audio.onerror = () => {
        if (token === this.activeToken) {
          this.currentAudio = null;
          callbacks?.onEnd?.();
          callbacks?.onError?.("音频播放受限，可点击消息上的「重听」按钮手动播放");
        }
        resolve();
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (token === this.activeToken) {
            this.currentAudio = null;
            callbacks?.onEnd?.();
            callbacks?.onError?.("浏览器拦截了自动播音，点击消息上的「重听」即可收听");
          }
          resolve();
        });
      }
    });
  }

  /** Play interviewer speech: instant offline pregen MP3 -> session cache -> live TTS */
  public async playSpeech(
    role: VoiceRole,
    text: string,
    callbacks?: VoicePlayCallbacks,
    aiConfig?: AiConfig
  ): Promise<void> {
    if (typeof window === "undefined" || !text.trim()) return;

    this.stop();
    const token = this.activeToken;
    const useCustomTts =
      aiConfig?.ttsMode === "custom" && Boolean(aiConfig.ttsApiKey?.trim());
    const key = computeVoiceCacheKey(role, text);
    const cacheKey = useCustomTts ? `custom::${key}` : key;

    // 1. Instant offline static pre-generated MP3 (prefixed with BASE_PATH for GitHub Pages!)
    if (!useCustomTts) {
      const staticPath = staticManifest[key];
      if (staticPath) {
        await this.playUrl(
          `${BASE_PATH}${staticPath}`,
          token,
          callbacks,
          role !== "breath"
        );
        return;
      }
    }

    // 2. Session Blob cache
    const cachedBlob = this.blobCache.get(cacheKey);
    if (cachedBlob) {
      await this.playUrl(cachedBlob, token, callbacks, role !== "breath");
      return;
    }

    // 3. Static export mode (GitHub Pages): try direct custom Cloud TTS if configured, else quiet text mode
    if (IS_STATIC_EXPORT) {
      if (useCustomTts && aiConfig?.ttsApiKey?.trim()) {
        callbacks?.onLoading?.();
        try {
          const baseUrl = (
            aiConfig.ttsBaseUrl?.trim() || "https://api.openai.com/v1"
          ).replace(/\/+$/, "");
          const res = await fetch(`${baseUrl}/audio/speech`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${aiConfig.ttsApiKey.trim()}`,
            },
            body: JSON.stringify({
              model: aiConfig.ttsModel?.trim() || "gpt-4o-mini-tts",
              voice: aiConfig.ttsVoice?.trim() || "nova",
              input: cleanTextForSpeech(text),
              response_format: "mp3",
            }),
          });
          if (res.ok && token === this.activeToken) {
            const blob = await res.blob();
            const objectUrl = URL.createObjectURL(blob);
            this.blobCache.set(cacheKey, objectUrl);
            await this.playUrl(objectUrl, token, callbacks, role !== "breath");
            return;
          }
        } catch {
          // Ignore and show gentle info
        }
      }
      callbacks?.onEnd?.();
      return;
    }

    // 4. Full-stack server mode: live synthesis via /api/tts
    callbacks?.onLoading?.();
    const abort = new AbortController();
    this.currentAbort = abort;

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          text,
          customTts: useCustomTts
            ? {
                ttsMode: aiConfig?.ttsMode,
                ttsBaseUrl: aiConfig?.ttsBaseUrl,
                ttsApiKey: aiConfig?.ttsApiKey,
                ttsModel: aiConfig?.ttsModel,
                ttsVoice: aiConfig?.ttsVoice,
              }
            : undefined,
        }),
        signal: abort.signal,
      });

      if (token !== this.activeToken) return;
      if (!res.ok) {
        callbacks?.onEnd?.();
        callbacks?.onError?.("动态新回复将以文字形式展示");
        return;
      }

      const blob = await res.blob();
      if (token !== this.activeToken) return;

      const objectUrl = URL.createObjectURL(blob);
      this.blobCache.set(cacheKey, objectUrl);
      this.currentAbort = null;

      await this.playUrl(objectUrl, token, callbacks, role !== "breath");
    } catch {
      if (token === this.activeToken) {
        callbacks?.onEnd?.();
      }
    }
  }

  public async playPersonaPreview(
    persona: InterviewerPersona,
    callbacks?: VoicePlayCallbacks,
    aiConfig?: AiConfig
  ): Promise<void> {
    await this.playSpeech(
      persona,
      VOICE_PROFILES[persona].previewText,
      callbacks,
      aiConfig
    );
  }

  public async playBreathGuide(callbacks?: VoicePlayCallbacks): Promise<void> {
    await this.playSpeech("breath", BREATH_GUIDE_TEXT, callbacks);
  }
}

export const voicePlayer = new NeuralVoicePlayer();
