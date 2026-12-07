"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  FilePenLine,
  Check,
  CheckCheck,
  RotateCcw,
  Loader2,
  Sparkles,
  Award,
  Columns2,
  X,
} from "lucide-react";
import {
  AiConfig,
  DiffSuggestion,
  InterviewMessage,
  ResumeData,
  ResumeVersion,
  TrackId,
} from "@/types/offerloop";
import { ResumePreviewA4 } from "@/components/ResumePreviewA4";
import { aiGenerateWriteBack } from "@/lib/ai-client";
import { soundEngine } from "@/lib/sound";

interface Step6WriteBackProps {
  resume: ResumeData;
  versions: ResumeVersion[];
  trackId: TrackId;
  round: number;
  messages: InterviewMessage[];
  suggestions: DiffSuggestion[];
  aiConfig: AiConfig;
  onSetSuggestions: (list: DiffSuggestion[]) => void;
  onAdoptSuggestion: (item: DiffSuggestion) => void;
  onAdoptAll: (list: DiffSuggestion[]) => void;
  onStartNextRound: () => void;
}

export function Step6WriteBack({
  resume,
  versions,
  trackId,
  round,
  messages,
  suggestions,
  aiConfig,
  onSetSuggestions,
  onAdoptSuggestion,
  onAdoptAll,
  onStartNextRound,
}: Step6WriteBackProps) {
  const [loading, setLoading] = useState(false);
  const [showEvolutionModal, setShowEvolutionModal] = useState(false);

  const initialVersion = versions[0];
  const latestVersionLabel = versions[versions.length - 1]?.label || "当前最新版";

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const res = await aiGenerateWriteBack({
        resume,
        trackId,
        round,
        messages,
        aiConfig,
      });
      onSetSuggestions(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (suggestions.length === 0 && !loading) {
      void fetchSuggestions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, suggestions.length]);

  const adoptedCount = suggestions.filter((s) => s.adopted).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up">
      {/* Left: Interview-to-Resume Write-back Diffs & Next Round Trigger */}
      <div className="lg:col-span-7 space-y-5">
        {/* Header banner */}
        <div className="rounded-2xl border border-[#D4E2DC] bg-[#F2F7F4] p-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0E3A2F] text-[#E6F2EC] mt-0.5">
              <FilePenLine className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0E3A2F]">
                第 6 步 · 回写简历：让每一轮面试，都沉淀为简历的真实升级
              </h2>
              <p className="text-xs text-[#4C5C55] mt-0.5 leading-relaxed">
                模拟面试里你口头说出的好细节、以及被追问时意识到的模糊点，正是简历最值钱的迭代素材。一键回写并更新简历版本，再点击「下一轮」验收升级效果！
              </p>
            </div>
          </div>

          {initialVersion && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowEvolutionModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3A2F]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>同屏对比：初稿 vs 升级版</span>
            </button>
          )}
        </div>

        {/* Write-back Diff Cards */}
        <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#1B2420]">
                第 {round} 轮面试反哺建议（已回写 {adoptedCount}/
                {suggestions.length}）
              </h3>
              <p className="text-[11px] text-[#7B8882] mt-0.5">
                采纳后自动生成「v{round + 2} 第 {round} 轮复盘回写版」简历快照，可在右侧随时切换对比历史版本
              </p>
            </div>

            {suggestions.length > 0 && adoptedCount < suggestions.length && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playAdoptSuccess();
                  onAdoptAll(suggestions);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAF2EE] px-3.5 py-1.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>全部一键回写</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-[#6B7973]">
              <Loader2 className="h-5 w-5 animate-spin text-[#0E3A2F] mx-auto mb-2" />
              正在结合刚才的问答记录提炼简历回写建议…
            </div>
          ) : (
            <div className="space-y-3.5">
              {suggestions.map((item) => (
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
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF6EA] border border-[#F2DFBE] px-2.5 py-0.5 text-[10px] font-semibold text-[#9B6318]">
                      <Sparkles className="h-3 w-3" />
                      {item.sourceTag}
                    </span>
                  </div>

                  {/* Original */}
                  <div className="rounded-xl bg-[#FDF2F0] border border-[#F3D7D2] px-3 py-2 text-xs text-[#7E3C35] line-through decoration-[#C97B72]/70">
                    <span className="inline-block mr-1.5 font-bold no-underline">
                      -
                    </span>
                    {item.original}
                  </div>

                  {/* Upgraded */}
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
                      <span>{item.adopted ? "已回写到简历" : "回写此条"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Iconic "下一轮" Closed-Loop Card */}
        <section className="rounded-3xl bg-[#0E3A2F] text-white p-6 shadow-[0_14px_34px_-14px_rgba(14,58,47,0.5)] space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#FDE68A] mb-2">
                <Award className="h-3.5 w-3.5" />
                <span>闭环升级就绪 · 第 {round} 轮圆满收官</span>
              </div>
              <h3 className="text-lg font-bold">
                带着升级后的简历，进入第 {round + 1} 轮面试练级？
              </h3>
              <p className="text-xs text-[#CDE4D9] mt-1 leading-relaxed">
                点击下方「开启下一轮」，系统将保留你刚才回写的最新版简历和第 {round} 轮成绩，回到「3. 面试准备」生成更深一层的进阶追问，并在下一轮复盘为你点亮<strong>多轮信心成长曲线</strong>！
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-[11px] text-[#B7D6C8]">
              💡 右侧简历已支持随时点击「导出 PDF」直接用于真实网申投递
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playNextRound();
                onStartNextRound();
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F8F7F4] px-6 py-3 text-sm font-bold text-[#0E3A2F] shadow-md hover:bg-white hover:scale-[1.02] transition-all cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>开启第 {round + 1} 轮（回到面试准备）</span>
            </button>
          </div>
        </section>
      </div>

      {/* Right: Live A4 Preview with Version History Comparison */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <ResumePreviewA4 resume={resume} versions={versions} />
      </div>

      {/* Side-by-side Evolution Comparison Modal rendered in body portal for true full-viewport centering */}
      {showEvolutionModal &&
        initialVersion &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0B3127]/40 backdrop-blur-xs p-4 overflow-y-auto">
            <div className="w-full max-w-4xl rounded-3xl border border-[#E6E3DC] bg-[#FAF9F6] p-6 shadow-2xl animate-fade-up my-auto max-h-[86vh] flex flex-col">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E6E3DC]">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-xs font-semibold text-[#0E3A2F] mb-1.5">
                    <Columns2 className="h-3.5 w-3.5" />
                    简历蜕变全景对比
                  </div>
                  <h3 className="text-lg font-bold text-[#1B2420]">
                    从「{initialVersion.label}」到「{latestVersionLabel}」的成长进化
                  </h3>
                  <p className="text-xs text-[#6B7973] mt-0.5">
                    绿色高亮部分代表经过 STAR 润色、JD 定制与模拟面试反哺后的真实升级表述
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowEvolutionModal(false);
                  }}
                  className="rounded-full p-1.5 text-[#7B8882] hover:bg-[#ECEAE3] hover:text-[#1B2420] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 pr-1">
                {/* Left: v1 Initial Draft */}
                <div className="rounded-2xl border border-[#E6E3DC] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F4F2EC] px-2.5 py-0.5 text-[11px] font-bold text-[#66746E]">
                      最初版本 · {initialVersion.label}
                    </span>
                    <span className="text-[11px] text-[#7B8882]">
                      {initialVersion.createdAt}
                    </span>
                  </div>
                  {initialVersion.data.experiences.map((exp) => (
                    <div key={exp.id} className="space-y-1.5 pt-2 border-t border-[#F2EFE8]">
                      <div className="text-xs font-bold text-[#1B2420]">
                        {exp.title}
                      </div>
                      <ul className="space-y-1.5">
                        {exp.bullets.map((b, i) => (
                          <li
                            key={i}
                            className="rounded-lg bg-[#FAF9F6] px-2.5 py-1.5 text-xs text-[#596861] leading-relaxed"
                          >
                            • {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Right: Latest Upgraded */}
                <div className="rounded-2xl border border-[#B8D4C8] bg-[#F7FBF9] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#0E3A2F] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      升级终版 · {latestVersionLabel}
                    </span>
                    <span className="text-[11px] text-[#0E3A2F] font-semibold">
                      共历经 {versions.length} 个版本迭代
                    </span>
                  </div>
                  {resume.experiences.map((exp, expIdx) => {
                    const oldExp = initialVersion.data.experiences[expIdx];
                    return (
                      <div key={exp.id} className="space-y-1.5 pt-2 border-t border-[#DCE7E2]">
                        <div className="text-xs font-bold text-[#0E3A2F]">
                          {exp.title}
                        </div>
                        <ul className="space-y-1.5">
                          {exp.bullets.map((b, i) => {
                            const changed = !oldExp || oldExp.bullets[i] !== b;
                            return (
                              <li
                                key={i}
                                className={`rounded-lg px-2.5 py-1.5 text-xs leading-relaxed ${
                                  changed
                                    ? "bg-[#EAF5EF] border border-[#BEE0CE] text-[#0E3A2F] font-medium"
                                    : "bg-white text-[#4C5C55]"
                                }`}
                              >
                                {changed ? "✨ " : "• "}
                                {b}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
