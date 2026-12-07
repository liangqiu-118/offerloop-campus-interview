"use client";

import React from "react";
import {
  FileText,
  SlidersHorizontal,
  ClipboardCheck,
  MessagesSquare,
  FileSearch,
  FilePenLine,
  ArrowRight,
  RotateCcw,
  Check,
} from "lucide-react";
import { StepId } from "@/types/offerloop";
import { soundEngine } from "@/lib/sound";

export interface StepMeta {
  id: StepId;
  title: string;
  shortDesc: string;
  comfortNote: string;
  outputLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const STEP_METAS: StepMeta[] = [
  {
    id: 1,
    title: "写改简历",
    shortDesc: "把课程作业与社团经历，用 STAR 法则翻译成企业语言",
    comfortNote: "不用怕经历单薄，先用大白话写，AI 陪你一步步打磨成亮点",
    outputLabel: "v1 结构化初稿 + A4 PDF",
    icon: FileText,
  },
  {
    id: 2,
    title: "按 JD 定制",
    shortDesc: "上传目标公司资料或输入公司名 AI 起底，同步按 JD 做红绿 Diff 精准改写",
    comfortNote: "摸清这家公司的业务与文化偏好，不再盲目海投，面试官也会直接化身该公司发问",
    outputLabel: "公司情报卡 + v2 定制简历",
    icon: SlidersHorizontal,
  },
  {
    id: 3,
    title: "面试准备",
    shortDesc: "根据简历与 JD 生成高频追问清单、STAR 答题骨架与避坑贴士",
    comfortNote: "提前把未知的题目变成熟悉的考纲，上场前心里稳稳有底",
    outputLabel: "专属押题与定心清单",
    icon: ClipboardCheck,
  },
  {
    id: 4,
    title: "模拟面试",
    shortDesc: "文字/语音双模态对答 + 可选镜头练习 + 卡壳思路急救卡",
    comfortNote: "5 秒深呼吸定心开场，答卡壳随时看急救卡，零压力脱敏练习",
    outputLabel: "真实感多轮问答记录",
    icon: MessagesSquare,
  },
  {
    id: 5,
    title: "面试复盘",
    shortDesc: "汉堡包正向激励报告、五维能力雷达与多轮信心成长曲线",
    comfortNote: "拒绝冰冷打击，先肯定你的闪光点，再给可照抄的升级句式",
    outputLabel: "能力雷达 + 信心指数",
    icon: FileSearch,
  },
  {
    id: 6,
    title: "回写简历",
    shortDesc: "把面试里说出的亮点与补强点一键回写简历，开启下一轮进阶",
    comfortNote: "每一次演练都沉淀为简历升级，带着更强的自己迎战下一轮",
    outputLabel: "v3 升级版 → 下一轮",
    icon: FilePenLine,
  },
];

interface StepLoopBarProps {
  activeStep: StepId;
  onSelectStep: (step: StepId) => void;
  variant?: "hero" | "compact";
  completedSteps?: StepId[];
  round?: number;
}

export function StepLoopBar({
  activeStep,
  onSelectStep,
  variant = "compact",
  completedSteps = [],
  round = 1,
}: StepLoopBarProps) {
  const isHero = variant === "hero";

  return (
    <div className="w-full select-none">
      {/* Main 6-card horizontal workflow matching the reference diagram */}
      <div className="overflow-x-auto pb-2">
        <div
          className={`mx-auto ${
            isHero ? "min-w-[820px] max-w-[1060px]" : "min-w-[780px]"
          }`}
        >
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-1.5 sm:gap-2">
            {STEP_METAS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStep === step.id;
              const isDone = completedSteps.includes(step.id) && !isActive;

              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playStepChange();
                      onSelectStep(step.id);
                    }}
                    className={`group relative flex flex-col items-center justify-center rounded-2xl border transition-all duration-300 cursor-pointer ${
                      isHero ? "px-3 py-6 sm:py-7" : "px-2.5 py-3"
                    } ${
                      isActive
                        ? "bg-[#0E3A2F] border-[#0E3A2F] text-white shadow-[0_14px_30px_-10px_rgba(14,58,47,0.45)] scale-[1.03] z-10"
                        : "bg-white border-[#E6E3DC] text-[#1B2420] hover:border-[#0E3A2F]/40 hover:bg-[#F2F7F4] hover:-translate-y-0.5"
                    }`}
                  >
                    {/* Step index / completion dot */}
                    <span
                      className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold transition-colors ${
                        isActive
                          ? "bg-white/15 text-white"
                          : isDone
                            ? "bg-[#EAF2EE] text-[#0E3A2F]"
                            : "bg-[#F3F1EC] text-[#7B8882]"
                      }`}
                    >
                      {isDone ? <Check className="h-3 w-3" /> : step.id}
                    </span>

                    <Icon
                      className={`transition-transform duration-300 group-hover:scale-105 ${
                        isHero ? "h-7 w-7 mb-3" : "h-5 w-5 mb-1.5"
                      } ${
                        isActive
                          ? "text-[#DDF0E7]"
                          : "text-[#0E3A2F]/80 group-hover:text-[#0E3A2F]"
                      }`}
                    />
                    <span
                      className={`font-semibold tracking-tight whitespace-nowrap ${
                        isHero ? "text-[15px]" : "text-[13px]"
                      }`}
                    >
                      {step.title}
                    </span>
                  </button>

                  {idx < STEP_METAS.length - 1 && (
                    <ArrowRight
                      className={`shrink-0 transition-colors ${
                        isHero ? "h-4 w-4" : "h-3.5 w-3.5"
                      } text-[#A7B0AA]`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Signature Return Loop Arrow from Step 6 (回写简历) back to Step 3 (面试准备) */}
          <div className="relative mt-2.5 h-8 grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]">
            {/* Columns 1..4 are empty; connector spans from center of Step 3 (col 5) to center of Step 6 (col 11) */}
            <div className="col-start-5 col-end-12 relative">
              {/* Left vertical rise into Step 3 with arrow tip */}
              <div className="absolute left-[8%] top-0 h-4 border-l-[1.5px] border-[#8FA199]">
                <div className="absolute -top-[4px] -left-[4.5px] h-0 w-0 border-x-[4px] border-x-transparent border-b-[6px] border-b-[#8FA199]" />
              </div>
              {/* Right vertical drop from Step 6 */}
              <div className="absolute right-[8%] top-0 h-4 border-r-[1.5px] border-[#8FA199]" />
              {/* Bottom horizontal connector line */}
              <div className="absolute left-[8%] right-[8%] top-4 border-b-[1.5px] border-[#8FA199] rounded-b-lg" />

              {/* Centered "下一轮" pill matching reference diagram */}
              <div className="absolute left-1/2 top-[3px] -translate-x-1/2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectStep(activeStep === 6 ? 3 : 6);
                  }}
                  title="完成复盘与回写后，可带着升级后的简历进入下一轮演练"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4CFC5] bg-[#F8F7F4] px-3 py-0.5 text-[11px] font-medium text-[#3B4C45] shadow-xs hover:border-[#0E3A2F] hover:text-[#0E3A2F] hover:bg-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3 text-[#0E3A2F]" />
                  <span>{round > 1 ? `下一轮 · 当前第 ${round} 轮` : "下一轮"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
