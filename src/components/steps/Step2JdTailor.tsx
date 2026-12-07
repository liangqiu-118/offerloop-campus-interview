"use client";

import React, { useRef, useState } from "react";
import {
  SlidersHorizontal,
  Sparkles,
  Check,
  CheckCheck,
  ArrowRight,
  Loader2,
  Building2,
  Target,
  Upload,
  FileText,
  Compass,
  AlertCircle,
  X,
  UserCheck,
} from "lucide-react";
import {
  AiConfig,
  CompanyProfile,
  DiffSuggestion,
  InterviewerPersona,
  JdAnalysis,
  ResumeData,
  ResumeVersion,
  TrackId,
} from "@/types/offerloop";
import { TRACK_PRESETS } from "@/data/presets";
import { QUICK_COMPANY_CHIPS } from "@/data/company-profiles";
import { ResumePreviewA4 } from "@/components/ResumePreviewA4";
import {
  aiAnalyzeCompany,
  aiTailorJd,
  parseCompanyDocument,
} from "@/lib/ai-client";
import { soundEngine } from "@/lib/sound";

interface Step2JdTailorProps {
  resume: ResumeData;
  versions: ResumeVersion[];
  trackId: TrackId;
  jdCompany: string;
  jdRole: string;
  jdText: string;
  companyRawText: string;
  companySourceFileName?: string;
  companyProfile: CompanyProfile | null;
  jdAnalysis: JdAnalysis | null;
  persona: InterviewerPersona;
  aiConfig: AiConfig;
  onChangeJd: (company: string, role: string, text: string) => void;
  onChangeCompanyRaw: (rawText: string, fileName?: string) => void;
  onSetCompanyProfile: (profile: CompanyProfile | null) => void;
  onApplyRecommendedPersona: (p: InterviewerPersona) => void;
  onSetAnalysis: (analysis: JdAnalysis) => void;
  onAdoptSuggestion: (suggestion: DiffSuggestion) => void;
  onAdoptAll: (suggestions: DiffSuggestion[]) => void;
  onNextStep: () => void;
}

const PERSONA_NAME_MAP: Record<InterviewerPersona, string> = {
  gentle: "温和引导型面试官",
  strict: "严厉深挖型业务官",
  hr: "亲和 HR 综合官",
};

