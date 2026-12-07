"use client";

import React, { useRef, useState } from "react";
import {
  Sparkles,
  Plus,
  Trash2,
  Upload,
  Check,
  ArrowRight,
  Loader2,
  X,
  Leaf,
} from "lucide-react";
import {
  AiConfig,
  ResumeData,
  ResumeExperience,
  ResumeVersion,
  TrackId,
} from "@/types/offerloop";
import { ResumePreviewA4 } from "@/components/ResumePreviewA4";
import {
  aiParseResumeText,
  aiPolishBullet,
  parseCompanyDocument,
} from "@/lib/ai-client";
import { soundEngine } from "@/lib/sound";

interface Step1ResumeEditorProps {
  resume: ResumeData;
  versions: ResumeVersion[];
  trackId: TrackId;
  aiConfig: AiConfig;
  onChangeResume: (next: ResumeData) => void;
  onSaveSnapshot: (label: string, note: string, data: ResumeData) => void;
  onNextStep: () => void;
}

interface PolishPreview {
  expId: string;
  bulletIndex: number;
  improved: string;
  reason: string;
}

export function Step1ResumeEditor({
  resume,
  versions,
  trackId,
  aiConfig,
  onChangeResume,
  onSaveSnapshot,
  onNextStep,
}: Step1ResumeEditorProps) {
  const [skillInput, setSkillInput] = useState("");
  const [polishingKey, setPolishingKey] = useState<string | null>(null);
  const [polishPreview, setPolishPreview] = useState<PolishPreview | null>(null);
  const [importingFile, setImportingFile] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Real-time warm resume health evaluation
  const allBullets = resume.experiences.flatMap((e) => e.bullets).filter((b) => b.trim().length > 0);
  const metricBulletCount = allBullets.filter((b) =>
    /\d+%|\d+\+|\d+\.\d+|\d+\s*(人|份|个|万|元|倍|秒|周|天|页|家|篇)/.test(b)
  ).length;
  const actionVerbCount = allBullets.filter((b) =>
    /(主导|搭建|优化|设计|重构|封装|抽离|推动|协同|统筹|梳理|落地|实现|验证|缩短|提升|增长|降低|签约)/.test(b)
  ).length;
  const infoCompleteScore =
    [resume.name, resume.targetRole, resume.school, resume.major, resume.email]
      .filter((f) => f && f.trim() && !f.includes("你的姓名") && !f.includes("就读院校"))
      .length * 6; // max 30
  const metricScore = Math.min(35, metricBulletCount * 12);
  const actionScore = Math.min(25, actionVerbCount * 7);
  const skillScore = Math.min(10, resume.skills.length * 2);
  const healthScore = Math.min(98, Math.max(35, infoCompleteScore + metricScore + actionScore + skillScore));
  const healthHint =
    healthScore >= 85
      ? "含金量很扎实！已具备量化结果与动作表达，可直接去第 2 步对齐目标公司与 JD。"
      : metricBulletCount < 2
        ? "基础不错！试着点 1-2 条经历旁的「STAR 润色」，补上量化数据后含金量会立刻冲上 85%+。"
        : "结构挺清晰了，再补充 1 条具体结果或核心技能标签就更稳啦！";

  const updateField = <K extends keyof ResumeData>(key: K, val: ResumeData[K]) => {
    onChangeResume({ ...resume, [key]: val });
  };

  const updateExperience = (expId: string, updater: (exp: ResumeExperience) => ResumeExperience) => {
    onChangeResume({
      ...resume,
      experiences: resume.experiences.map((e) => (e.id === expId ? updater(e) : e)),
    });
  };

  const addExperience = () => {
    soundEngine.playClick();
    const nextExp: ResumeExperience = {
      id: `exp-${Date.now()}`,
      title: "新增校园项目 / 实习 / 竞赛经历",
      role: "担任角色",
      period: "2025.09 - 2025.12",
      bullets: ["用大白话写下你做过的事，再点击右侧「STAR 润色」升级表述。"],
    };
    onChangeResume({
      ...resume,
      experiences: [...resume.experiences, nextExp],
    });
  };

  const removeExperience = (expId: string) => {
    if (resume.experiences.length <= 1) return;
    soundEngine.playClick();
    onChangeResume({
      ...resume,
      experiences: resume.experiences.filter((e) => e.id !== expId),
    });
  };

  const handlePolishBullet = async (
    expId: string,
    expTitle: string,
    bulletIndex: number,
    bullet: string
  ) => {
    if (!bullet.trim()) return;
    soundEngine.playClick();
    const key = `${expId}-${bulletIndex}`;
    setPolishingKey(key);
    try {
      const res = await aiPolishBullet({
        bullet,
        expTitle,
        trackId,
        aiConfig,
      });
      setPolishPreview({
        expId,
        bulletIndex,
        improved: res.data.improved,
        reason: res.data.reason,
      });
    } finally {
      setPolishingKey(null);
    }
  };

  const handleAdoptPolish = () => {
    if (!polishPreview) return;
    soundEngine.playAdoptSuccess();
    const nextResume: ResumeData = {
      ...resume,
      experiences: resume.experiences.map((exp) => {
        if (exp.id !== polishPreview.expId) return exp;
        const nextBullets = [...exp.bullets];
        nextBullets[polishPreview.bulletIndex] = polishPreview.improved;
        return { ...exp, bullets: nextBullets };
      }),
    };
    onChangeResume(nextResume);
    onSaveSnapshot("v1.1 STAR 润色版", "应用 AI STAR 经历润色", nextResume);
    setPolishPreview(null);
  };

  const handleAddSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    soundEngine.playClick();
    if (!resume.skills.includes(clean)) {
      updateField("skills", [...resume.skills, clean]);
    }
    setSkillInput("");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingFile(true);
    setImportNotice(null);
    try {
      const parsedDoc = await parseCompanyDocument(file);
      const structured = await aiParseResumeText({
        rawResumeText: parsedDoc.text,
        sourceFileName: parsedDoc.fileName,
        resume,
        trackId,
        aiConfig,
      });
      soundEngine.playAdoptSuccess();
      onChangeResume(structured.data);
      onSaveSnapshot(
        "v1 导入简历版",
        `从 ${parsedDoc.fileName} 智能解析导入`,
        structured.data
      );
      setImportNotice(
        `已成功解析「${parsedDoc.fileName}」（提取 ${parsedDoc.charCount} 字）并智能回填到简历表单，快试试点击右侧「STAR 润色」吧！`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "解析失败，建议上传文字版 .pdf / .txt / .md 简历。";
      setImportNotice(msg);
    } finally {
      setImportingFile(false);
      e.target.value = "";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-up">
      {/* Left: Structured Editor */}
      <div className="lg:col-span-7 space-y-5">
        {/* Warm encouraging banner */}
        <div className="rounded-2xl border border-[#D4E2DC] bg-[#F2F7F4] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0E3A2F] text-[#E6F2EC] mt-0.5">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0E3A2F]">
                第 1 步 · 写改简历：先把校园经历“说清楚”，不用一开始就完美
              </h2>
              <p className="text-xs text-[#4C5C55] mt-0.5 leading-relaxed">
                哪怕只是课程大作业、社团外联或小比赛，点击每条经历旁的「STAR 润色」，系统都会温柔地帮你提炼成 HR 爱看的量化表达。
              </p>
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={importingFile}
              onClick={() => {
                soundEngine.playClick();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E3A2F]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
            >
              {importingFile ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{importingFile ? "解析简历中…" : "导入 PDF / 文本简历"}</span>
            </button>
          </div>
        </div>

        {/* Real-time Warm Resume Health Check Bar */}
        <div className="rounded-2xl border border-[#E6E3DC] bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EE] text-sm font-bold text-[#0E3A2F]">
              {healthScore}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#1B2420]">
                  实时简历含金量体检
                </span>
                <span className="rounded-full bg-[#F5F4F0] px-2 py-0.5 text-[10px] font-medium text-[#596861]">
                  量化数据 {metricBulletCount} 处 · 动作词 {actionVerbCount} 处
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full max-w-[240px] rounded-full bg-[#EAF2EE] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0E3A2F] transition-all duration-500"
                  style={{ width: `${healthScore}%` }}
                />
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#596861] leading-relaxed sm:text-right max-w-md">
            💡 {healthHint}
          </p>
        </div>

        {importNotice && (
          <div className="rounded-xl border border-[#D4E2DC] bg-white px-4 py-2.5 text-xs text-[#0E3A2F] flex items-center justify-between">
            <span>{importNotice}</span>
            <button
              type="button"
              onClick={() => setImportNotice(null)}
              className="text-[#7B8882] hover:text-[#1B2420] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Basic Info Card */}
        <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#1B2420]">基本信息与求职意向</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                姓名
              </label>
              <input
                type="text"
                value={resume.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                目标岗位
              </label>
              <input
                type="text"
                value={resume.targetRole}
                onChange={(e) => updateField("targetRole", e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                学校
              </label>
              <input
                type="text"
                value={resume.school}
                onChange={(e) => updateField("school", e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                  专业
                </label>
                <input
                  type="text"
                  value={resume.major}
                  onChange={(e) => updateField("major", e.target.value)}
                  className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                  届别
                </label>
                <input
                  type="text"
                  value={resume.gradYear}
                  onChange={(e) => updateField("gradYear", e.target.value)}
                  className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-2.5 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                手机号
              </label>
              <input
                type="text"
                value={resume.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
                邮箱
              </label>
              <input
                type="text"
                value={resume.email}
                onChange={(e) => updateField("email", e.target.value)}
                className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#6B7973] mb-1">
              个人简介（2-3 句，展现真诚与优势）
            </label>
            <textarea
              rows={2}
              value={resume.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              className="w-full rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none resize-none"
            />
          </div>
        </section>

        {/* Experiences Card */}
        <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#1B2420]">
                校园项目 / 实习 / 竞赛经历
              </h3>
              <p className="text-[11px] text-[#7B8882] mt-0.5">
                试试点击任意一条经历右侧的「STAR 润色」，体验“青涩口水话 → 专业高分句”的蜕变
              </p>
            </div>
            <button
              type="button"
              onClick={addExperience}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E0] bg-[#F2F7F4] px-3 py-1.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>新增经历</span>
            </button>
          </div>

          <div className="space-y-4">
            {resume.experiences.map((exp, expIdx) => (
              <div
                key={exp.id}
                className="rounded-2xl border border-[#EAE7E0] bg-[#FAF9F6]/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#0E3A2F] bg-[#EAF2EE] px-2 py-0.5 rounded-md">
                    经历 #{expIdx + 1}
                  </span>
                  {resume.experiences.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="text-xs text-[#9AA5A0] hover:text-[#B45309] cursor-pointer"
                      title="删除此段经历"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={exp.title}
                    onChange={(e) =>
                      updateExperience(exp.id, (cur) => ({
                        ...cur,
                        title: e.target.value,
                      }))
                    }
                    placeholder="项目 / 活动名称"
                    className="sm:col-span-1 rounded-xl border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      updateExperience(exp.id, (cur) => ({
                        ...cur,
                        role: e.target.value,
                      }))
                    }
                    placeholder="担任角色"
                    className="rounded-xl border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) =>
                      updateExperience(exp.id, (cur) => ({
                        ...cur,
                        period: e.target.value,
                      }))
                    }
                    placeholder="2025.09 - 2025.12"
                    className="rounded-xl border border-[#E2DFD7] bg-white px-3 py-1.5 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none"
                  />
                </div>

                {/* Bullets */}
                <div className="space-y-2.5">
                  {exp.bullets.map((bullet, bIdx) => {
                    const key = `${exp.id}-${bIdx}`;
                    const isPolishing = polishingKey === key;
                    const showPreview =
                      polishPreview?.expId === exp.id &&
                      polishPreview?.bulletIndex === bIdx;

                    return (
                      <div key={bIdx} className="space-y-2">
                        <div className="flex items-start gap-2">
                          <textarea
                            rows={2}
                            value={bullet}
                            onChange={(e) =>
                              updateExperience(exp.id, (cur) => {
                                const nextB = [...cur.bullets];
                                nextB[bIdx] = e.target.value;
                                return { ...cur, bullets: nextB };
                              })
                            }
                            className="flex-1 rounded-xl border border-[#E2DFD7] bg-white px-3 py-2 text-xs leading-relaxed text-[#1B2420] focus:border-[#0E3A2F] focus:outline-none resize-none"
                          />
                          <div className="flex flex-col gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={isPolishing}
                              onClick={() =>
                                handlePolishBullet(exp.id, exp.title, bIdx, bullet)
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-[#EAF2EE] px-2.5 py-1.5 text-[11px] font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                            >
                              {isPolishing ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Sparkles className="h-3 w-3" />
                              )}
                              <span>STAR 润色</span>
                            </button>
                            {exp.bullets.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  updateExperience(exp.id, (cur) => ({
                                    ...cur,
                                    bullets: cur.bullets.filter((_, i) => i !== bIdx),
                                  }));
                                }}
                                className="inline-flex items-center justify-center rounded-lg py-1 text-[11px] text-[#9AA5A0] hover:text-[#B45309] cursor-pointer"
                                title="删除这一条"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Inline STAR Polish Comparison Card */}
                        {showPreview && polishPreview && (
                          <div className="rounded-xl border border-[#BBD4C9] bg-[#F2F8F5] p-3.5 space-y-2 animate-fade-up">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0E3A2F]">
                                <Sparkles className="h-3.5 w-3.5" />
                                STAR 润色建议
                              </span>
                              <button
                                type="button"
                                onClick={() => setPolishPreview(null)}
                                className="text-[#7B8882] hover:text-[#1B2420] cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="text-xs leading-relaxed text-[#14332A] bg-white rounded-lg p-2.5 border border-[#D4E6DE]">
                              {polishPreview.improved}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] text-[#4C5C55]">
                                💡 {polishPreview.reason}
                              </span>
                              <button
                                type="button"
                                onClick={handleAdoptPolish}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#0E3A2F] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#165142] cursor-pointer"
                              >
                                <Check className="h-3 w-3" />
                                <span>一键采纳</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      updateExperience(exp.id, (cur) => ({
                        ...cur,
                        bullets: [...cur.bullets, ""],
                      }));
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0E3A2F] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>添加一条要点</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills Card */}
        <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#1B2420]">专业技能与工具标签</h3>
          <div className="flex flex-wrap gap-2">
            {resume.skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5E0] bg-[#F2F7F4] px-3 py-1 text-xs font-medium text-[#0E3A2F]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    updateField(
                      "skills",
                      resume.skills.filter((_, i) => i !== idx)
                    );
                  }}
                  className="text-[#6B7973] hover:text-[#1B2420] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="输入新技能（如 TypeScript / SQL / Figma），回车添加"
              className="flex-1 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="rounded-xl border border-[#DCE5E0] bg-[#F2F7F4] px-4 py-2 text-xs font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
            >
              添加
            </button>
          </div>
        </section>

        {/* Next Step CTA */}
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playStepChange();
              onNextStep();
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#0E3A2F] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#165142] transition-all cursor-pointer"
          >
            <span>简历有雏形啦，前往「2. 按 JD 定制」</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Right: Sticky Live A4 Resume Preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-20">
        <ResumePreviewA4 resume={resume} versions={versions} />
      </div>
    </div>
  );
}
