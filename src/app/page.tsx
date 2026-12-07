"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AiConfig,
  CompanyProfile,
  DiffSuggestion,
  InterviewMessage,
  InterviewReview,
  InterviewerPersona,
  JdAnalysis,
  OfferLoopState,
  PrepQuestion,
  ResumeData,
  ResumeVersion,
  StepId,
  TrackId,
} from "@/types/offerloop";
import { TRACK_PRESETS, createBlankResume } from "@/data/presets";
import { TRACK_DEFAULT_COMPANIES } from "@/data/company-profiles";
import { buildJudgeShowcaseState } from "@/data/showcase-snapshot";
import { loadOfferLoopState, saveOfferLoopState } from "@/lib/storage";
import { soundEngine } from "@/lib/sound";
import { HeaderNav } from "@/components/HeaderNav";
import { LandingHero } from "@/components/LandingHero";
import { StepLoopBar } from "@/components/StepLoopBar";
import { AiSettingsModal } from "@/components/modals/AiSettingsModal";
import { GrowthArchiveDrawer } from "@/components/modals/GrowthArchiveDrawer";
import { TechHighlightsModal } from "@/components/modals/TechHighlightsModal";
import { Step1ResumeEditor } from "@/components/steps/Step1ResumeEditor";
import { Step2JdTailor } from "@/components/steps/Step2JdTailor";
import { Step3InterviewPrep } from "@/components/steps/Step3InterviewPrep";
import { Step4MockInterview } from "@/components/steps/Step4MockInterview";
import { Step5ReviewReport } from "@/components/steps/Step5ReviewReport";
import { Step6WriteBack } from "@/components/steps/Step6WriteBack";

const DEFAULT_AI_CONFIG: AiConfig = {
  mode: "demo",
  baseUrl: "https://api.deepseek.com/v1",
  apiKey: "",
  model: "deepseek-chat",
};

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildTrackState(
  trackId: TrackId,
  options?: { blank?: boolean; aiConfig?: AiConfig; soundEnabled?: boolean }
): OfferLoopState {
  const preset = TRACK_PRESETS[trackId];
  const initialResume: ResumeData = options?.blank
    ? createBlankResume()
    : JSON.parse(JSON.stringify(preset.resume));

  const initialVersion: ResumeVersion = {
    id: `ver-init-${Date.now()}`,
    label: "v1 初稿",
    createdAt: nowTimeLabel(),
    note: options?.blank ? "空白起步初稿" : `${preset.shortLabel}原始简历`,
    data: JSON.parse(JSON.stringify(initialResume)),
  };

  return {
    view: "workspace",
    activeStep: 1,
    round: 1,
    trackId,
    resume: initialResume,
    versions: [initialVersion],
    jdCompany: preset.company,
    jdRole: preset.role,
    jdText: preset.jdText,
    companyRawText: "",
    companySourceFileName: undefined,
    companyProfile: options?.blank
      ? null
      : JSON.parse(JSON.stringify(TRACK_DEFAULT_COMPANIES[trackId])),
    jdAnalysis: null,
    prepQuestions: [],
    persona: "gentle",
    interviewMessages: [],
    interviewFinished: false,
    reviews: [],
    writeBackSuggestions: [],
    soundEnabled: options?.soundEnabled ?? true,
    aiConfig: options?.aiConfig ?? DEFAULT_AI_CONFIG,
  };
}

function applyDiffsToResume(
  resume: ResumeData,
  diffs: DiffSuggestion[]
): ResumeData {
  const next: ResumeData = JSON.parse(JSON.stringify(resume));
  for (const d of diffs) {
    const exp =
      next.experiences.find((e) => e.id === d.targetExpId) ||
      next.experiences[0];
    if (!exp) continue;
    if (d.bulletIndex >= 0 && d.bulletIndex < exp.bullets.length) {
      exp.bullets[d.bulletIndex] = d.improved;
    } else {
      exp.bullets.push(d.improved);
    }
  }
  return next;
}

