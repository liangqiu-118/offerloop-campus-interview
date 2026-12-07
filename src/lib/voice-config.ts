import { InterviewerPersona } from "@/types/offerloop";

export type VoiceRole = InterviewerPersona | "breath";

export interface VoiceProfile {
  role: VoiceRole;
  voiceName: string;
  displayName: string;
  voiceDesc: string;
  baseRateOffset: number; // percentage offset, e.g. -5 means "-5%"
  basePitchOffset: number; // Hz offset
  previewText: string;
}

export const VOICE_PROFILES: Record<VoiceRole, VoiceProfile> = {
  gentle: {
    role: "gentle",
    voiceName: "zh-CN-XiaoxiaoNeural",
    displayName: "晓晓 · 温润导师声线",
    voiceDesc: "带自然呼吸停顿的温和女声，舒缓减压",
    baseRateOffset: -5,
    basePitchOffset: 0,
    previewText:
      "嗨，你好呀，先放轻松。\n\n咱们今天就是一次零压力的模拟聊天，我会陪你一步步把简历里的闪光点聊出来。",
  },
  strict: {
    role: "strict",
    voiceName: "zh-CN-YunxiNeural",
    displayName: "云希 · 真人业务主管",
    voiceDesc: "自然松弛但不失专业的年轻业务男声",
    baseRateOffset: 0,
    basePitchOffset: -2,
    previewText:
      "你好，那咱们就直接进入正题吧。\n\n待会儿我会顺着你的项目细节多追问几句，不用慌，把你真实做过的讲清楚就行。",
  },
  hr: {
    role: "hr",
    voiceName: "zh-CN-XiaoyiNeural",
    displayName: "晓伊 · 亲和 HR 学姐",
    voiceDesc: "轻快口语化、像面对面交流的自然女声",
    baseRateOffset: -2,
    basePitchOffset: 1,
    previewText:
      "哈喽，很高兴见到你！别拘束哈。\n\n咱们就像平时聊天一样，待会儿一起聊聊你在大学里最有成就感的故事吧。",
  },
  breath: {
    role: "breath",
    voiceName: "zh-CN-XiaoxiaoNeural",
    displayName: "舒缓定心引导",
    voiceDesc: "契合呼吸节奏的慢速放松引导",
    baseRateOffset: -14,
    basePitchOffset: -2,
    previewText:
      "放轻松……\n\n跟着圆环，慢慢吸气……\n\n好，再缓缓呼气……\n\n这只是一次安全彩排，你已经准备得很好了。",
  },
};

export const BREATH_GUIDE_TEXT = VOICE_PROFILES.breath.previewText;

/** Strip emojis & bracket noise while keeping natural paragraph breaks for breath pauses */
export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/[「」『』【】]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Escape XML entities before sending to SSML-based neural TTS */
export function escapeSsmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Deterministic FNV-1a 32-bit hash for matching pre-generated offline audio files */
export function computeVoiceCacheKey(role: VoiceRole, text: string): string {
  const normalized = `v2::${role}::${cleanTextForSpeech(text)}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `${role}-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}
