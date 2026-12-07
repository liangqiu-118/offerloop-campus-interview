"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Sprout,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Building2,
  Copy,
  Download,
  Check,
  Star,
} from "lucide-react";
import {
  AiConfig,
  CompanyProfile,
  InterviewMessage,
  InterviewReview,
  InterviewerPersona,
  ResumeData,
  TrackId,
} from "@/types/offerloop";
import { aiGenerateReview } from "@/lib/ai-client";
import { soundEngine } from "@/lib/sound";

interface Step5ReviewReportProps {
  resume: ResumeData;
  companyProfile: CompanyProfile | null;
  trackId: TrackId;
  round: number;
  persona: InterviewerPersona;
  messages: InterviewMessage[];
  reviews: InterviewReview[];
  preMoodRating?: number;
  postMoodRating?: number;
  aiConfig: AiConfig;
  onSaveReview: (review: InterviewReview) => void;
  onNextStep: () => void;
}

/** Pure SVG 5-Dimension Radar Chart for crisp competition-grade visuals */
function RadarChart({
  dimensions,
}: {
  dimensions: { label: string; score: number }[];
}) {
  const cx = 135;
  const cy = 128;
  const maxR = 78;
  const count = dimensions.length || 5;

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const rings = [0.33, 0.66, 1];
  const dataPoints = dimensions.map((d, i) =>
    getPoint(i, Math.max(0.15, Math.min(1, d.score / 100)))
  );
  const polygonStr = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg viewBox="0 0 270 256" className="w-full max-w-[260px] mx-auto">
      {/* Concentric pentagon grid */}
      {rings.map((ratio, rIdx) => {
        const pts = dimensions
          .map((_, i) => {
            const p = getPoint(i, ratio);
            return `${p.x},${p.y}`;
          })
          .join(" ");
        return (
          <polygon
            key={rIdx}
            points={pts}
            fill={rIdx === 2 ? "#F7FBF9" : "none"}
            stroke="#D8E5DF"
            strokeWidth="1"
          />
        );
      })}

      {/* Axes */}
      {dimensions.map((_, i) => {
        const outer = getPoint(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="#DCE7E2"
            strokeWidth="1"
          />
        );
      })}

      {/* Data Polygon */}
      <polygon
        points={polygonStr}
        fill="rgba(14, 58, 47, 0.18)"
        stroke="#0E3A2F"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Vertex Dots */}
      {dataPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="3.8"
          fill="#0E3A2F"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      ))}

      {/* Labels */}
      {dimensions.map((d, i) => {
        const lp = getPoint(i, 1.24);
        return (
          <g key={d.label}>
            <text
              x={lp.x}
              y={lp.y - 3}
              textAnchor="middle"
              className="fill-[#2A3B34] text-[10px] font-semibold"
            >
              {d.label}
            </text>
            <text
              x={lp.x}
              y={lp.y + 10}
              textAnchor="middle"
              className="fill-[#0E3A2F] text-[10px] font-bold"
            >
              {d.score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Multi-Round Growth Curve (Visible across Round 1 -> Round 2 -> ...) */
function GrowthCurveCard({ reviews }: { reviews: InterviewReview[] }) {
  if (reviews.length < 2) {
    return (
      <div className="rounded-2xl border border-dashed border-[#C7DBD1] bg-[#F5FAF7] p-5 flex flex-col justify-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A2F] mb-2">
          <TrendingUp className="h-4 w-4" />
          <span>多轮信心与胜任力成长曲线</span>
        </div>
        <p className="text-xs text-[#4C5C55] leading-relaxed">
          这是你的第 1 轮基准成绩（综合 {reviews[0]?.overallScore ?? "--"} / 信心{" "}
          {reviews[0]?.confidenceScore ?? "--"}）。
          完成下一步<strong>「回写简历」</strong>并点击<strong>「开启下一轮」</strong>后，系统会自动在这里绘制你的多轮进步上升曲线！
        </p>
      </div>
    );
  }

  const width = 340;
  const height = 140;
  const padX = 36;
  const padY = 22;
  const stepX = (width - padX * 2) / Math.max(reviews.length - 1, 1);

  const toY = (score: number) =>
    height - padY - ((Math.max(50, Math.min(100, score)) - 50) / 50) * (height - padY * 2);

  const overallPts = reviews.map((r, i) => ({
    x: padX + i * stepX,
    y: toY(r.overallScore),
    val: r.overallScore,
    round: r.round,
  }));

  const confPts = reviews.map((r, i) => ({
    x: padX + i * stepX,
    y: toY(r.confidenceScore),
    val: r.confidenceScore,
    round: r.round,
  }));

  return (
    <div className="rounded-2xl border border-[#D4E2DC] bg-white p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A2F]">
          <TrendingUp className="h-4 w-4" />
          多轮成长曲线（共 {reviews.length} 轮）
        </span>
        <div className="flex items-center gap-3 text-[10px] font-medium">
          <span className="inline-flex items-center gap-1 text-[#0E3A2F]">
            <span className="h-2 w-2 rounded-full bg-[#0E3A2F]" />
            综合胜任力
          </span>
          <span className="inline-flex items-center gap-1 text-[#C28229]">
            <span className="h-2 w-2 rounded-full bg-[#C28229]" />
            信心指数
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36">
        {[60, 80, 100].map((v) => (
          <line
            key={v}
            x1={padX}
            y1={toY(v)}
            x2={width - padX}
            y2={toY(v)}
            stroke="#EFECE5"
            strokeDasharray="3 3"
          />
        ))}

        {/* Overall polyline */}
        <polyline
          fill="none"
          stroke="#0E3A2F"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={overallPts.map((p) => `${p.x},${p.y}`).join(" ")}
        />

        {/* Confidence polyline */}
        <polyline
          fill="none"
          stroke="#C28229"
          strokeWidth="2"
          strokeDasharray="4 3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={confPts.map((p) => `${p.x},${p.y}`).join(" ")}
        />

        {overallPts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#0E3A2F" />
            <text
              x={p.x}
              y={p.y + 15}
              textAnchor="middle"
              className="fill-[#0E3A2F] text-[10px] font-bold"
            >
              {p.val}
            </text>
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-[#7B8882] text-[10px]"
            >
              第{p.round}轮
            </text>
          </g>
        ))}

        {confPts.map((p, i) => (
          <g key={`c-${i}`}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#C28229" />
            <text
              x={p.x}
              y={p.y - 8}
              textAnchor="middle"
              className="fill-[#C28229] text-[10px] font-bold"
            >
              {p.val}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Step5ReviewReport({
  resume,
  companyProfile,
  trackId,
  round,
  persona,
  messages,
  reviews,
  preMoodRating,
  postMoodRating,
  aiConfig,
  onSaveReview,
  onNextStep,
}: Step5ReviewReportProps) {
  const [loading, setLoading] = useState(false);
  const [openQaIdx, setOpenQaIdx] = useState<number | null>(0);
  const [copiedNote, setCopiedNote] = useState(false);

  const currentReview =
    reviews.find((r) => r.round === round) || reviews[reviews.length - 1] || null;

  const generateReport = async () => {
    setLoading(true);
    try {
      const res = await aiGenerateReview({
        resume,
        trackId,
        round,
        persona,
        messages,
        companyProfile,
        aiConfig,
      });
      soundEngine.playAdoptSuccess();
      onSaveReview({
        ...res.data,
        preMoodRating,
        postMoodRating,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const hasThisRound = reviews.some((r) => r.round === round);
    if (!hasThisRound) {
      void generateReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  if (loading || !currentReview) {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl border border-[#E6E3DC] bg-white p-14 text-center animate-fade-up">
        <Loader2 className="h-7 w-7 animate-spin text-[#0E3A2F] mx-auto mb-3" />
        <h3 className="text-base font-bold text-[#1B2420]">
          正在为你生成第 {round} 轮温暖复盘报告…
        </h3>
        <p className="text-xs text-[#6B7973] mt-1.5">
          我们正在提炼你在刚才对话中的闪光点、五维能力画像与可照抄的高分参考句式。
        </p>
      </div>
    );
  }

  const buildMarkdownReport = (): string => {
    const lines: string[] = [
      `# 面途 OfferLoop · 第 ${currentReview.round} 轮面试复盘笔记`,
      "",
      `- **候选人**：${resume.name}（${resume.school} · ${resume.major}）`,
      `- **目标岗位**：${resume.targetRole}${companyProfile ? ` @ ${companyProfile.name}` : ""}`,
      `- **综合胜任力**：${currentReview.overallScore} / 100`,
      `- **信心指数**：${currentReview.confidenceScore} / 100`,
    ];
    const pre = currentReview.preMoodRating ?? preMoodRating;
    const post = currentReview.postMoodRating ?? postMoodRating;
    if (pre || post) {
      lines.push(`- **主观底气变化**：练前 ${pre ?? "-"}★ → 练后 ${post ?? "-"}★`);
    }
    if (companyProfile && currentReview.companyFitScore !== undefined) {
      lines.push(`- **${companyProfile.name} 契合度**：${currentReview.companyFitScore} / 100`);
    }
    lines.push(
      "",
      `## 正向总评`,
      `> ${currentReview.encouragementTitle}`,
      "",
      currentReview.encouragementBody,
      "",
      `## 五维能力画像`,
      ...currentReview.dimensions.map((d) => `- ${d.label}：**${d.score}**`),
      "",
      `## 本轮闪光点`,
      ...currentReview.strengths.map((s) => `- ✨ ${s}`),
      "",
      `## 下轮重点提升`,
      ...currentReview.growthAreas.map((g) => `- 🌱 ${g}`),
      "",
      `## 逐题问答复盘与高分参考`,
      ...currentReview.qaReviews.flatMap((qa, idx) => [
        `### Q${idx + 1}. ${qa.question}`,
        `- **我的回答**：${qa.userAnswer}`,
        `- **亮点肯定**：${qa.highlight}`,
        `- **优化建议**：${qa.suggestion}`,
        `- **高分参考表达**：${qa.sampleAnswer}`,
        "",
      ])
    );
    return lines.join("\n");
  };

  const handleCopyMarkdown = async () => {
    soundEngine.playAdoptSuccess();
    const md = buildMarkdownReport();
    try {
      await navigator.clipboard.writeText(md);
      setCopiedNote(true);
      setTimeout(() => setCopiedNote(false), 2200);
    } catch {
      // Fallback download if clipboard blocked
      handleDownloadMarkdown();
    }
  };

  const handleDownloadMarkdown = () => {
    soundEngine.playAdoptSuccess();
    const md = buildMarkdownReport();
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `面途复盘笔记-${resume.name || "候选人"}-第${currentReview.round}轮.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const displayPreMood = currentReview.preMoodRating ?? preMoodRating;
  const displayPostMood = currentReview.postMoodRating ?? postMoodRating;

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-up">
      {/* Hamburger Positive Encouragement Hero */}
      <section className="rounded-3xl bg-[#0E3A2F] text-white p-6 sm:p-7 shadow-[0_16px_40px_-18px_rgba(14,58,47,0.45)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#DDF0E7]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>第 5 步 · 面试正向复盘（第 {currentReview.round} 轮）</span>
            </div>
            {(displayPreMood || displayPostMood) && (
              <div className="inline-flex items-center gap-1 rounded-full bg-[#FDF6EA]/15 border border-[#F2DFBE]/30 px-3 py-1 text-[11px] font-semibold text-[#FDE68A]">
                <Star className="h-3 w-3 fill-[#FDE68A]" />
                <span>
                  主观底气：练前 {displayPreMood ?? "-"}★ → 练后{" "}
                  {displayPostMood ?? "-"}★
                </span>
              </div>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold leading-snug">
            {currentReview.encouragementTitle}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#CDE4D9] leading-relaxed">
            {currentReview.encouragementBody}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center min-w-[104px]">
            <div className="text-[11px] text-[#CDE4D9]">综合胜任力</div>
            <div className="text-3xl font-bold mt-0.5">
              {currentReview.overallScore}
            </div>
          </div>
          <div className="rounded-2xl bg-[#FDF6EA]/15 border border-[#F2DFBE]/30 px-4 py-3 text-center min-w-[104px]">
            <div className="text-[11px] text-[#FDE68A] inline-flex items-center gap-1">
              <Award className="h-3 w-3" />
              信心指数
            </div>
            <div className="text-3xl font-bold text-[#FDE68A] mt-0.5">
              {currentReview.confidenceScore}
            </div>
          </div>
        </div>
      </section>

      {/* Radar + Strengths / Growth + Growth Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-[#E6E3DC] bg-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-[#1B2420]">五维能力雷达</h3>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                void generateReport();
              }}
              className="inline-flex items-center gap-1 text-[11px] text-[#6B7973] hover:text-[#0E3A2F] cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>重新复盘</span>
            </button>
          </div>
          <RadarChart dimensions={currentReview.dimensions} />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="rounded-2xl border border-[#D4E2DC] bg-[#F5FAF7] p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-[#0E3A2F] inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                本轮最值得肯定的闪光点
              </h3>
              <ul className="space-y-2">
                {currentReview.strengths.map((s, i) => (
                  <li
                    key={i}
                    className="text-xs leading-relaxed text-[#2D4037] flex items-start gap-2"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0E3A2F] shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Growth Areas */}
            <div className="rounded-2xl border border-[#F2DFBE] bg-[#FDF6EA]/80 p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-[#9B6318] inline-flex items-center gap-1.5">
                <Sprout className="h-4 w-4 text-[#C28229]" />
                下一次立刻能见效的成长点
              </h3>
              <ul className="space-y-2">
                {currentReview.growthAreas.map((g, i) => (
                  <li
                    key={i}
                    className="text-xs leading-relaxed text-[#6E4713] flex items-start gap-2"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C28229] shrink-0" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <GrowthCurveCard reviews={reviews} />
        </div>
      </div>

      {/* Company Fit & Culture Insight Card */}
      {companyProfile && currentReview.companyFitNote && (
        <section className="rounded-2xl border border-[#C6DDD4] bg-[#F5FAF7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A2F]">
              <Building2 className="h-4 w-4" />
              <span>「{companyProfile.name}」企业了解度与文化契合点评</span>
            </div>
            <p className="text-xs leading-relaxed text-[#2D4037]">
              {currentReview.companyFitNote}
            </p>
          </div>
          {currentReview.companyFitScore !== undefined && (
            <div className="shrink-0 rounded-2xl border border-[#C6DDD4] bg-white px-4 py-2.5 text-center min-w-[96px]">
              <div className="text-[10px] text-[#6B7973]">企业契合度</div>
              <div className="text-2xl font-bold text-[#0E3A2F]">
                {currentReview.companyFitScore}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Per-Question Detailed Review */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#1B2420]">
            逐题问答复盘与高分参考句式
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E0] bg-[#FAF9F6] px-3 py-1.5 text-[11px] font-semibold text-[#0E3A2F] hover:bg-[#EAF2EE] transition-colors cursor-pointer"
            >
              {copiedNote ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>已复制笔记</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>复制 Markdown 笔记</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1 rounded-xl bg-[#EAF2EE] px-3 py-1.5 text-[11px] font-semibold text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出 .md 备考笔记</span>
            </button>
          </div>
        </div>
        <div className="space-y-3">
          {currentReview.qaReviews.map((qa, idx) => {
            const isOpen = openQaIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#EAE7E0] bg-[#FAF9F6] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setOpenQaIdx(isOpen ? null : idx);
                  }}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <span className="text-[11px] font-bold text-[#0E3A2F] mr-2">
                      Q{idx + 1}
                    </span>
                    <span className="text-xs sm:text-[13px] font-semibold text-[#1B2420]">
                      {qa.question}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#7B8882]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#7B8882]" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-[#EAE7E0] bg-white p-4 space-y-3 text-xs animate-fade-up">
                    <div className="rounded-xl bg-[#F8F7F4] p-3 text-[#4C5C55]">
                      <strong className="text-[#1B2420]">你的回答：</strong>
                      {qa.userAnswer}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#F2F7F4] border border-[#DCE7E2] p-3 text-[#204237]">
                        <strong>✨ 亮点肯定：</strong>
                        {qa.highlight}
                      </div>
                      <div className="rounded-xl bg-[#FDF6EA] border border-[#F2DFBE] p-3 text-[#7B4F14]">
                        <strong>🌱 温和优化建议：</strong>
                        {qa.suggestion}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#BBD4C9] bg-[#F7FBF9] p-3 text-[#14332A] leading-relaxed">
                      <strong className="text-[#0E3A2F]">
                        📝 贴合你经历的高分参考表达：
                      </strong>
                      {qa.sampleAnswer}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Next Step CTA */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={() => {
            soundEngine.playStepChange();
            onNextStep();
          }}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#0E3A2F] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#165142] transition-all cursor-pointer"
        >
          <span>把复盘亮点写回简历，进入「6. 回写简历」</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