export function Step2JdTailor({
  resume,
  versions,
  trackId,
  jdCompany,
  jdRole,
  jdText,
  companyRawText,
  companySourceFileName,
  companyProfile,
  jdAnalysis,
  persona,
  aiConfig,
  onChangeJd,
  onChangeCompanyRaw,
  onSetCompanyProfile,
  onApplyRecommendedPersona,
  onSetAnalysis,
  onAdoptSuggestion,
  onAdoptAll,
  onNextStep,
}: Step2JdTailorProps) {
  const [loading, setLoading] = useState(false);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [showPasteBox, setShowPasteBox] = useState(Boolean(companyRawText));
  const [diagnosedJd, setDiagnosedJd] = useState<string | null>(
    jdAnalysis ? jdText : null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isJdStale = Boolean(
    jdAnalysis && diagnosedJd !== null && diagnosedJd !== jdText
  );

  const runCompanyAnalysis = async (
    targetCompany: string,
    rawOverride?: string,
    fileNameOverride?: string
  ) => {
    const cleanName = targetCompany.trim();
    const rawToUse = rawOverride !== undefined ? rawOverride : companyRawText;
    if (!cleanName && !rawToUse.trim()) return;

    setDocError(null);
    setCompanyLoading(true);
    try {
      const res = await aiAnalyzeCompany({
        companyName: cleanName || "目标公司",
        companyRawText: rawToUse,
        sourceFileName:
          fileNameOverride !== undefined
            ? fileNameOverride
            : companySourceFileName,
        jdText,
        trackId,
        aiConfig,
      });
      soundEngine.playAdoptSuccess();
      onSetCompanyProfile(res.data);
    } catch {
      setDocError("公司情报分析暂时受限，请稍后重试。");
    } finally {
      setCompanyLoading(false);
    }
  };

  const handleUploadCompanyFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    soundEngine.playClick();
    setDocError(null);
    setUploadingDoc(true);
    try {
      const parsed = await parseCompanyDocument(file);
      onChangeCompanyRaw(parsed.text, parsed.fileName);
      setShowPasteBox(true);
      // Immediately run AI analysis on the uploaded document
      const inferredName =
        jdCompany.trim() || parsed.fileName.replace(/\.[^.]+$/, "");
      if (!jdCompany.trim()) {
        onChangeJd(inferredName, jdRole, jdText);
      }
      await runCompanyAnalysis(inferredName, parsed.text, parsed.fileName);
    } catch (err) {
      setDocError(
        err instanceof Error ? err.message : "上传解析失败，请改用 .txt 或直接粘贴文本。"
      );
    } finally {
      setUploadingDoc(false);
      e.target.value = "";
    }
  };

  const handleQuickCompanyClick = (name: string) => {
    soundEngine.playClick();
    onChangeJd(name, jdRole, jdText);
    onChangeCompanyRaw("", undefined);
    void runCompanyAnalysis(name, "", undefined);
  };

  const handleAnalyze = async () => {
    if (!jdText.trim()) return;
    soundEngine.playClick();
    setLoading(true);
    try {
      const res = await aiTailorJd({
        resume,
        jdText,
        trackId,
        companyProfile,
        aiConfig,
      });
      soundEngine.playAdoptSuccess();
      setDiagnosedJd(jdText);
      onSetAnalysis(res.data);
    } finally {
      setLoading(false);
    }
  };

  const adoptedCount =
    jdAnalysis?.suggestions.filter((s) => s.adopted).length || 0;
  const totalCount = jdAnalysis?.suggestions.length || 0;
  const dynamicScore = jdAnalysis
    ? Math.min(97, jdAnalysis.matchScore + adoptedCount * 5)
    : 0;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (dynamicScore / 100) * circumference;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up">
      {/* Left: Company Intelligence + JD Input & Diff Customization */}
      <div className="lg:col-span-7 space-y-5">
        {/* Header banner */}
        <div className="rounded-2xl border border-[#D4E2DC] bg-[#F2F7F4] p-4 flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0E3A2F] text-[#E6F2EC] mt-0.5">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0E3A2F]">
              第 2 步 · 按目标公司 & JD 定制：摸清企业底牌，再精准改简历
            </h2>
            <p className="text-xs text-[#4C5C55] mt-0.5 leading-relaxed">
              先上传公司简介/宣讲资料（支持 PDF/TXT/MD）或直接输入心仪公司名让 AI 自动起底，系统会把这家公司的业务、产品和文化直接注入后续的押题与模拟面试官！
            </p>
          </div>
        </div>

        {/* Target Company Intelligence Card */}
        <section className="rounded-2xl border border-[#D4E2DC] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1B2420] inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#0E3A2F]" />
                目标公司情报剖析（让面试官真正化身该公司）
              </h3>
              <p className="text-[11px] text-[#7B8882] mt-0.5">
                有资料就上传/粘贴，没资料直接填公司名让 AI 起底，两种方式全支持
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_COMPANY_CHIPS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  disabled={companyLoading}
                  onClick={() => handleQuickCompanyClick(c.name)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    companyProfile?.name.includes(c.name)
                      ? "bg-[#0E3A2F] text-white"
                      : "bg-[#F4F2EC] text-[#596861] hover:bg-[#EAF2EE] hover:text-[#0E3A2F]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <Building2 className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#7B8882]" />
              <input
                type="text"
                value={jdCompany}
                onChange={(e) => onChangeJd(e.target.value, jdRole, jdText)}
                placeholder="输入你想面的公司名（如 字节跳动 / 腾讯 / 某科技公司）"
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] pl-8 pr-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="relative">
              <Target className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#7B8882]" />
              <input
                type="text"
                value={jdRole}
                onChange={(e) => onChangeJd(jdCompany, e.target.value, jdText)}
                placeholder="目标岗位名称"
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] pl-8 pr-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Action row: Upload PDF/TXT/MD + Paste toggle + AI Lookup */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,.csv,.json"
                onChange={handleUploadCompanyFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingDoc || companyLoading}
                onClick={() => {
                  soundEngine.playClick();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3A2F]/25 bg-[#F2F7F4] px-3 py-1.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                {uploadingDoc ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>上传公司资料 (PDF/TXT/MD)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowPasteBox((v) => !v);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#515F59] hover:border-[#0E3A2F]/40 hover:text-[#0E3A2F] transition-colors cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>{showPasteBox ? "收起资料粘贴区" : "手动粘贴简介/面经"}</span>
              </button>
            </div>

            <button
              type="button"
              disabled={companyLoading || (!jdCompany.trim() && !companyRawText.trim())}
              onClick={() => {
                soundEngine.playClick();
                void runCompanyAnalysis(jdCompany);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E3A2F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#165142] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {companyLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Compass className="h-3.5 w-3.5" />
              )}
              <span>
                {companyRawText.trim().length >= 15
                  ? "AI 深度剖析上传资料"
                  : "仅凭公司名 AI 起底"}
              </span>
            </button>
          </div>

          {showPasteBox && (
            <div className="space-y-1.5 animate-fade-up">
              <div className="flex items-center justify-between text-[11px] text-[#6B7973]">
                <span>
                  {companySourceFileName
                    ? `已读取文档：${companySourceFileName}（${companyRawText.length} 字）`
                    : "可粘贴该公司官网介绍、校招宣讲文案、业务新闻或网上整理的真实面经"}
                </span>
                {companyRawText && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeCompanyRaw("", undefined);
                    }}
                    className="inline-flex items-center gap-0.5 text-[#9B6318] hover:underline cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    清空资料
                  </button>
                )}
              </div>
              <textarea
                rows={4}
                value={companyRawText}
                onChange={(e) =>
                  onChangeCompanyRaw(e.target.value, companySourceFileName)
                }
                placeholder="例如：公司主营业务、核心产品线、企业价值观、或者你在牛客/小红书搜集到的该公司面试特点…"
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {docError && (
            <div className="rounded-xl border border-[#F2DFBE] bg-[#FDF6EA] px-3.5 py-2 text-xs text-[#875615] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#C28229]" />
              <span>{docError}</span>
            </div>
          )}

          {/* Rendered Target Company Intelligence Briefing Card */}
          {companyProfile && (
            <div className="rounded-2xl border border-[#C6DDD4] bg-[#F5FAF7] p-4 space-y-3 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#0E3A2F]">
                    🏢 {companyProfile.name} · 面试情报卡
                  </span>
                  <span className="rounded-full bg-white border border-[#D4E2DC] px-2 py-0.5 text-[10px] font-semibold text-[#0E3A2F]">
                    {companyProfile.sourceMode === "uploaded"
                      ? `已融合资料：${companyProfile.sourceFileName || "自定义文本"}`
                      : companyProfile.sourceMode === "ai_lookup"
                        ? "AI 起底情报"
                        : "示范企业档案"}
                  </span>
                </div>
                <span className="text-[11px] text-[#596861]">
                  {companyProfile.industry}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#2D4037]">
                <strong className="text-[#0E3A2F]">核心业务：</strong>
                {companyProfile.coreBusiness}
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#0E3A2F]">
                  主力产品：
                </span>
                {companyProfile.flagshipProducts.map((prod, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-white border border-[#D4E2DC] px-2 py-0.5 text-[11px] font-medium text-[#1B2420]"
                  >
                    {prod}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#9B6318]">
                  文化与用人偏好：
                </span>
                {companyProfile.cultureKeywords.map((kw, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-[#FDF6EA] border border-[#F2DFBE] px-2.5 py-0.5 text-[11px] font-medium text-[#875615]"
                  >
                    # {kw}
                  </span>
                ))}
              </div>

              <div className="rounded-xl bg-white/85 border border-[#DCE7E2] p-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] text-[#4C5C55] leading-relaxed flex-1">
                  <strong className="text-[#1B2420]">面试风格研判：</strong>
                  {companyProfile.interviewStyle}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playAdoptSuccess();
                    onApplyRecommendedPersona(companyProfile.recommendedPersona);
                  }}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    persona === companyProfile.recommendedPersona
                      ? "bg-[#EAF2EE] text-[#0E3A2F]"
                      : "bg-[#0E3A2F] text-white hover:bg-[#165142]"
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>
                    {persona === companyProfile.recommendedPersona
                      ? `已匹配：${PERSONA_NAME_MAP[companyProfile.recommendedPersona]}`
                      : `采用推荐：${PERSONA_NAME_MAP[companyProfile.recommendedPersona]}`}
                  </span>
                </button>
              </div>

              {companyProfile.watchouts.length > 0 && (
                <div className="text-[11px] text-[#596861] space-y-1">
                  <span className="font-semibold text-[#0E3A2F]">
                    💡 面试官加分与避坑提醒：
                  </span>
                  {companyProfile.watchouts.map((w, idx) => (
                    <div key={idx} className="pl-2">
                      · {w}
                    </div>
                  ))}
                </div>
              )}

              <div className="text-[11px] text-[#0E3A2F] font-medium pt-1 border-t border-[#DCE7E2]">
                ✓ 已激活全流程联动：后续「3. 面试准备」将自动生成该公司专属必考题，「4. 模拟面试」将直接化身 {companyProfile.name} 一线面试官对你发问！
              </div>
            </div>
          )}
        </section>

        {/* JD Input Card */}
        <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#1B2420]">目标岗位 JD</h3>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(TRACK_PRESETS) as TrackId[]).map((tid) => {
                const p = TRACK_PRESETS[tid];
                const isSelected = jdRole === p.role;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeJd(p.company, p.role, p.jdText);
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#0E3A2F] text-white"
                        : "bg-[#F4F2EC] text-[#596861] hover:bg-[#EAF2EE] hover:text-[#0E3A2F]"
                    }`}
                  >
                    示例 JD：{p.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <textarea
            rows={5}
            value={jdText}
            onChange={(e) => onChangeJd(jdCompany, jdRole, e.target.value)}
            placeholder="在这里粘贴目标岗位的职责与任职要求..."
            className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              type="button"
              disabled={loading || !jdText.trim()}
              onClick={handleAnalyze}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E3A2F] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#165142] disabled:opacity-50 transition-all cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{jdAnalysis ? "重新诊断匹配度" : "开始 AI 人岗匹配诊断"}</span>
            </button>
          </div>
        </section>

        {/* Diagnosis & Diff Results */}
        {jdAnalysis && (
          <section className="space-y-4 animate-fade-up">
            {isJdStale && (
              <div className="rounded-xl border border-[#F2DFBE] bg-[#FDF6EA] px-4 py-2.5 text-xs text-[#875615] flex flex-wrap items-center justify-between gap-2">
                <span>目标岗位 JD 已更新，点击右侧按钮刷新最新匹配度与改写建议。</span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleAnalyze}
                  className="rounded-lg bg-[#C28229] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#A66C1E] cursor-pointer"
                >
                  立即重新诊断
                </button>
              </div>
            )}

            {/* Match Score & Keywords Card */}
            <div className="rounded-2xl border border-[#D4E2DC] bg-white p-5 flex flex-col sm:flex-row items-center gap-5">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88">
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="#EAF2EE"
                    strokeWidth="7"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="#0E3A2F"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-[#0E3A2F]">
                    {dynamicScore}%
                  </span>
                  <span className="text-[10px] text-[#6B7973]">人岗匹配</span>
                </div>
              </div>

              <div className="flex-1 space-y-3 text-center sm:text-left">
                <p className="text-xs sm:text-[13px] font-medium text-[#1B2420] leading-relaxed">
                  {jdAnalysis.summary}
                </p>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    <span className="text-[11px] font-semibold text-[#0E3A2F]">
                      已命中亮点：
                    </span>
                    {jdAnalysis.matchedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-[11px] font-medium text-[#0E3A2F]"
                      >
                        ✓ {kw}
                      </span>
                    ))}
                  </div>
                  {jdAnalysis.missingKeywords.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                      <span className="text-[11px] font-semibold text-[#C28229]">
                        可顺手补强：
                      </span>
                      {jdAnalysis.missingKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-[#FDF6EA] border border-[#F2DFBE] px-2.5 py-0.5 text-[11px] font-medium text-[#9B6318]"
                        >
                          + {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Red/Green Diff Suggestion Cards */}
            <div className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1B2420]">
                    红绿 Diff 精准改写建议（已采纳 {adoptedCount}/{totalCount}）
                  </h3>
                  <p className="text-[11px] text-[#7B8882] mt-0.5">
                    采纳后自动同步右侧 A4 简历，并保存为「v2 JD 定制版」快照
                  </p>
                </div>

                {adoptedCount < totalCount && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playAdoptSuccess();
                      onAdoptAll(jdAnalysis.suggestions);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAF2EE] px-3.5 py-1.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>全部一键采纳</span>
                  </button>
                )}
              </div>

              <div className="space-y-3.5">
                {jdAnalysis.suggestions.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-4 space-y-2.5 transition-all ${
                      item.adopted
                        ? "border-[#B8D4C8] bg-[#F5FAF7]"
                        : "border-[#E6E3DC] bg-[#FAF9F6]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1B2420]">
                        {item.targetExpTitle}
                      </span>
                      <span className="rounded-full bg-white border border-[#DCE5E0] px-2.5 py-0.5 text-[10px] font-semibold text-[#0E3A2F]">
                        {item.sourceTag}
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#FDF2F0] border border-[#F3D7D2] px-3 py-2 text-xs text-[#7E3C35] line-through decoration-[#C97B72]/70">
                      <span className="inline-block mr-1.5 font-bold no-underline">
                        -
                      </span>
                      {item.original}
                    </div>

                    <div className="rounded-xl bg-[#EAF5EF] border border-[#BEE0CE] px-3 py-2.5 text-xs leading-relaxed text-[#0E3A2F] font-medium">
                      <span className="inline-block mr-1.5 font-bold">+</span>
                      {item.improved}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-[#596861]">
                        💡 {item.reason}
                      </span>
                      <button
                        type="button"
                        disabled={item.adopted}
                        onClick={() => {
                          soundEngine.playAdoptSuccess();
                          onAdoptSuggestion(item);
                        }}
                        className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          item.adopted
                            ? "bg-[#DCECE4] text-[#0E3A2F] cursor-default"
                            : "bg-[#0E3A2F] text-white hover:bg-[#165142]"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{item.adopted ? "已采纳到简历" : "采纳此条"}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Next Step CTA */}
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playStepChange();
              onNextStep();
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0E3A2F] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#165142] transition-all cursor-pointer"
          >
            <span>
              带着{companyProfile ? `「${companyProfile.name}」情报与` : ""}定制简历，进入「3. 面试准备」
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Right: Sticky Live A4 Resume Preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <ResumePreviewA4 resume={resume} versions={versions} />
      </div>
    </div>
  );
}
