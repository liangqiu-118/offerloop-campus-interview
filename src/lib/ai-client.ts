import {
  AiConfig,
  CompanyProfile,
  DiffSuggestion,
  InterviewMessage,
  InterviewReview,
  InterviewerPersona,
  JdAnalysis,
  PrepQuestion,
  ResumeData,
  TrackId,
} from "@/types/offerloop";
import {
  demoAnalyzeJd,
  demoGeneratePrepQuestions,
  demoGenerateReview,
  demoGenerateWriteBack,
  demoInterviewTurn,
  demoPolishBullet,
} from "@/data/presets";
import { demoAnalyzeCompany } from "@/data/company-profiles";
import { parseResumeTextLocally } from "@/lib/resume-parser";

const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

const briefBeat = () => new Promise((r) => setTimeout(r, 260));

async function callBrowserLlm(
  aiConfig: AiConfig | undefined,
  systemPrompt: string,
  userPrompt: string,
  expectJson: boolean
): Promise<string | null> {
  if (aiConfig?.mode !== "custom" || !aiConfig.apiKey?.trim()) return null;
  const baseUrl = (aiConfig.baseUrl?.trim() || "https://api.deepseek.com/v1").replace(
    /\/+$/,
    ""
  );
  const model = aiConfig.model?.trim() || "deepseek-chat";
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        ...(expectJson ? { response_format: { type: "json_object" } } : {}),
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return json.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

function safeJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(
      raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim()
    ) as T;
  } catch {
    return null;
  }
}

async function postAiOrFallback<T>(
  payload: Record<string, unknown>,
  localFallback: () => Promise<{ source: "llm" | "demo"; data: T }>
): Promise<{ source: "llm" | "demo"; data: T }> {
  if (!IS_STATIC_EXPORT) {
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return (await res.json()) as { source: "llm" | "demo"; data: T };
      }
    } catch {
      // Gracefully fall back to client engine if server route unavailable
    }
  }
  await briefBeat();
  return localFallback();
}

export async function aiPolishBullet(params: {
  bullet: string;
  expTitle: string;
  trackId: TrackId;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<{ improved: string; reason: string }>(
    { action: "star_polish", ...params },
    async () => {
      const raw = await callBrowserLlm(
        params.aiConfig,
        '你是温暖专业的大学生求职简历导师。用 STAR 法则润色学生经历，只返回严格 JSON：{"improved":"润色后文案","reason":"一句话说明亮点"}。',
        `经历：${params.expTitle}\n原句：${params.bullet}`,
        true
      );
      const parsed = safeJson<{ improved: string; reason: string }>(raw);
      if (parsed?.improved) return { source: "llm", data: parsed };
      return {
        source: "demo",
        data: demoPolishBullet(params.bullet, params.expTitle, params.trackId),
      };
    }
  );
}

export async function aiParseResumeText(params: {
  rawResumeText: string;
  sourceFileName?: string;
  resume?: ResumeData;
  trackId: TrackId;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<ResumeData>(
    { action: "parse_resume", ...params },
    async () => {
      const raw = await callBrowserLlm(
        params.aiConfig,
        "将简历原文解析为严格 JSON（包含 name,targetRole,school,major,gradYear,phone,email,summary,experiences[{id,title,role,period,bullets}],skills）。",
        params.rawResumeText.slice(0, 6000),
        true
      );
      const parsed = safeJson<ResumeData>(raw);
      if (parsed?.name && parsed.experiences?.length) {
        return { source: "llm", data: parsed };
      }
      return {
        source: "demo",
        data: parseResumeTextLocally(
          params.rawResumeText,
          params.resume,
          params.sourceFileName
        ),
      };
    }
  );
}

export async function aiAnalyzeCompany(params: {
  companyName: string;
  companyRawText?: string;
  sourceFileName?: string;
  jdText?: string;
  trackId: TrackId;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<CompanyProfile>(
    { action: "analyze_company", ...params },
    async () => {
      return {
        source: "demo",
        data: demoAnalyzeCompany({
          companyName: params.companyName,
          rawText: params.companyRawText,
          jdText: params.jdText,
          sourceFileName: params.sourceFileName,
          trackId: params.trackId,
        }),
      };
    }
  );
}

export async function parseCompanyDocument(file: File): Promise<{
  fileName: string;
  text: string;
  charCount: number;
}> {
  if (!IS_STATIC_EXPORT) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-doc", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const json = (await res.json()) as {
          fileName?: string;
          text?: string;
          charCount?: number;
        };
        if (json.text) {
          return {
            fileName: json.fileName || file.name,
            text: json.text,
            charCount: json.charCount || json.text.length,
          };
        }
      }
    } catch {
      // Fall through to client-side parser
    }
  }

  // Client-side parser (zero-upload privacy mode for GitHub Pages!)
  const lower = file.name.toLowerCase();
  let extracted = "";
  if (lower.endsWith(".pdf")) {
    const { extractText } = await import("unpdf");
    const buf = await file.arrayBuffer();
    const res = await extractText(new Uint8Array(buf), { mergePages: true });
    extracted = Array.isArray(res.text) ? res.text.join("\n") : String(res.text || "");
  } else if (
    lower.endsWith(".txt") ||
    lower.endsWith(".md") ||
    lower.endsWith(".csv") ||
    lower.endsWith(".json")
  ) {
    extracted = await file.text();
  } else {
    throw new Error("目前支持 .pdf、.txt、.md 格式文件上传。");
  }

  const cleaned = extracted
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 8000);

  if (cleaned.length < 10) {
    throw new Error(
      "未能从该文件中提取到足够文字（可能是图片扫描版 PDF），建议直接粘贴文字内容。"
    );
  }

  return {
    fileName: file.name,
    text: cleaned,
    charCount: cleaned.length,
  };
}

