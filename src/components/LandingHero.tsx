"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Code2,
  Sparkles,
  Megaphone,
  Palette,
  FilePlus2,
  HeartHandshake,
  ShieldCheck,
  Volume2,
  Zap,
  Info,
} from "lucide-react";
import { STEP_METAS, StepLoopBar } from "@/components/StepLoopBar";
import { TRACK_PRESETS } from "@/data/presets";
import { StepId, TrackId } from "@/types/offerloop";
import { soundEngine } from "@/lib/sound";

interface LandingHeroProps {
  onSelectTrack: (trackId: TrackId) => void;
  onStartBlank: () => void;
  onLaunchShowcase: () => void;
  onOpenTechHighlights: () => void;
  hasSavedProgress: boolean;
  onResumeSaved: () => void;
}

const TRACK_ICONS: Record<TrackId, React.ComponentType<{ className?: string }>> = {
  tech: Code2,
  product: Sparkles,
  marketing: Megaphone,
  design: Palette,
};

export function LandingHero({
  onSelectTrack,
  onStartBlank,
  onLaunchShowcase,
  onOpenTechHighlights,
  hasSavedProgress,
  onResumeSaved,
}: LandingHeroProps) {
  const [previewStep, setPreviewStep] = useState<StepId>(1);
  const currentMeta = STEP_METAS.find((s) => s.id === previewStep) || STEP_METAS[0];

  return (
    <main className="mx-auto max-w-[1160px] px-4 pt-10 pb-20 sm:px-6 sm:pt-14 animate-fade-up">
      {/* Calm editorial headline */}
      <div className="text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4E2DC] bg-[#EAF2EE]/80 px-4 py-1.5 text-xs font-medium text-[#0E3A2F] mb-5">
          <HeartHandshake className="h-3.5 w-3.5" />
          <span>专为大学生打造的低焦虑求职彩排空间 · 全流程闭环练级</span>
        </div>

        <h1 className="text-3xl sm:text-[42px] font-bold tracking-tight text-[#16211D] leading-[1.22]">
          在走进真实考场前，
          <span className="text-[#0E3A2F]">把紧张留在这里，把底气带去面试</span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-[#596861] leading-relaxed">
          不知道怎么写简历、一模拟面试就大脑空白？「面途 OfferLoop」陪你走完从
          <strong className="font-semibold text-[#1B2420]"> 青涩校园经历 → 写改定制 → 模拟对答 → 正向复盘 → 回写升级 </strong>
          的完整成长闭环，每一轮都亲眼看见自己的进步。
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playNextRound();
              onLaunchShowcase();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#0E3A2F] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md hover:bg-[#165142] hover:scale-[1.01] transition-all cursor-pointer"
          >
            <Zap className="h-4 w-4 text-[#FDE68A]" />
            <span>30 秒高光速览：字节跳动 2 轮完整蜕变</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenTechHighlights();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E2DC] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0E3A2F] hover:bg-[#EAF2EE] transition-colors cursor-pointer"
          >
            <Info className="h-4 w-4" />
            <span>产品理念与技术亮点</span>
          </button>

          {hasSavedProgress && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playStepChange();
                onResumeSaved();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DFD7] bg-[#FAF9F6] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#4C5C55] hover:border-[#0E3A2F] hover:text-[#0E3A2F] transition-colors cursor-pointer"
            >
              <span>继续上次进度</span>
            </button>
          )}
        </div>
      </div>

      {/* Signature Interactive 6-Step Closed-Loop Card Diagram (faithful to user reference image) */}
      <section className="mt-10 rounded-3xl border border-[#E6E3DC] bg-white/75 p-5 sm:p-8 shadow-[0_8px_36px_-18px_rgba(14,58,47,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <span className="text-xs font-semibold tracking-wider uppercase text-[#7B8882]">
            点击任意卡片预览闭环能力
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#0E3A2F] font-medium">
            <Volume2 className="h-3.5 w-3.5" />
            内置轻柔木质交互音效 · 缓解练习紧张感
          </span>
        </div>

        <StepLoopBar
          variant="hero"
          activeStep={previewStep}
          onSelectStep={setPreviewStep}
        />

        {/* Selected Step Preview Strip */}
        <div
          key={currentMeta.id}
          className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 rounded-2xl border border-[#DDE7E2] bg-[#F5F9F7] p-4 sm:p-5 animate-fade-up"
        >
          <div>
            <div className="text-[11px] font-semibold text-[#6B7973] mb-1">
              第 {currentMeta.id} 步 · {currentMeta.title}
            </div>
            <p className="text-sm font-medium text-[#1B2420] leading-relaxed">
              {currentMeta.shortDesc}
            </p>
          </div>
          <div className="md:border-l md:border-[#D7E4DE] md:pl-4">
            <div className="text-[11px] font-semibold text-[#C28229] mb-1">
              情绪友好支持
            </div>
            <p className="text-xs sm:text-[13px] text-[#4C5C55] leading-relaxed">
              {currentMeta.comfortNote}
            </p>
          </div>
          <div className="md:border-l md:border-[#D7E4DE] md:pl-4 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-semibold text-[#0E3A2F] mb-1">
                本步核心产出
              </div>
              <div className="inline-flex items-center rounded-lg bg-white border border-[#D4E2DC] px-2.5 py-1 text-xs font-semibold text-[#0E3A2F]">
                {currentMeta.outputLabel}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Campus Recruitment Tracks + Blank Entry */}
      <section className="mt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#1B2420]">
              选一个校招赛道，一键开启沉浸式体验
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7973] mt-1">
              每个赛道都内置了真实的“青涩大学生原版简历 + 校招岗位 JD”，点开即可直接体验 STAR 润色、JD 定制与模拟面试全流程。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onStartBlank();
            }}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#0E3A2F]/25 bg-white px-4 py-2 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-all cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>从空白简历起步</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(TRACK_PRESETS) as TrackId[]).map((id) => {
            const preset = TRACK_PRESETS[id];
            const Icon = TRACK_ICONS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundEngine.playAdoptSuccess();
                  onSelectTrack(id);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-[#E6E3DC] bg-white p-5 text-left transition-all duration-300 hover:border-[#0E3A2F] hover:shadow-[0_12px_28px_-12px_rgba(14,58,47,0.22)] hover:-translate-y-1 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#0E3A2F] group-hover:bg-[#0E3A2F] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#F5F4F0] px-2.5 py-0.5 text-[11px] font-medium text-[#66746E]">
                      {preset.shortLabel}
                    </span>
                  </div>

                  <h3 className="text-[15px] font-bold text-[#1B2420] group-hover:text-[#0E3A2F] transition-colors">
                    {preset.role}
                  </h3>
                  <p className="text-xs text-[#6B7973] mt-1.5 leading-relaxed">
                    {preset.tagline}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#F0EDE6] flex items-center justify-between">
                  <span className="text-[11px] text-[#7B8882] line-clamp-1 pr-2">
                    {preset.studentHint}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#0E3A2F] transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reassuring Footer Trust Bar */}
      <footer className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-[#7B8882]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0E3A2F]" />
          简历与面试记录默认存于本地浏览器，保护隐私
        </span>
        <span className="inline-flex items-center gap-1.5">
          <HeartHandshake className="h-3.5 w-3.5 text-[#0E3A2F]" />
          模拟镜头仅本地镜像预览，绝不上传视频画面
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#0E3A2F]" />
          支持零配置演示与 DeepSeek/通义千问/OpenAI 真实接口无缝切换
        </span>
      </footer>
    </main>
  );
}
