"use client";

import React from "react";
import {
  Volume2,
  VolumeX,
  Sparkles,
  Home,
  RotateCcw,
  Compass,
  Award,
  Info,
} from "lucide-react";
import { AiConfig } from "@/types/offerloop";
import { soundEngine } from "@/lib/sound";

interface HeaderNavProps {
  view: "landing" | "workspace";
  round: number;
  latestConfidence?: number;
  soundEnabled: boolean;
  aiConfig: AiConfig;
  onToggleSound: () => void;
  onOpenAiSettings: () => void;
  onOpenArchive: () => void;
  onOpenTechHighlights: () => void;
  onGoHome: () => void;
  onResetWorkspace: () => void;
}

export function HeaderNav({
  view,
  round,
  latestConfidence,
  soundEnabled,
  aiConfig,
  onToggleSound,
  onOpenAiSettings,
  onOpenArchive,
  onOpenTechHighlights,
  onGoHome,
  onResetWorkspace,
}: HeaderNavProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E6E3DC] bg-[#F8F7F4]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onGoHome();
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E3A2F] text-[#E6F2EC] shadow-sm transition-transform group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold tracking-tight text-[#1B2420]">
                面途
              </span>
              <span className="rounded-md bg-[#EAF2EE] px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#0E3A2F]">
                OfferLoop
              </span>
            </div>
            <p className="text-[11px] text-[#6B7973] hidden sm:block">
              大学生低焦虑简历与面试练级闭环
            </p>
          </div>
        </button>

        {/* Right Utility Bar */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {view === "workspace" && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenArchive();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE7E2] bg-[#F2F7F4] px-3 py-1.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
              title="查看个人成长档案、多轮成绩与简历版本时间轴"
            >
              <Award className="h-3.5 w-3.5 text-[#C28229]" />
              <span className="hidden sm:inline">成长档案</span>
              <span className="text-[11px] opacity-80">· 第 {round} 轮</span>
              {latestConfidence !== undefined && (
                <span className="hidden md:inline rounded-full bg-white/80 px-1.5 py-0.2 text-[10px] font-bold text-[#9B6318]">
                  信心 {latestConfidence}
                </span>
              )}
            </button>
          )}

          {/* Tech Highlights / Judge Guide Pill */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenTechHighlights();
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#515F59] hover:border-[#0E3A2F]/40 hover:text-[#0E3A2F] transition-colors cursor-pointer"
            title="查看面途产品理念与核心技术亮点"
          >
            <Info className="h-3.5 w-3.5 text-[#0E3A2F]" />
            <span className="hidden lg:inline">技术亮点</span>
          </button>

          {/* AI Engine Mode pill */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenAiSettings();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#304039] hover:border-[#0E3A2F]/40 hover:bg-[#F2F7F4] transition-colors cursor-pointer"
            title="切换内置零配置演示引擎或配置真实大模型 API"
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                aiConfig.mode === "custom" ? "text-[#C28229]" : "text-[#0E3A2F]"
              }`}
            />
            <span className="hidden sm:inline">
              {aiConfig.mode === "custom" ? "真实大模型" : "双引擎 · 演示就绪"}
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              soundEnabled
                ? "border-[#D4E2DC] bg-[#EAF2EE] text-[#0E3A2F]"
                : "border-[#E2DFD7] bg-white text-[#7B8882]"
            }`}
            title={soundEnabled ? "当前已开启轻柔交互音效，点击静音" : "音效已静音，点击开启"}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? "轻柔音效" : "已静音"}
            </span>
          </button>

          {view === "workspace" && (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoHome();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#515F59] hover:border-[#0E3A2F]/40 hover:text-[#0E3A2F] transition-colors cursor-pointer"
                title="返回首屏切换赛道"
              >
                <Home className="h-3.5 w-3.5" />
                <span className="hidden md:inline">赛道切换</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onResetWorkspace();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#E2DFD7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#7B8882] hover:border-[#C28229]/50 hover:text-[#9A6319] transition-colors cursor-pointer"
                title="重置当前赛道演示数据"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