export default function HomePage() {
  const [state, setState] = useState<OfferLoopState>(() => ({
    ...buildTrackState("tech"),
    view: "landing",
  }));
  const [hydrated, setHydrated] = useState(false);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [techModalOpen, setTechModalOpen] = useState(false);
  const [showcaseGuideOpen, setShowcaseGuideOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Restore persisted state safely on client mount
  useEffect(() => {
    const saved = loadOfferLoopState();
    if (saved) {
      setHasSavedProgress(true);
      soundEngine.setEnabled(saved.soundEnabled ?? true);
      setState((prev) => ({
        ...saved,
        // Always greet politely on landing unless they click resume, OR keep saved data ready
        view: prev.view,
      }));
    }
    setHydrated(true);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    saveOfferLoopState(state);
  }, [state, hydrated]);

  // Smoothly scroll back to top whenever switching steps or views
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [state.activeStep, state.view]);

  const completedSteps = useMemo<StepId[]>(() => {
    const done: StepId[] = [];
    if (state.resume.experiences.length > 0 && state.resume.name.trim()) {
      done.push(1);
    }
    if (state.jdAnalysis) {
      done.push(2);
    }
    if (state.prepQuestions.some((q) => q.mastered) || state.interviewMessages.length > 0) {
      done.push(3);
    }
    if (state.interviewFinished || state.reviews.length > 0) {
      done.push(4);
    }
    if (state.reviews.some((r) => r.round === state.round)) {
      done.push(5);
    }
    if (state.writeBackSuggestions.some((s) => s.adopted)) {
      done.push(6);
    }
    return done;
  }, [state]);

  const latestConfidence =
    state.reviews[state.reviews.length - 1]?.confidenceScore;

  const pushSnapshot = (
    versions: ResumeVersion[],
    label: string,
    note: string,
    data: ResumeData
  ): ResumeVersion[] => {
    const snap: ResumeVersion = {
      id: `ver-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      createdAt: nowTimeLabel(),
      note,
      data: JSON.parse(JSON.stringify(data)),
    };
    // Avoid duplicating exact same label back-to-back
    const filtered = versions.filter((v) => v.label !== label);
    return [...filtered, snap];
  };

  const handleToggleSound = () => {
    const next = !state.soundEnabled;
    soundEngine.setEnabled(next);
    setState((prev) => ({ ...prev, soundEnabled: next }));
  };

  const handleSelectTrack = (trackId: TrackId) => {
    const fresh = buildTrackState(trackId, {
      aiConfig: state.aiConfig,
      soundEnabled: state.soundEnabled,
    });
    setHasSavedProgress(true);
    setState(fresh);
    showToast(`已载入「${TRACK_PRESETS[trackId].shortLabel}」示例简历与真实校招 JD，轻松开始吧！`);
  };

  const handleStartBlank = () => {
    const fresh = buildTrackState("tech", {
      blank: true,
      aiConfig: state.aiConfig,
      soundEnabled: state.soundEnabled,
    });
    setHasSavedProgress(true);
    setState(fresh);
    showToast("已为你创建空白简历草稿，先随便写两句再点 STAR 润色即可！");
  };

  const handleLaunchShowcase = () => {
    const showcase = buildJudgeShowcaseState({
      aiConfig: state.aiConfig,
      soundEnabled: state.soundEnabled,
    });
    setHasSavedProgress(true);
    setShowcaseGuideOpen(true);
    setState(showcase);
    showToast("已载入「字节跳动 · 2 轮练级高光存档」，可直接浏览雷达图、成长曲线与同屏蜕变对比！");
  };

  const handleResetWorkspace = () => {
    const fresh = buildTrackState(state.trackId, {
      aiConfig: state.aiConfig,
      soundEnabled: state.soundEnabled,
    });
    setShowcaseGuideOpen(false);
    setState(fresh);
    showToast("已重置当前赛道至初始演示状态");
  };

  const handleAdoptJdSuggestion = (item: DiffSuggestion) => {
    setState((prev) => {
      if (!prev.jdAnalysis) return prev;
      const nextResume = applyDiffsToResume(prev.resume, [item]);
      const nextSuggestions = prev.jdAnalysis.suggestions.map((s) =>
        s.id === item.id ? { ...s, adopted: true } : s
      );
      const nextVersions = pushSnapshot(
        prev.versions,
        "v2 JD 定制版",
        "按目标岗位 JD 定制改写",
        nextResume
      );
      return {
        ...prev,
        resume: nextResume,
        versions: nextVersions,
        jdAnalysis: { ...prev.jdAnalysis, suggestions: nextSuggestions },
      };
    });
    showToast("已采纳改写并同步更新右侧简历（v2 JD 定制版）");
  };

  const handleAdoptAllJd = (list: DiffSuggestion[]) => {
    const pending = list.filter((s) => !s.adopted);
    if (pending.length === 0) return;
    setState((prev) => {
      if (!prev.jdAnalysis) return prev;
      const nextResume = applyDiffsToResume(prev.resume, pending);
      const nextSuggestions = prev.jdAnalysis.suggestions.map((s) => ({
        ...s,
        adopted: true,
      }));
      const nextVersions = pushSnapshot(
        prev.versions,
        "v2 JD 定制版",
        "一键采纳全部 JD 定制建议",
        nextResume
      );
      return {
        ...prev,
        resume: nextResume,
        versions: nextVersions,
        jdAnalysis: { ...prev.jdAnalysis, suggestions: nextSuggestions },
      };
    });
    showToast(`已一键采纳 ${pending.length} 条 JD 定制优化，匹配度跃升！`);
  };

  const handleAdoptWriteBack = (item: DiffSuggestion) => {
    setState((prev) => {
      const nextResume = applyDiffsToResume(prev.resume, [item]);
      const nextList = prev.writeBackSuggestions.map((s) =>
        s.id === item.id ? { ...s, adopted: true } : s
      );
      const versionLabel = `v${prev.round + 2} 第${prev.round}轮回写版`;
      const nextVersions = pushSnapshot(
        prev.versions,
        versionLabel,
        `根据第 ${prev.round} 轮模拟面试复盘回写`,
        nextResume
      );
      return {
        ...prev,
        resume: nextResume,
        versions: nextVersions,
        writeBackSuggestions: nextList,
      };
    });
    showToast("已将面试亮点回写至简历并生成新版本快照！");
  };

  const handleAdoptAllWriteBack = (list: DiffSuggestion[]) => {
    const pending = list.filter((s) => !s.adopted);
    if (pending.length === 0) return;
    setState((prev) => {
      const nextResume = applyDiffsToResume(prev.resume, pending);
      const nextList = prev.writeBackSuggestions.map((s) => ({
        ...s,
        adopted: true,
      }));
      const versionLabel = `v${prev.round + 2} 第${prev.round}轮回写版`;
      const nextVersions = pushSnapshot(
        prev.versions,
        versionLabel,
        `一键回写第 ${prev.round} 轮全部面试洞察`,
        nextResume
      );
      return {
        ...prev,
        resume: nextResume,
        versions: nextVersions,
        writeBackSuggestions: nextList,
      };
    });
    showToast("全部面试洞察已回写升级简历，随时可以开启下一轮！");
  };

  /** Signature Closed Loop: Step 6 -> Next Round -> Step 3 (面试准备) */
  const handleStartNextRound = () => {
    setState((prev) => ({
      ...prev,
      round: prev.round + 1,
      activeStep: 3,
      prepQuestions: [],
      interviewMessages: [],
      interviewFinished: false,
      preMoodRating: undefined,
      postMoodRating: undefined,
      writeBackSuggestions: [],
      // Escalate interviewer gently on round 2 if still gentle, or keep user choice
      persona: prev.round === 1 && prev.persona === "gentle" ? "strict" : prev.persona,
    }));
    showToast(`欢迎进入第 ${state.round + 1} 轮练级！已带着升级版简历回到「面试准备」`);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1B2420]">
      <HeaderNav
        view={state.view}
        round={state.round}
        latestConfidence={latestConfidence}
        soundEnabled={state.soundEnabled}
        aiConfig={state.aiConfig}
        onToggleSound={handleToggleSound}
        onOpenAiSettings={() => setAiModalOpen(true)}
        onOpenArchive={() => setArchiveOpen(true)}
        onOpenTechHighlights={() => setTechModalOpen(true)}
        onGoHome={() => setState((prev) => ({ ...prev, view: "landing" }))}
        onResetWorkspace={handleResetWorkspace}
      />

      {/* Warm subtle feedback toast */}
      {toast && (
        <div className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#0E3A2F] px-5 py-2.5 text-xs font-medium text-white shadow-xl animate-fade-up">
          🌿 {toast}
        </div>
      )}

      {state.view === "landing" ? (
        <LandingHero
          onSelectTrack={handleSelectTrack}
          onStartBlank={handleStartBlank}
          onLaunchShowcase={handleLaunchShowcase}
          onOpenTechHighlights={() => setTechModalOpen(true)}
          hasSavedProgress={hasSavedProgress}
          onResumeSaved={() =>
            setState((prev) => ({ ...prev, view: "workspace" }))
          }
        />
      ) : (
        <main className="mx-auto max-w-[1320px] px-4 pt-5 pb-16 sm:px-6 space-y-6">
          {/* Optional 30-second Judge Quick-Tour Strip when launched via Showcase Snapshot */}
          {showcaseGuideOpen && (
            <div className="no-print rounded-2xl border border-[#F2DFBE] bg-[#FDF6EA] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7B4F14] animate-fade-up">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-bold text-[#9B6318]">
                  ⚡ 高光速览导览（字节跳动 2 轮存档）：
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStepChange();
                    setState((prev) => ({ ...prev, activeStep: 5 }));
                  }}
                  className="underline font-semibold hover:text-[#0E3A2F] cursor-pointer"
                >
                  ① 看五维雷达与成长曲线
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStepChange();
                    setState((prev) => ({ ...prev, activeStep: 6 }));
                  }}
                  className="underline font-semibold hover:text-[#0E3A2F] cursor-pointer"
                >
                  ② 看初稿 vs 升级版同屏对比
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStepChange();
                    setState((prev) => ({ ...prev, activeStep: 4 }));
                  }}
                  className="underline font-semibold hover:text-[#0E3A2F] cursor-pointer"
                >
                  ③ 点气泡重听真人呼吸声线
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setArchiveOpen(true);
                  }}
                  className="underline font-semibold hover:text-[#0E3A2F] cursor-pointer"
                >
                  ④ 看全局成长档案
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowcaseGuideOpen(false)}
                className="text-[11px] text-[#9B6318]/80 hover:text-[#7B4F14] cursor-pointer"
              >
                收起导览 ✕
              </button>
            </div>
          )}
          {/* Top Interactive 6-Step Closed-Loop Navigation Bar */}
          <div className="no-print rounded-3xl border border-[#E6E3DC] bg-white/85 px-4 pt-4 pb-2 shadow-2xs">
            <StepLoopBar
              variant="compact"
              activeStep={state.activeStep}
              completedSteps={completedSteps}
              round={state.round}
              onSelectStep={(step) =>
                setState((prev) => ({ ...prev, activeStep: step }))
              }
            />
          </div>

          {/* Active Step Panel */}
          <div className="min-h-[560px]">
            {state.activeStep === 1 && (
              <Step1ResumeEditor
                resume={state.resume}
                versions={state.versions}
                trackId={state.trackId}
                aiConfig={state.aiConfig}
                onChangeResume={(next) =>
                  setState((prev) => ({ ...prev, resume: next }))
                }
                onSaveSnapshot={(label, note, data) =>
                  setState((prev) => ({
                    ...prev,
                    versions: pushSnapshot(prev.versions, label, note, data),
                  }))
                }
                onNextStep={() =>
                  setState((prev) => ({ ...prev, activeStep: 2 }))
                }
              />
            )}

            {state.activeStep === 2 && (
              <Step2JdTailor
                resume={state.resume}
                versions={state.versions}
                trackId={state.trackId}
                jdCompany={state.jdCompany}
                jdRole={state.jdRole}
                jdText={state.jdText}
                companyRawText={state.companyRawText || ""}
                companySourceFileName={state.companySourceFileName}
                companyProfile={state.companyProfile ?? null}
                jdAnalysis={state.jdAnalysis}
                persona={state.persona}
                aiConfig={state.aiConfig}
                onChangeJd={(company, role, text) =>
                  setState((prev) => ({
                    ...prev,
                    jdCompany: company,
                    jdRole: role,
                    jdText: text,
                  }))
                }
                onChangeCompanyRaw={(rawText, fileName) =>
                  setState((prev) => ({
                    ...prev,
                    companyRawText: rawText,
                    companySourceFileName: fileName,
                  }))
                }
                onSetCompanyProfile={(profile: CompanyProfile | null) => {
                  setState((prev) => ({
                    ...prev,
                    companyProfile: profile,
                    // Reset prep questions so Step 3 refreshes with the newly analyzed company's bespoke questions
                    prepQuestions: [],
                  }));
                  if (profile) {
                    showToast(`已生成「${profile.name}」企业面试情报卡，并联动至后续押题与面试官！`);
                  }
                }}
                onApplyRecommendedPersona={(p) => {
                  setState((prev) => ({ ...prev, persona: p }));
                  showToast("已为你匹配最契合该公司风格的模拟面试官人设！");
                }}
                onSetAnalysis={(analysis: JdAnalysis) =>
                  setState((prev) => ({ ...prev, jdAnalysis: analysis }))
                }
                onAdoptSuggestion={handleAdoptJdSuggestion}
                onAdoptAll={handleAdoptAllJd}
                onNextStep={() =>
                  setState((prev) => ({ ...prev, activeStep: 3 }))
                }
              />
            )}

            {state.activeStep === 3 && (
              <Step3InterviewPrep
                resume={state.resume}
                jdText={state.jdText}
                companyProfile={state.companyProfile ?? null}
                trackId={state.trackId}
                round={state.round}
                prepQuestions={state.prepQuestions}
                aiConfig={state.aiConfig}
                onSetPrepQuestions={(questions: PrepQuestion[]) =>
                  setState((prev) => ({ ...prev, prepQuestions: questions }))
                }
                onToggleMastered={(qid) =>
                  setState((prev) => ({
                    ...prev,
                    prepQuestions: prev.prepQuestions.map((q) =>
                      q.id === qid ? { ...q, mastered: !q.mastered } : q
                    ),
                  }))
                }
                onNextStep={() =>
                  setState((prev) => ({ ...prev, activeStep: 4 }))
                }
              />
            )}

            {state.activeStep === 4 && (
              <Step4MockInterview
                resume={state.resume}
                jdText={state.jdText}
                companyProfile={state.companyProfile ?? null}
                trackId={state.trackId}
                round={state.round}
                persona={state.persona}
                prepQuestions={state.prepQuestions}
                messages={state.interviewMessages}
                finished={state.interviewFinished}
                preMoodRating={state.preMoodRating}
                postMoodRating={state.postMoodRating}
                aiConfig={state.aiConfig}
                onChangePersona={(p: InterviewerPersona) =>
                  setState((prev) => ({ ...prev, persona: p }))
                }
                onSetMessages={(msgs: InterviewMessage[], finished: boolean) =>
                  setState((prev) => ({
                    ...prev,
                    interviewMessages: msgs,
                    interviewFinished: finished,
                  }))
                }
                onSetPreMood={(rating: number) =>
                  setState((prev) => ({ ...prev, preMoodRating: rating }))
                }
                onSetPostMood={(rating: number) =>
                  setState((prev) => ({ ...prev, postMoodRating: rating }))
                }
                onResetInterview={() =>
                  setState((prev) => ({
                    ...prev,
                    interviewMessages: [],
                    interviewFinished: false,
                  }))
                }
                onNextStep={() =>
                  setState((prev) => ({ ...prev, activeStep: 5 }))
                }
              />
            )}

            {state.activeStep === 5 && (
              <Step5ReviewReport
                resume={state.resume}
                companyProfile={state.companyProfile ?? null}
                trackId={state.trackId}
                round={state.round}
                persona={state.persona}
                messages={state.interviewMessages}
                reviews={state.reviews}
                preMoodRating={state.preMoodRating}
                postMoodRating={state.postMoodRating}
                aiConfig={state.aiConfig}
                onSaveReview={(review: InterviewReview) =>
                  setState((prev) => {
                    const others = prev.reviews.filter(
                      (r) => r.round !== review.round
                    );
                    return {
                      ...prev,
                      reviews: [...others, review].sort(
                        (a, b) => a.round - b.round
                      ),
                    };
                  })
                }
                onNextStep={() =>
                  setState((prev) => ({ ...prev, activeStep: 6 }))
                }
              />
            )}

            {state.activeStep === 6 && (
              <Step6WriteBack
                resume={state.resume}
                versions={state.versions}
                trackId={state.trackId}
                round={state.round}
                messages={state.interviewMessages}
                suggestions={state.writeBackSuggestions}
                aiConfig={state.aiConfig}
                onSetSuggestions={(list) =>
                  setState((prev) => ({ ...prev, writeBackSuggestions: list }))
                }
                onAdoptSuggestion={handleAdoptWriteBack}
                onAdoptAll={handleAdoptAllWriteBack}
                onStartNextRound={handleStartNextRound}
              />
            )}
          </div>
        </main>
      )}

      <AiSettingsModal
        open={aiModalOpen}
        config={state.aiConfig}
        onClose={() => setAiModalOpen(false)}
        onSave={(nextCfg) => {
          setState((prev) => ({ ...prev, aiConfig: nextCfg }));
          showToast(
            nextCfg.mode === "custom"
              ? "已切换至真实大模型 API 驱动模式（异常自动优雅兜底）"
              : "已切换至内置零配置高拟真演示引擎"
          );
        }}
      />

      <GrowthArchiveDrawer
        open={archiveOpen}
        round={state.round}
        resume={state.resume}
        versions={state.versions}
        companyProfile={state.companyProfile ?? null}
        reviews={state.reviews}
        onClose={() => setArchiveOpen(false)}
        onJumpStep={(step) =>
          setState((prev) => ({ ...prev, activeStep: step }))
        }
      />

      <TechHighlightsModal
        open={techModalOpen}
        onClose={() => setTechModalOpen(false)}
        onLaunchShowcase={handleLaunchShowcase}
      />
    </div>
  );
}
