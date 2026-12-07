"use client";

import React from "react";
import {
  X,
  Award,
  Building2,
  History,
  TrendingUp,
  Star,
  Printer,
  ArrowRight,
} from "lucide-react";
import {
  CompanyProfile,
  InterviewReview,
  ResumeData,
  ResumeVersion,
  StepId,
} from "@/types/offerloop";
import { soundEngine } from "@/lib/sound";

interface GrowthArchiveDrawerProps {
  open: boolean;
  round: number;
  resume: ResumeData;
  versions: ResumeVersion[];
  companyProfile: CompanyProfile | null;
  reviews: InterviewReview[];
  onClose: () => void;
  onJumpStep: (step: StepId) => void;
}

export function GrowthArchiveDrawer({
  open,
  round,
  resume,
  versions,
  companyProfile,
  reviews,
  onClose,
  onJumpStep,
}: GrowthArchiveDrawerProps) {
  if (!open) return null;

  const latestReview = reviews[reviews.length - 1];

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-[#0B3127]/35 backdrop-blur-xs">
      <div
        className="flex-1"
        onClick={() => {
          soundEngine.playClick();
          onClose();
        }}
      />
      <aside className="w-full max-w-md bg-[#FAF9F6] border-l border-[#E6E3DC] h-full shadow-2xl flex flex-col animate-fade-up">
        {/* Header */}
        <div className="p-5 border-b border-[#E6E3DC] bg-white flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0E3A2F]">
              <Award className="h-3.5 w-3.5" />
              面途 · 个人成长档案
            </div>
            <h3 className="text-base font-bold text-[#1B2420] mt-0.5">
              {resume.name} 的练级全景记录
            </h3>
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Overview Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-[#DCE5E0] bg-white p-3 text-center">
              <div className="text-[10px] text-[#6B7973]">当前轮次</div>
              <div className="text-xl font-bold text-[#0E3A2F] mt-0.5">
                第 {round} 轮
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCE5E0] bg-white p-3 text-center">
              <div className="text-[10px] text-[#6B7973]">简历演进</div>
              <div className="text-xl font-bold text-[#0E3A2F] mt-0.5">
                {versions.length} 版
              </div>
            </div>
            <div className="rounded-2xl border border-[#F2DFBE] bg-[#FDF6EA] p-3 text-center">
              <div className="text-[10px] text-[#9B6318]">最新信心</div>
              <div className="text-xl font-bold text-[#C28229] mt-0.5">
                {latestReview ? latestReview.confidenceScore : "--"}
              </div>
            </div>
          </div>

          {/* Target Company Summary */}
          {companyProfile && (
            <section className="rounded-2xl border border-[#C6DDD4] bg-[#F5FAF7] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A2F]">
                  <Building2 className="h-4 w-4" />
                  目标企业：{companyProfile.name}
                </span>
                <span className="text-[10px] text-[#596861]">
                  {resume.targetRole}
                </span>
              </div>
              <p className="text-[11px] text-[#35433D] leading-relaxed">
                {companyProfile.coreBusiness}
              </p>
              <div className="flex flex-wrap gap-1 pt-0.5">
                {companyProfile.cultureKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-white border border-[#D4E2DC] px-2 py-0.5 text-[10px] font-medium text-[#0E3A2F]"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Multi-Round Interview History */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#1B2420] inline-flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#0E3A2F]" />
                历轮面试成长轨迹（{reviews.length} 轮已复盘）
              </h4>
            </div>
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8D4CB] bg-white p-4 text-xs text-[#7B8882] text-center">
                完成一轮模拟面试与复盘后，你的历轮成长数据将在这里自动沉淀。
              </div>
            ) : (
              <div className="space-y-2">
                {reviews.map((r) => (
                  <div
                    key={r.round}
                    className="rounded-2xl border border-[#E6E3DC] bg-white p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0E3A2F]">
                        第 {r.round} 轮演练 · {r.completedAt}
                      </span>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-[#1B2420]">
                          综合 {r.overallScore}
                        </span>
                        <span className="font-bold text-[#C28229]">
                          信心 {r.confidenceScore}
                        </span>
                      </div>
                    </div>
                    {(r.preMoodRating || r.postMoodRating) && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-medium text-[#9B6318] bg-[#FDF6EA] rounded-full px-2 py-0.5">
                        <Star className="h-2.5 w-2.5 fill-[#C28229]" />
                        <span>
                          主观底气：练前 {r.preMoodRating ?? "-"}★ → 练后{" "}
                          {r.postMoodRating ?? "-"}★
                        </span>
                      </div>
                    )}
                    <p className="text-[11px] text-[#596861] line-clamp-2">
                      {r.encouragementTitle}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Resume Version Timeline */}
          <section className="space-y-2.5">
            <h4 className="text-xs font-bold text-[#1B2420] inline-flex items-center gap-1.5">
              <History className="h-4 w-4 text-[#0E3A2F]" />
              简历迭代版本时间轴
            </h4>
            <div className="space-y-2 border-l-2 border-[#D4E2DC] pl-3.5 ml-1.5">
              {versions.map((v, idx) => (
                <div
                  key={v.id}
                  className="relative rounded-xl border border-[#E6E3DC] bg-white p-3"
                >
                  <span
                    className={`absolute -left-[21px] top-3.5 h-2.5 w-2.5 rounded-full border-2 border-white ${
                      idx === versions.length - 1 ? "bg-[#0E3A2F]" : "bg-[#9BB7AC]"
                    }`}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1B2420]">
                      {v.label}
                    </span>
                    <span className="text-[10px] text-[#7B8882]">
                      {v.createdAt}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7973] mt-0.5">{v.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer Quick Actions */}
        <div className="p-4 border-t border-[#E6E3DC] bg-white flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
              onJumpStep(6);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E0] bg-[#F2F7F4] px-3.5 py-2 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
          >
            <span>去回写与对比</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
              onJumpStep(1);
              setTimeout(() => window.print(), 250);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E3A2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#165142] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>导出最新简历 PDF</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
