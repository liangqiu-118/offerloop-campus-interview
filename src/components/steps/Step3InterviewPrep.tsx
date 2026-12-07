"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Sparkles,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Loader2,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";
import {
  AiConfig,
  CompanyProfile,
  PrepQuestion,
  ResumeData,
  TrackId,
} from "@/types/offerloop";
import { aiGeneratePrep } from "@/lib/ai-client";
import { soundEngine } from "@/lib/sound";

interface Step3InterviewPrepProps {
  resume: ResumeData;
  jdText: string;
  companyProfile: CompanyProfile | null;
  trackId: TrackId;
  round: number;
  prepQuestions: PrepQuestion[];
  aiConfig: AiConfig;
  onSetPrepQuestions: (questions: PrepQuestion[]) => void;
  onToggleMastered: (questionId: string) => void;
  onNextStep: () => void;
}

const CATEGORY_LABEL: Record<PrepQuestion["category"], string> = {
  company_fit: "🏢 公司专属必考",
  resume_probe: "简历深挖必考",
  role_core: "岗位专业核心",
  behavioral: "行为协作综合",
};

export function Step3InterviewPrep({
  resume,
  jdText,
  companyProfile,
  trackId,
  round,
  prepQuestions,
  aiConfig,
  onSetPrepQuestions,
  onToggleMastered,
  onNextStep,
}: Step3InterviewPrepProps) {
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(
    prepQuestions[0]?.id || null
  );
  const [filter, setFilter] = useState<"all" | PrepQuestion["category"]>("all");

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await aiGeneratePrep({
        resume,
        jdText,
        trackId,
        round,
        companyProfile,
        aiConfig,
      });
      onSetPrepQuestions(res.data);
      setExpandedId(res.data[0]?.id || null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate prep list on first arrival or after workspace reset
  useEffect(() => {
    if (prepQuestions.length === 0 && !loading) {
      void handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, prepQuestions.length]);

  const masteredCount = prepQuestions.filter((q) => q.mastered).length;
  const readinessPct =
    prepQuestions.length > 0
      ? Math.round(45 + (masteredCount / prepQuestions.length) * 55)
      : 45;

  const visibleQuestions =
    filter === "all"
      ? prepQuestions
      : prepQuestions.filter((q) => q.category === filter);

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-up">
      {/* Top Confidence & Readiness Banner */}
      <div className="rounded-3xl border border-[#D4E2DC] bg-[#F2F7F4] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5 max-w-2xl">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0E3A2F] text-[#E6F2EC]">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#0E3A2F]">
                第 3 步 · 面试准备（第 {round} 轮专属押题）
              </h2>
              {companyProfile && (
                <span className="rounded-full bg-white border border-[#C6DDD4] px-2.5 py-0.5 text-[11px] font-semibold text-[#0E3A2F]">
                  🏢 目标企业：{companyProfile.name}
                </span>
              )}
              {round > 1 && (
                <span className="rounded-full bg-[#FDF6EA] border border-[#F2DFBE] px-2.5 py-0.5 text-[11px] font-semibold text-[#9B6318]">
                  已结合最新升级简历生成进阶题
                </span>
              )}
            </div>
            <p className="text-xs sm:text-[13px] text-[#4C5C55] mt-1 leading-relaxed">
              恐惧大多来自“不知道会被问什么”。我们已为你提前拆解面试官最可能追问的核心题与贴合你经历的 STAR 骨架——点开过一遍，勾上「心里有底了」，焦虑感立减一半！
            </p>
          </div>
        </div>

        {/* Readiness Meter */}
        <div className="shrink-0 rounded-2xl border border-[#D4E2DC] bg-white p-4 min-w-[220px]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-[#1B2420] inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0E3A2F]" />
              本轮定心准备度
            </span>
            <span className="font-bold text-[#0E3A2F]">{readinessPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EAF2EE] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0E3A2F] transition-all duration-500"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
          <p className="text-[11px] text-[#6B7973] mt-2">
            已打卡 {masteredCount} / {prepQuestions.length} 道核心必考题
          </p>
        </div>
      </div>

      {/* Filter & Refresh Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "全部题目"],
              ["company_fit", "🏢 公司专属必考"],
              ["resume_probe", "简历深挖必考"],
              ["role_core", "岗位专业核心"],
              ["behavioral", "行为协作综合"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setFilter(key);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                filter === key
                  ? "bg-[#0E3A2F] text-white"
                  : "border border-[#E6E3DC] bg-white text-[#515F59] hover:border-[#0E3A2F]/40"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => {
            soundEngine.playClick();
            void handleGenerate();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#F2F7F4] disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span>结合最新简历刷新押题</span>
        </button>
      </div>

      {/* Prep Question Accordion List */}
      {loading && prepQuestions.length === 0 ? (
        <div className="rounded-3xl border border-[#E6E3DC] bg-white p-12 text-center text-sm text-[#596861]">
          <Loader2 className="h-6 w-6 animate-spin text-[#0E3A2F] mx-auto mb-3" />
          正在结合你的简历与目标 JD 提炼高频押题与 STAR 答题骨架…
        </div>
      ) : (
        <div className="space-y-3.5">
          {visibleQuestions.map((q, idx) => {
            const isOpen = expandedId === q.id;
            return (
              <div
                key={q.id}
                className={`rounded-2xl border bg-white transition-all ${
                  q.mastered
                    ? "border-[#B8D4C8] bg-[#FAFDFB]"
                    : "border-[#E6E3DC]"
                }`}
              >
                {/* Header Row */}
                <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setExpandedId(isOpen ? null : q.id);
                    }}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          q.category === "company_fit"
                            ? "bg-[#FDF6EA] border border-[#F2DFBE] text-[#9B6318]"
                            : "bg-[#EAF2EE] text-[#0E3A2F]"
                        }`}
                      >
                        Q{idx + 1} · {CATEGORY_LABEL[q.category]}
                      </span>
                      {q.mastered && (
                        <span className="rounded-full bg-[#0E3A2F] px-2 py-0.5 text-[10px] font-medium text-white">
                          心里有底 ✓
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-[15px] font-bold text-[#1B2420] leading-snug">
                      {q.question}
                    </h3>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (!q.mastered) {
                          soundEngine.playAdoptSuccess();
                        } else {
                          soundEngine.playClick();
                        }
                        onToggleMastered(q.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        q.mastered
                          ? "bg-[#EAF2EE] text-[#0E3A2F]"
                          : "border border-[#E2DFD7] bg-[#FAF9F6] text-[#596861] hover:border-[#0E3A2F] hover:text-[#0E3A2F]"
                      }`}
                    >
                      {q.mastered ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      <span className="hidden sm:inline">
                        {q.mastered ? "心里有底了" : "标记已掌握"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setExpandedId(isOpen ? null : q.id);
                      }}
                      className="rounded-lg p-1.5 text-[#7B8882] hover:bg-[#F3F1EC] cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded STAR Outline + Tip */}
                {isOpen && (
                  <div className="border-t border-[#EFECE5] px-4 pb-5 pt-4 sm:px-5 space-y-4 animate-fade-up">
                    <div className="rounded-xl bg-[#F8F7F4] px-3.5 py-2.5 text-xs text-[#4C5C55]">
                      <strong className="text-[#1B2420]">面试官考察意图：</strong>
                      {q.whyAsked}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(
                        [
                          ["S · 情境背景", q.starOutline.s],
                          ["T · 核心任务", q.starOutline.t],
                          ["A · 你的关键行动", q.starOutline.a],
                          ["R · 可感知结果", q.starOutline.r],
                        ] as const
                      ).map(([label, content]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-[#E4EAE6] bg-[#F7FBF9] p-3"
                        >
                          <div className="text-[11px] font-bold text-[#0E3A2F] mb-1">
                            {label}
                          </div>
                          <p className="text-xs leading-relaxed text-[#35433D]">
                            {content}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-[#F2DFBE] bg-[#FDF6EA] px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#875615]">
                      <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-[#C28229]" />
                      <span>
                        <strong>定心小贴士：</strong>
                        {q.tip}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Next Step CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-xs text-[#6B7973]">
          🌿 记住：不用一字不差地背诵，记住大致骨架就能聊得非常自然！
        </p>
        <button
          type="button"
          onClick={() => {
            soundEngine.playStepChange();
            onNextStep();
          }}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#0E3A2F] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#165142] transition-all cursor-pointer"
        >
          <span>心理有底啦，进入「4. 模拟面试」实战</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
