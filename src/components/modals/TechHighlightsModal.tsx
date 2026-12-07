"use client";

import React from "react";
import {
  X,
  Sparkles,
  RefreshCw,
  AudioLines,
  HeartHandshake,
  ShieldCheck,
  FileSearch2,
} from "lucide-react";
import { soundEngine } from "@/lib/sound";

interface TechHighlightsModalProps {
  open: boolean;
  onClose: () => void;
  onLaunchShowcase: () => void;
}

const HIGHLIGHTS = [
  {
    icon: RefreshCw,
    tag: "闭环架构",
    title: "6 步螺旋练级状态机 & 红绿 Diff 回写引擎",
    desc: "打破市面单点 AI 简历/聊天工具的割裂感：每次模拟面试的真实问答洞察都能自动生成红绿 Diff，一键回写升级简历版本（v1 → v2 → v3），再携带新简历进入下一轮演练，实时绘制多轮成长曲线。",
  },
  {
    icon: AudioLines,
    tag: "语音工程",
    title: "分句静音帧拼接真人语音管线（Anti-Announcer TTS）",
    desc: "告别机械播音腔：服务端按语义拆句并拼接真实 MPEG-2 静音帧（换气 260ms / 思考 480ms / 呼吸 1150ms），结合微韵律变化与 28 条企业专场离线 MP3 双保险，实现自然真人对话质感与断网秒播。",
  },
  {
    icon: FileSearch2,
    tag: "轻量化 RAG",
    title: "PDF 非结构化解析 + 目标企业情报注入",
    desc: "内置 unpdf 服务端解析管线，支持真实上传 PDF 简历与目标公司宣讲资料；自动提取核心业务、主力产品与文化关键词并注入后续押题、面试官人设、防忘词速查小抄与企业契合度复盘。",
  },
  {
    icon: HeartHandshake,
    tag: "人文温度",
    title: "低焦虑情绪陪伴感官体系 & 端侧隐私优先",
    desc: "专为初入校招的大学生设计：森绿暖白减压美学、Web Audio 零依赖有机木质音效、考前深呼吸引导、卡壳急救卡、练前/练后底气星级对比；简历与本地镜头练习全程端侧零上传，保护学生隐私。",
  },
];

export function TechHighlightsModal({
  open,
  onClose,
  onLaunchShowcase,
}: TechHighlightsModalProps) {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0B3127]/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl border border-[#E6E3DC] bg-[#FAF9F6] p-6 shadow-2xl animate-fade-up my-auto">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E6E3DC]">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-xs font-semibold text-[#0E3A2F] mb-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              面途 OfferLoop · 产品理念与工程亮点
            </div>
            <h3 className="text-lg font-bold text-[#1B2420]">
              为什么我们这样设计？—— 写给评委与体验者
            </h3>
            <p className="text-xs text-[#6B7973] mt-1">
              聚焦高校毕业生就业赋能：把面试焦虑提前消化在安全区，让每位大学生都能带着升级后的简历与真底气走进考场。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="rounded-full p-1.5 text-[#7B8882] hover:bg-[#ECEAE3] hover:text-[#1B2420] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E6E3DC] bg-white p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#0E3A2F]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="rounded-full bg-[#F5F4F0] px-2 py-0.5 text-[10px] font-semibold text-[#596861]">
                    {item.tag}
                  </span>
                </div>
                <h4 className="text-xs sm:text-[13px] font-bold text-[#1B2420] leading-snug">
                  {item.title}
                </h4>
                <p className="text-[11px] text-[#596861] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E6E3DC] flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7973]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0E3A2F]" />
            双模式 AI 引擎：支持配置真实大模型实时生成，无 Key/断网亦可 100% 流畅体验
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playNextRound();
              onClose();
              onLaunchShowcase();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E3A2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#165142] shadow-sm cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>一键体验「字节跳动 · 2 轮高光存档」</span>
          </button>
        </div>
      </div>
    </div>
  );
}
