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

async function postAi<T>(payload: Record<string, unknown>): Promise<{
  source: "llm" | "demo";
  data: T;
}> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("AI request failed");
  }
  return (await res.json()) as { source: "llm" | "demo"; data: T };
}

export async function aiPolishBullet(params: {
  bullet: string;
  expTitle: string;
  trackId: TrackId;
  aiConfig: AiConfig;
}) {
  return postAi<{ improved: string; reason: string }>({
    action: "star_polish",
    ...params,
  });
}

export async function aiParseResumeText(params: {
  rawResumeText: string;
  sourceFileName?: string;
  resume?: ResumeData;
  trackId: TrackId;
  aiConfig: AiConfig;
}) {
  return postAi<ResumeData>({
    action: "parse_resume",
    ...params,
  });
}

export async function aiAnalyzeCompany(params: {
  companyName: string;
  companyRawText?: string;
  sourceFileName?: string;
  jdText?: string;
  trackId: TrackId;
  aiConfig: AiConfig;
}) {
  return postAi<CompanyProfile>({
    action: "analyze_company",
    ...params,
  });
}

export async function parseCompanyDocument(file: File): Promise<{
  fileName: string;
  text: string;
  charCount: number;
}> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/parse-doc", {
    method: "POST",
    body: formData,
  });
  const json = (await res.json()) as {
    fileName?: string;
    text?: string;
    charCount?: number;
    error?: string;
  };
  if (!res.ok || !json.text) {
    throw new Error(json.error || "文档解析失败");
  }
  return {
    fileName: json.fileName || file.name,
    text: json.text,
    charCount: json.charCount || json.text.length,
  };
}

export async function aiTailorJd(params: {
  resume: ResumeData;
  jdText: string;
  trackId: TrackId;
  companyProfile?: CompanyProfile | null;
  aiConfig: AiConfig;
}) {
  return postAi<JdAnalysis>({
    action: "jd_tailor",
    ...params,
  });
}

export async function aiGeneratePrep(params: {
  resume: ResumeData;
  jdText: string;
  trackId: TrackId;
  round: number;
  companyProfile?: CompanyProfile | null;
  aiConfig: AiConfig;
}) {
  return postAi<PrepQuestion[]>({
    action: "generate_prep",
    ...params,
  });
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
  return postAi<{
    reply: string;
    isComplete: boolean;
    lifelineHint?: string;
  }>({
    action: "interview_reply",
    ...params,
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
  return postAi<InterviewReview>({
    action: "generate_review",
    ...params,
  });
}

export async function aiGenerateWriteBack(params: {
  resume: ResumeData;
  trackId: TrackId;
  round: number;
  messages: InterviewMessage[];
  aiConfig: AiConfig;
}) {
  return postAi<DiffSuggestion[]>({
    action: "generate_writeback",
    ...params,
  });
}