export async function aiTailorJd(params: {
  resume: ResumeData;
  jdText: string;
  trackId: TrackId;
  companyProfile?: CompanyProfile | null;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<JdAnalysis>(
    { action: "jd_tailor", ...params },
    async () => ({
      source: "demo",
      data: demoAnalyzeJd(
        params.resume,
        params.jdText,
        params.trackId,
        params.companyProfile
      ),
    })
  );
}

export async function aiGeneratePrep(params: {
  resume: ResumeData;
  jdText: string;
  trackId: TrackId;
  round: number;
  companyProfile?: CompanyProfile | null;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<PrepQuestion[]>(
    { action: "generate_prep", ...params },
    async () => ({
      source: "demo",
      data: demoGeneratePrepQuestions(
        params.resume,
        params.trackId,
        params.round,
        params.companyProfile
      ),
    })
  );
}

export async function aiInterviewTurn(params: {
  resume: ResumeData;
  jdText: string;
  trackId: TrackId;
  round: number;
  persona: InterviewerPersona;
  prepQuestions: PrepQuestion[];
  messages: InterviewMessage[];
  requestLifeline?: boolean;
  companyProfile?: CompanyProfile | null;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<{
    reply: string;
    isComplete: boolean;
    lifelineHint?: string;
  }>({ action: "interview_reply", ...params }, async () => {
    if (!params.requestLifeline && params.aiConfig?.mode === "custom" && params.aiConfig.apiKey) {
      const candidateTurns = params.messages.filter((m) => m.role === "candidate").length;
      const isComplete = candidateTurns >= 4;
      const raw = await callBrowserLlm(
        params.aiConfig,
        `你是${params.companyProfile ? `${params.companyProfile.name}的` : ""}校招面试官，用自然短句口语提问（90字内，反馈与下一问空一行）。${isComplete ? "已完成4轮，请肯定并引导查看复盘。" : ""}`,
        params.messages.map((m) => `${m.role === "interviewer" ? "面试官" : "候选人"}：${m.content}`).join("\n") ||
          "请温和开场并请候选人自我介绍。",
        false
      );
      if (raw) return { source: "llm", data: { reply: raw, isComplete } };
    }
    return {
      source: "demo",
      data: demoInterviewTurn({
        trackId: params.trackId,
        persona: params.persona,
        resume: params.resume,
        prepQuestions: params.prepQuestions,
        messages: params.messages,
        round: params.round,
        requestLifeline: params.requestLifeline,
        companyProfile: params.companyProfile,
      }),
    };
  });
}

export async function aiGenerateReview(params: {
  resume: ResumeData;
  trackId: TrackId;
  round: number;
  persona: InterviewerPersona;
  messages: InterviewMessage[];
  companyProfile?: CompanyProfile | null;
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<InterviewReview>(
    { action: "generate_review", ...params },
    async () => ({
      source: "demo",
      data: demoGenerateReview({
        round: params.round,
        persona: params.persona,
        resume: params.resume,
        messages: params.messages,
        trackId: params.trackId,
        companyProfile: params.companyProfile,
      }),
    })
  );
}

export async function aiGenerateWriteBack(params: {
  resume: ResumeData;
  trackId: TrackId;
  round: number;
  messages: InterviewMessage[];
  aiConfig: AiConfig;
}) {
  return postAiOrFallback<DiffSuggestion[]>(
    { action: "generate_writeback", ...params },
    async () => ({
      source: "demo",
      data: demoGenerateWriteBack({
        resume: params.resume,
        messages: params.messages,
        round: params.round,
        trackId: params.trackId,
      }),
    })
  );
}
