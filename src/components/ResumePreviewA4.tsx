"use client";

import React, { useState } from "react";
import { Printer, History, Mail, Phone, GraduationCap } from "lucide-react";
import { ResumeData, ResumeVersion } from "@/types/offerloop";
import { soundEngine } from "@/lib/sound";

interface ResumePreviewA4Props {
  resume: ResumeData;
  versions: ResumeVersion[];
  highlightVersionBadge?: string;
}

export function ResumePreviewA4({
  resume,
  versions,
  highlightVersionBadge,
}: ResumePreviewA4Props) {
  const [selectedVersionId, setSelectedVersionId] = useState<string>("latest");

  const validSelectedId =
    selectedVersionId === "latest" ||
    versions.some((v) => v.id === selectedVersionId)
      ? selectedVersionId
      : "latest";

  const activeData =
    validSelectedId === "latest"
      ? resume
      : versions.find((v) => v.id === validSelectedId)?.data || resume;

  const latestLabel =
    highlightVersionBadge ||
    versions[versions.length - 1]?.label ||
    "v1 初稿";

  const handlePrint = () => {
    soundEngine.playClick();
    window.print();
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Top Preview Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E3DC] bg-white px-4 py-2.5">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#0E3A2F]" />
          <span className="text-xs font-semibold text-[#1B2420]">
            实时 A4 简历预览
          </span>
          <select
            value={validSelectedId}
            onChange={(e) => {
              soundEngine.playClick();
              setSelectedVersionId(e.target.value);
            }}
            className="rounded-lg border border-[#DCE5E0] bg-[#F2F7F4] px-2.5 py-1 text-[11px] font-semibold text-[#0E3A2F] focus:outline-none cursor-pointer"
          >
            <option value="latest">当前最新（{latestLabel}）</option>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} · {v.createdAt}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E3A2F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#165142] transition-colors cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>导出 PDF</span>
        </button>
      </div>

      {/* Crisp A4 Sheet */}
      <article className="print-only-resume rounded-2xl border border-[#E3E0D8] bg-white p-6 sm:p-8 shadow-[0_12px_36px_-18px_rgba(14,58,47,0.16)] text-[#1B2420]">
        {/* Header */}
        <div className="border-b-2 border-[#0E3A2F] pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0E3A2F]">
                {activeData.name || "你的姓名"}
              </h2>
              <p className="text-sm font-medium text-[#3C4B44] mt-0.5">
                求职意向：{activeData.targetRole || "目标岗位"}
              </p>
            </div>
            <div className="text-right text-xs text-[#596861] space-y-1">
              <div className="inline-flex items-center gap-1.5">
                <Phone className="h-3 w-3 text-[#0E3A2F]" />
                <span>{activeData.phone}</span>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <Mail className="h-3 w-3 text-[#0E3A2F]" />
                <span>{activeData.email}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4C5C55]">
            <span className="inline-flex items-center gap-1 font-medium">
              <GraduationCap className="h-3.5 w-3.5 text-[#0E3A2F]" />
              {activeData.school}
            </span>
            <span>{activeData.major}</span>
            <span className="rounded bg-[#EAF2EE] px-1.5 py-0.5 text-[11px] font-medium text-[#0E3A2F]">
              {activeData.gradYear}
            </span>
          </div>
        </div>

        {/* Summary */}
        {activeData.summary && (
          <section className="mt-4">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#0E3A2F] border-b border-[#E6E3DC] pb-1 mb-2">
              个人简介
            </h3>
            <p className="text-xs leading-relaxed text-[#384740]">
              {activeData.summary}
            </p>
          </section>
        )}

        {/* Experiences */}
        <section className="mt-4">
          <h3 className="text-xs font-bold tracking-wider uppercase text-[#0E3A2F] border-b border-[#E6E3DC] pb-1 mb-2.5">
            校园项目与实践经历
          </h3>
          <div className="space-y-4">
            {activeData.experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="font-semibold text-[13px] text-[#16211D]">
                    {exp.title}
                    {exp.role && (
                      <span className="ml-2 text-xs font-medium text-[#0E3A2F]">
                        · {exp.role}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#7B8882] font-medium">
                    {exp.period}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1.5 pl-4 list-disc marker:text-[#0E3A2F]/60">
                  {exp.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="text-xs leading-[1.65] text-[#35433D]"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        {activeData.skills.length > 0 && (
          <section className="mt-4">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#0E3A2F] border-b border-[#E6E3DC] pb-1 mb-2">
              专业技能与工具
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {activeData.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-md border border-[#DCE5E0] bg-[#F5F9F7] px-2 py-0.5 text-[11px] font-medium text-[#2A3B34]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
