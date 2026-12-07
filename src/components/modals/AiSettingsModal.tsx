"use client";

import React, { useEffect, useState } from "react";
import { X, Sparkles, ShieldCheck, Cpu, CheckCircle2, AudioLines } from "lucide-react";
import { AiConfig } from "@/types/offerloop";
import { soundEngine } from "@/lib/sound";

interface AiSettingsModalProps {
  open: boolean;
  config: AiConfig;
  onClose: () => void;
  onSave: (next: AiConfig) => void;
}

const PROVIDER_PRESETS = [
  {
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  {
    name: "通义千问 (DashScope)",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: "qwen-plus",
  },
  {
    name: "OpenAI 兼容",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
];

export function AiSettingsModal({
  open,
  config,
  onClose,
  onSave,
}: AiSettingsModalProps) {
  const [draft, setDraft] = useState<AiConfig>(config);

  // Sync draft whenever modal opens or persisted config hydrates
  useEffect(() => {
    if (open) {
      setDraft({
        ...config,
        ttsMode: config.ttsMode || "neural",
        ttsBaseUrl: config.ttsBaseUrl || "https://api.openai.com/v1",
        ttsModel: config.ttsModel || "gpt-4o-mini-tts",
        ttsVoice: config.ttsVoice || "nova",
      });
    }
  }, [open, config]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B3127]/35 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl border border-[#E6E3DC] bg-[#FAF9F6] p-6 shadow-2xl animate-fade-up my-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-xs font-semibold text-[#0E3A2F] mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              AI 对话与真人语音引擎设置
            </div>
            <h3 className="text-lg font-bold text-[#1B2420]">
              选择驱动方式
            </h3>
            <p className="text-xs text-[#6B7973] mt-1">
              即使不填任何 Key 或离线答辩，内置演示引擎与预生成真人语音包也能 100% 流畅跑通全流程。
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

        {/* LLM Mode cards */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setDraft({ ...draft, mode: "demo" });
            }}
            className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              draft.mode === "demo"
                ? "border-[#0E3A2F] bg-[#EAF2EE]/70 ring-1 ring-[#0E3A2F]"
                : "border-[#E6E3DC] bg-white hover:border-[#0E3A2F]/40"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <ShieldCheck className="h-5 w-5 text-[#0E3A2F]" />
              {draft.mode === "demo" && (
                <CheckCircle2 className="h-4 w-4 text-[#0E3A2F]" />
              )}
            </div>
            <div className="text-sm font-semibold text-[#1B2420]">
              内置高拟真演示引擎
            </div>
            <p className="text-xs text-[#6B7973] mt-1 leading-relaxed">
              零配置、秒级响应、断网可用，答辩现场稳稳不翻车。
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setDraft({ ...draft, mode: "custom" });
            }}
            className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
              draft.mode === "custom"
                ? "border-[#0E3A2F] bg-[#EAF2EE]/70 ring-1 ring-[#0E3A2F]"
                : "border-[#E6E3DC] bg-white hover:border-[#0E3A2F]/40"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <Cpu className="h-5 w-5 text-[#C28229]" />
              {draft.mode === "custom" && (
                <CheckCircle2 className="h-4 w-4 text-[#0E3A2F]" />
              )}
            </div>
            <div className="text-sm font-semibold text-[#1B2420]">
              接入真实大模型 API
            </div>
            <p className="text-xs text-[#6B7973] mt-1 leading-relaxed">
              支持 DeepSeek / 通义千问 / OpenAI 兼容接口（异常自动兜底）。
            </p>
          </button>
        </div>

        {draft.mode === "custom" && (
          <div className="mt-3.5 space-y-3 rounded-2xl border border-[#E6E3DC] bg-white p-4">
            <div className="flex flex-wrap gap-1.5">
              {PROVIDER_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDraft({
                      ...draft,
                      baseUrl: p.baseUrl,
                      model: p.model,
                    });
                  }}
                  className="rounded-full border border-[#DDE7E2] bg-[#F2F7F4] px-2.5 py-1 text-[11px] font-medium text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
                >
                  快捷填充：{p.name}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#515F59] mb-1">
                API Base URL
              </label>
              <input
                type="text"
                value={draft.baseUrl}
                onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
                placeholder="https://api.deepseek.com/v1"
                className="w-full rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#515F59] mb-1">
                  模型名称 (Model)
                </label>
                <input
                  type="text"
                  value={draft.model}
                  onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                  placeholder="deepseek-chat"
                  className="w-full rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#515F59] mb-1">
                  API Key（仅存于本地浏览器）
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Voice Engine Extension Section */}
        <div className="mt-4 rounded-2xl border border-[#E6E3DC] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B2420]">
              <AudioLines className="h-4 w-4 text-[#0E3A2F]" />
              面试官语音引擎
            </span>
            <div className="flex rounded-full bg-[#F3F1EC] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDraft({ ...draft, ttsMode: "neural" });
                }}
                className={`rounded-full px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                  (draft.ttsMode || "neural") === "neural"
                    ? "bg-[#0E3A2F] text-white"
                    : "text-[#596861]"
                }`}
              >
                内置分句神经声线
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDraft({ ...draft, ttsMode: "custom" });
                }}
                className={`rounded-full px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                  draft.ttsMode === "custom"
                    ? "bg-[#0E3A2F] text-white"
                    : "text-[#596861]"
                }`}
              >
                自定义商用 TTS
              </button>
            </div>
          </div>

          {(draft.ttsMode || "neural") === "neural" ? (
            <p className="text-[11px] text-[#6B7973] leading-relaxed">
              默认采用「离线预生成 MP3 + 服务端分句呼吸停顿神经合成」双保险，免 Key、带真实停顿与三位面试官专属声线。
            </p>
          ) : (
            <div className="space-y-2.5 pt-1">
              <p className="text-[11px] text-[#6B7973]">
                兼容 OpenAI `/audio/speech` 格式的商用超拟真语音接口（如 OpenAI TTS / MiniMax / 豆包网关），调用失败时自动降级回内置神经声线。
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={draft.ttsBaseUrl || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, ttsBaseUrl: e.target.value })
                  }
                  placeholder="Base URL (如 https://api.openai.com/v1)"
                  className="rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                />
                <input
                  type="password"
                  value={draft.ttsApiKey || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, ttsApiKey: e.target.value })
                  }
                  placeholder="TTS API Key"
                  className="rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                />
                <input
                  type="text"
                  value={draft.ttsModel || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, ttsModel: e.target.value })
                  }
                  placeholder="模型 (如 gpt-4o-mini-tts)"
                  className="rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                />
                <input
                  type="text"
                  value={draft.ttsVoice || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, ttsVoice: e.target.value })
                  }
                  placeholder="音色 (如 nova / alloy)"
                  className="rounded-xl border border-[#DFDCD4] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="rounded-xl border border-[#DFDCD4] bg-white px-4 py-2 text-xs font-medium text-[#515F59] hover:bg-[#F3F1EC] cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playAdoptSuccess();
              onSave(draft);
              onClose();
            }}
            className="rounded-xl bg-[#0E3A2F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#165142] shadow-sm cursor-pointer"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
}
