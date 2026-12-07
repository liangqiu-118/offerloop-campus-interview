"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Send,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  LifeBuoy,
  Sparkles,
  ArrowRight,
  Loader2,
  Wind,
  RotateCcw,
  UserCheck,
  Shield,
  HeartHandshake,
  Wand2,
  Play,
  Square,
  AudioLines,
  Building2,
  ChevronDown,
  ChevronUp,
  Star,
  Clock,
} from "lucide-react";
import {
  AiConfig,
  CompanyProfile,
  InterviewMessage,
  InterviewerPersona,
  PrepQuestion,
  ResumeData,
  TrackId,
} from "@/types/offerloop";
import { aiInterviewTurn } from "@/lib/ai-client";
import { soundEngine } from "@/lib/sound";
import { voicePlayer } from "@/lib/voice-player";
import { VOICE_PROFILES } from "@/lib/voice-config";

interface Step4MockInterviewProps {
  resume: ResumeData;
  jdText: string;
  companyProfile: CompanyProfile | null;
  trackId: TrackId;
  round: number;
  persona: InterviewerPersona;
  prepQuestions: PrepQuestion[];
  messages: InterviewMessage[];
  finished: boolean;
  preMoodRating?: number;
  postMoodRating?: number;
  aiConfig: AiConfig;
  onChangePersona: (p: InterviewerPersona) => void;
  onSetMessages: (msgs: InterviewMessage[], finished: boolean) => void;
  onSetPreMood: (rating: number) => void;
  onSetPostMood: (rating: number) => void;
  onResetInterview: () => void;
  onNextStep: () => void;
}

const PERSONA_CARDS: {
  id: InterviewerPersona;
  name: string;
  badge: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "gentle",
    name: "温和引导型面试官",
    badge: "新手首推",
    desc: "语气温和鼓励，顺藤摸瓜启发你讲出亮点，帮你稳稳建立第一份面试自信。",
    icon: HeartHandshake,
  },
  {
    id: "strict",
    name: "严厉深挖型业务官",
    badge: "进阶抗压",
    desc: "紧盯简历量化细节与真实落地过程追问，提前脱敏真实大厂业务面压力。",
    icon: Shield,
  },
  {
    id: "hr",
    name: "亲和 HR 综合官",
    badge: "终面演练",
    desc: "聚焦求职动机、团队协作与成长潜力，打磨自然真诚的沟通状态。",
    icon: UserCheck,
  },
];

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function Step4MockInterview({
  resume,
  jdText,
  companyProfile,
  trackId,
  round,
  persona,
  prepQuestions,
  messages,
  finished,
  preMoodRating,
  postMoodRating,
  aiConfig,
  onChangePersona,
  onSetMessages,
  onSetPreMood,
  onSetPostMood,
  onResetInterview,
  onNextStep,
}: Step4MockInterviewProps) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [voiceState, setVoiceState] = useState<"idle" | "loading" | "speaking">("idle");
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [previewingPersona, setPreviewingPersona] = useState<InterviewerPersona | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [showCompanyCheatSheet, setShowCompanyCheatSheet] = useState(false);

  // Calming breathing overlay synced with gentle voice guide
  const [useBreathWarmup, setUseBreathWarmup] = useState(true);
  const [breathingSeconds, setBreathingSeconds] = useState<number | null>(null);
  const [breathAudioDone, setBreathAudioDone] = useState<boolean>(true);

  // Confidence lifeline state
  const [lifelineHint, setLifelineHint] = useState<string | null>(null);
  const [lifelineLoading, setLifelineLoading] = useState(false);
  const [usedLifelineThisTurn, setUsedLifelineThisTurn] = useState(false);

  // Optional local-only webcam mirror
  const [camEnabled, setCamEnabled] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const candidateTurnCount = messages.filter((m) => m.role === "candidate").length;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  // Cleanup camera, voice playback and speech recognition on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      voicePlayer.stop();
      recognitionRef.current?.stop();
    };
  }, []);

  const speakInterviewerMessage = (msgId: string, text: string, force = false) => {
    if (!ttsEnabled && !force) return;
    setVoiceNotice(null);
    setPlayingMsgId(msgId);
    void voicePlayer.playSpeech(
      persona,
      text,
      {
        onLoading: () => setVoiceState("loading"),
        onStart: () => setVoiceState("speaking"),
        onEnd: () => {
          setVoiceState("idle");
          setPlayingMsgId((cur) => (cur === msgId ? null : cur));
        },
        onError: (reason) => {
          setVoiceState("idle");
          setPlayingMsgId((cur) => (cur === msgId ? null : cur));
          setVoiceNotice(reason);
        },
      },
      aiConfig
    );
  };

  const handleChangeSpeechRate = (rate: number) => {
    soundEngine.playClick();
    setSpeechRate(rate);
    voicePlayer.setPlaybackRate(rate);
  };

  const handleToggleMessageAudio = (msg: InterviewMessage) => {
    if (playingMsgId === msg.id && voiceState !== "idle") {
      voicePlayer.stop();
      setVoiceState("idle");
      setPlayingMsgId(null);
      return;
    }
    speakInterviewerMessage(msg.id, msg.content, true);
  };

  const handlePreviewVoice = (
    e: React.MouseEvent,
    targetPersona: InterviewerPersona
  ) => {
    e.stopPropagation();
    if (previewingPersona === targetPersona) {
      voicePlayer.stop();
      setPreviewingPersona(null);
      return;
    }
    setPreviewingPersona(targetPersona);
    void voicePlayer.playPersonaPreview(
      targetPersona,
      {
        onEnd: () => setPreviewingPersona((cur) => (cur === targetPersona ? null : cur)),
        onError: () => setPreviewingPersona((cur) => (cur === targetPersona ? null : cur)),
      },
      aiConfig
    );
  };

  const startInterviewSession = async () => {
    voicePlayer.stop();
    setPreviewingPersona(null);
    setSending(true);
    try {
      const res = await aiInterviewTurn({
        resume,
        jdText,
        trackId,
        round,
        persona,
        prepQuestions,
        messages: [],
        companyProfile,
        aiConfig,
      });
      const firstMsg: InterviewMessage = {
        id: `msg-${Date.now()}`,
        role: "interviewer",
        content: res.data.reply,
        timestamp: new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        questionIndex: 1,
      };
      onSetMessages([firstMsg], false);
      speakInterviewerMessage(firstMsg.id, firstMsg.content);
    } finally {
      setSending(false);
    }
  };

  // Countdown for the calming breathing card (never cuts off the guiding voice mid-sentence)
  useEffect(() => {
    if (breathingSeconds === null) return;
    if (breathingSeconds <= 0) {
      if (breathAudioDone) {
        setBreathingSeconds(null);
        void startInterviewSession();
      }
      return;
    }
    const timer = setTimeout(() => {
      setBreathingSeconds((s) => (s !== null ? s - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breathingSeconds, breathAudioDone]);

  const handleBeginClick = () => {
    voicePlayer.stop();
    setPreviewingPersona(null);
    if (useBreathWarmup) {
      soundEngine.playBreathCue();
      setBreathingSeconds(6);
      if (ttsEnabled) {
        setBreathAudioDone(false);
        void voicePlayer.playBreathGuide({
          onEnd: () => setBreathAudioDone(true),
          onError: () => setBreathAudioDone(true),
        });
      } else {
        setBreathAudioDone(true);
      }
    } else {
      soundEngine.playStepChange();
      void startInterviewSession();
    }
  };

  const handleSendAnswer = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending || finished) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    voicePlayer.stop();
    setVoiceState("idle");
    setPlayingMsgId(null);

    soundEngine.playClick();
    const userMsg: InterviewMessage = {
      id: `msg-u-${Date.now()}`,
      role: "candidate",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      usedLifeline: usedLifelineThisTurn,
    };

    const nextMessages = [...messages, userMsg];
    onSetMessages(nextMessages, false);
    setInput("");
    setLifelineHint(null);
    setUsedLifelineThisTurn(false);
    setSending(true);

    try {
      const res = await aiInterviewTurn({
        resume,
        jdText,
        trackId,
        round,
        persona,
        prepQuestions,
        messages: nextMessages,
        companyProfile,
        aiConfig,
      });

      const botMsg: InterviewMessage = {
        id: `msg-a-${Date.now()}`,
        role: "interviewer",
        content: res.data.reply,
        timestamp: new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        questionIndex: nextMessages.filter((m) => m.role === "candidate").length + 1,
      };

      const finalMsgs = [...nextMessages, botMsg];
      onSetMessages(finalMsgs, res.data.isComplete);
      if (res.data.isComplete) {
        soundEngine.playAdoptSuccess();
      }
      speakInterviewerMessage(botMsg.id, botMsg.content);
    } finally {
      setSending(false);
    }
  };

  const handleRequestLifeline = async () => {
    soundEngine.playClick();
    setLifelineLoading(true);
    setUsedLifelineThisTurn(true);
    try {
      const res = await aiInterviewTurn({
        resume,
        jdText,
        trackId,
        round,
        persona,
        prepQuestions,
        messages,
        requestLifeline: true,
        companyProfile,
        aiConfig,
      });
      setLifelineHint(
        res.data.lifelineHint ||
          "先深呼吸，用「先给结论 → 举简历里一个具体小案例 → 说明收获」三句话自然回应即可。"
      );
    } finally {
      setLifelineLoading(false);
    }
  };

  const handleToggleVoice = () => {
    if (typeof window === "undefined") return;
    if (isListening) {
      soundEngine.playMicToggle(false);
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    // Stop interviewer voice before opening mic
    voicePlayer.stop();
    setVoiceState("idle");
    setPlayingMsgId(null);

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice("当前浏览器暂不支持原生语音识别（推荐使用 Chrome / Edge），你可以直接打字作答。");
      return;
    }

    try {
      setVoiceNotice(null);
      const rec = new SpeechRec();
      rec.lang = "zh-CN";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let spoken = "";
        for (let i = 0; i < event.results.length; i++) {
          spoken += event.results[i][0].transcript;
        }
        if (spoken.trim()) {
          setInput((prev) => (prev ? `${prev} ${spoken.trim()}` : spoken.trim()));
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceNotice("未检测到麦克风权限或环境较安静，可随时切换文字输入。");
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      soundEngine.playMicToggle(true);
      setIsListening(true);
    } catch {
      setVoiceNotice("麦克风启动失败，请检查权限或直接使用文字输入。");
    }
  };

  const handleToggleCamera = async () => {
    soundEngine.playClick();
    setCamError(null);
    if (camEnabled) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCamEnabled(false);
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCamError("当前环境不支持摄像头调用，不影响语音与文字面试体验。");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setCamEnabled(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCamError("未授予摄像头权限或设备无摄像头，你仍可流畅进行语音/文字模拟。");
    }
  };

  const handleDemoQuickFill = () => {
    soundEngine.playClick();
    const exp0 = resume.experiences[0];
    const companyMention = companyProfile
      ? `我也提前体验并研究了贵司「${companyProfile.name}」的${companyProfile.flagshipProducts[0] || "核心业务"}，非常认同团队“${companyProfile.cultureKeywords[0] || "务实自驱"}”的氛围。`
      : "";
    const samples = [
      `面试官您好，我是${resume.school}${resume.major}的${resume.name}。大学期间我围绕「${resume.targetRole}」积累了完整的校园实践，最核心的是「${exp0?.title || "校园项目"}」，我在其中担任${exp0?.role || "核心成员"}，推动核心模块从 0 到 1 落地并带来明显效率提升。${companyMention}`,
      `在「${exp0?.title || "这个项目"}」里，最开始确实遇到了体验不够顺畅的痛点。我先梳理了关键瓶颈，然后和队友对齐方案、拆分里程碑逐个落地，同时做了前后效果对比验证，最终让整体完成效率提升了约 35% 以上，团队协作也非常顺利。`,
      companyProfile
        ? `我平时用过咱们${companyProfile.name}的${companyProfile.flagshipProducts[0] || "核心产品"}，整体体验非常流畅，但在面向大学生高频刚需场景上，我觉得可以再做一点轻量化引导和闭环沉淀。如果结合贵司“${companyProfile.cultureKeywords.slice(0, 2).join("、")}”的理念，我会先通过小范围 A/B 验证再逐步推广。`
        : `定位问题时我比较习惯先用工具或真实用户反馈找根因，而不是凭感觉改。比如当时我先收集了具体表现和数据，再针对性优化核心环节，并把踩坑记录沉淀成文档，方便后续迭代复用。`,
      `如果第一周入职${companyProfile ? companyProfile.name : "团队"}实习，我会先用前两天通读核心文档和业务流程，摸清团队规范；第三天起先认领一个小而清晰的任务跑通闭环并主动找导师复盘，确保既不拖慢节奏又能快速产出价值。`,
    ];
    setInput(samples[Math.min(candidateTurnCount, samples.length - 1)]);
  };

  // Pre-interview Calming Breathing Overlay
  if (breathingSeconds !== null) {
    return (
      <div className="max-w-xl mx-auto my-8 rounded-3xl border border-[#D4E2DC] bg-white p-10 text-center shadow-lg animate-fade-up">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] px-3 py-1 text-xs font-semibold text-[#0E3A2F] mb-6">
          <Wind className="h-3.5 w-3.5" />
          <span>考前 5 秒深呼吸定心 · 温柔人声陪伴</span>
        </div>

        <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#EAF2EE] animate-breathe" />
          <div className="absolute inset-5 rounded-full bg-[#D0E4DA] animate-breathe" />
          <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[#0E3A2F] text-white shadow-md">
            <span className="text-3xl font-bold">
              {breathingSeconds > 0 ? breathingSeconds : "✓"}
            </span>
            <span className="text-[11px] text-[#CDE4D9]">
              {breathingSeconds >= 4
                ? "慢慢吸气"
                : breathingSeconds > 0
                  ? "缓缓呼气"
                  : "马上开始"}
            </span>
          </div>
        </div>

        <h3 className="mt-7 text-lg font-bold text-[#1B2420]">
          放轻松，这只是一次零风险的安全彩排
        </h3>
        <p className="mt-2 text-xs text-[#596861] leading-relaxed">
          答卡壳了随时可以点左侧「答题思路急救卡」。面试官是来发现你潜力的，不是来挑错的。
        </p>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            voicePlayer.stop();
            setBreathingSeconds(null);
            void startInterviewSession();
          }}
          className="mt-6 rounded-xl border border-[#DCE5E0] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#515F59] hover:bg-[#EAF2EE] hover:text-[#0E3A2F] cursor-pointer"
        >
          我准备好了，直接进入面试 →
        </button>
      </div>
    );
  }

  // Lobby screen before interview begins
  if (messages.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
        <div className="rounded-3xl border border-[#D4E2DC] bg-[#F2F7F4] p-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#D4E2DC] px-3 py-1 text-xs font-semibold text-[#0E3A2F] mb-3">
            <AudioLines className="h-3.5 w-3.5" />
            第 4 步 · 沉浸式模拟面试间（{companyProfile ? `🏢 ${companyProfile.name}专场 · ` : ""}真人级神经声线 · 第 {round} 轮）
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#16211D]">
            {companyProfile
              ? `即将进入「${companyProfile.name}」专属模拟面试`
              : "挑一位你想练习的面试官，可先点击试听声线"}
          </h2>
          <p className="text-xs sm:text-sm text-[#596861] mt-2 max-w-2xl mx-auto">
            {companyProfile
              ? `面试官已加载「${companyProfile.name}」的业务、主力产品（${companyProfile.flagshipProducts.slice(0, 2).join(" / ")}）与企业文化情报，将结合真实场景对你进行语音发问！`
              : "三位面试官分别配备专属神经网络自然人声（预生成离线包 + 实时合成双保险），告别机械音，给你真正放松、有温度的彩排体验。"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PERSONA_CARDS.map((card) => {
            const Icon = card.icon;
            const active = persona === card.id;
            const voiceMeta = VOICE_PROFILES[card.id];
            const isPreviewing = previewingPersona === card.id;

            return (
              <div
                key={card.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  soundEngine.playClick();
                  onChangePersona(card.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    soundEngine.playClick();
                    onChangePersona(card.id);
                  }
                }}
                className={`rounded-2xl border p-5 text-left transition-all cursor-pointer flex flex-col justify-between ${
                  active
                    ? "border-[#0E3A2F] bg-[#0E3A2F] text-white shadow-lg scale-[1.01]"
                    : "border-[#E6E3DC] bg-white text-[#1B2420] hover:border-[#0E3A2F]/40 hover:bg-[#F5F9F7]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        active
                          ? "bg-white/15 text-[#DDF0E7]"
                          : "bg-[#EAF2EE] text-[#0E3A2F]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? "bg-white/15 text-[#E8F5EE]"
                          : companyProfile?.recommendedPersona === card.id
                            ? "bg-[#FDF6EA] border border-[#F2DFBE] text-[#9B6318]"
                            : "bg-[#F4F2EC] text-[#66746E]"
                      }`}
                    >
                      {companyProfile?.recommendedPersona === card.id
                        ? `✨ 契合 ${companyProfile.name}`
                        : card.badge}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-bold">{card.name}</h3>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed ${
                      active ? "text-[#D4E6DE]" : "text-[#6B7973]"
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>

                {/* Voice badge + Listen preview button */}
                <div
                  className={`mt-4 pt-3 border-t flex items-center justify-between gap-2 ${
                    active ? "border-white/15" : "border-[#EFECE5]"
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium truncate ${
                      active ? "text-[#CDE4D9]" : "text-[#596861]"
                    }`}
                  >
                    {voiceMeta.displayName}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handlePreviewVoice(e, card.id)}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? isPreviewing
                          ? "bg-[#FDE68A] text-[#0E3A2F]"
                          : "bg-white/15 text-white hover:bg-white/25"
                        : isPreviewing
                          ? "bg-[#0E3A2F] text-white"
                          : "bg-[#EAF2EE] text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white"
                    }`}
                  >
                    {isPreviewing ? (
                      <>
                        <Square className="h-2.5 w-2.5 fill-current" />
                        <span>停止试听</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-2.5 w-2.5 fill-current" />
                        <span>试听声线</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#E6E3DC] bg-white p-5 space-y-4">
          {/* Pre-interview Subjective Confidence Check-in */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#EFECE5]">
            <div>
              <div className="text-xs font-bold text-[#1B2420]">
                开练前轻打卡：此刻你的面试底气感有几颗星？
              </div>
              <p className="text-[11px] text-[#7B8882] mt-0.5">
                如实点一颗星，等会儿面完对比看看自己心态放松了多少
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (preMoodRating || 0) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSetPreMood(star);
                    }}
                    className={`rounded-lg p-1.5 transition-all cursor-pointer ${
                      active
                        ? "bg-[#FDF6EA] text-[#C28229] scale-105"
                        : "bg-[#F5F4F0] text-[#B8C0BC] hover:text-[#C28229]"
                    }`}
                    title={`${star} 颗星`}
                  >
                    <Star
                      className={`h-4 w-4 ${active ? "fill-[#C28229]" : ""}`}
                    />
                  </button>
                );
              })}
              <span className="ml-1.5 text-[11px] font-medium text-[#596861] min-w-[64px]">
                {preMoodRating
                  ? ["有点慌", "略紧张", "比较平稳", "挺有底气", "非常从容"][
                      preMoodRating - 1
                    ]
                  : "可选打卡"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#4C5C55]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useBreathWarmup}
                  onChange={(e) => setUseBreathWarmup(e.target.checked)}
                  className="accent-[#0E3A2F] h-4 w-4 rounded"
                />
                <span>开场前 5 秒深呼吸定心（含轻柔语音引导）</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ttsEnabled}
                  onChange={(e) => setTtsEnabled(e.target.checked)}
                  className="accent-[#0E3A2F] h-4 w-4 rounded"
                />
                <span>开启面试官真人级神经语音播报</span>
              </label>
            </div>

            <button
              type="button"
              disabled={sending}
              onClick={handleBeginClick}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0E3A2F] px-7 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#165142] disabled:opacity-50 transition-all cursor-pointer"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>开始第 {round} 轮模拟面试</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentPersonaObj =
    PERSONA_CARDS.find((p) => p.id === persona) || PERSONA_CARDS[0];
  const currentVoiceMeta = VOICE_PROFILES[persona];

  // Active Mock Interview Room
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-up">
      {/* Left Studio Controls */}
      <aside className="lg:col-span-4 space-y-4">
        {/* Interviewer Card */}
        <div className="rounded-2xl border border-[#D4E2DC] bg-[#0E3A2F] text-white p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-[#DDF0E7]">
              第 {round} 轮 · 进度 {Math.min(candidateTurnCount, 4)}/4 问
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTtsEnabled((v) => {
                  if (v) {
                    voicePlayer.stop();
                    setVoiceState("idle");
                    setPlayingMsgId(null);
                  }
                  return !v;
                });
              }}
              className="rounded-full bg-white/10 p-1.5 text-[#DDF0E7] hover:bg-white/20 cursor-pointer"
              title={ttsEnabled ? "关闭面试官自动播报" : "开启面试官自动播报"}
            >
              {ttsEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <currentPersonaObj.icon className="h-6 w-6 text-[#DDF0E7]" />
              {voiceState === "speaking" && (
                <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#6EE7B7] animate-ping" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold">
                {companyProfile ? `${companyProfile.name} · ` : ""}
                {currentPersonaObj.name}
              </h3>
              <p className="text-[11px] text-[#C6DDD4] mt-0.5 flex items-center gap-1.5">
                {sending ? (
                  "正在认真倾听并思考追问…"
                ) : voiceState === "loading" ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>正在合成自然人声…</span>
                  </>
                ) : voiceState === "speaking" ? (
                  <>
                    <AudioLines className="h-3 w-3 text-[#6EE7B7] animate-pulse" />
                    <span>{currentVoiceMeta.displayName} 播报中</span>
                  </>
                ) : (
                  `${currentVoiceMeta.displayName} · 随时倾听`
                )}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/15 space-y-2.5">
            {/* Voice playback speed control */}
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#C6DDD4]">面试官语速</span>
              <div className="flex items-center gap-1 rounded-full bg-white/10 p-0.5">
                {(
                  [
                    [0.9, "0.9x 放慢"],
                    [1.0, "1.0x 自然"],
                    [1.1, "1.1x 干练"],
                  ] as const
                ).map(([rate, label]) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => handleChangeSpeechRate(rate)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                      speechRate === rate
                        ? "bg-white text-[#0E3A2F]"
                        : "text-[#D4E6DE] hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  voicePlayer.stop();
                  setVoiceState("idle");
                  setPlayingMsgId(null);
                  onResetInterview();
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[#C6DDD4] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>重选面试官</span>
              </button>

              {candidateTurnCount >= 1 && !finished && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStepChange();
                    voicePlayer.stop();
                    onNextStep();
                  }}
                  className="text-[11px] font-semibold text-[#FDE68A] hover:underline cursor-pointer"
                >
                  提前结束并去复盘 →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Company Cheat-sheet (Anti-blanking Reference Card) */}
        {companyProfile && (
          <div className="rounded-2xl border border-[#C6DDD4] bg-[#F5FAF7] p-4 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowCompanyCheatSheet((v) => !v);
              }}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A2F]">
                <Building2 className="h-4 w-4" />
                {companyProfile.name} · 速查小抄（防忘词）
              </span>
              {showCompanyCheatSheet ? (
                <ChevronUp className="h-4 w-4 text-[#596861]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#596861]" />
              )}
            </button>

            {showCompanyCheatSheet ? (
              <div className="space-y-2 text-[11px] text-[#35433D] pt-1 border-t border-[#DCE7E2] animate-fade-up">
                <p className="leading-relaxed">
                  <strong className="text-[#0E3A2F]">核心业务：</strong>
                  {companyProfile.coreBusiness}
                </p>
                <div className="flex flex-wrap gap-1">
                  {companyProfile.flagshipProducts.map((p, i) => (
                    <span
                      key={i}
                      className="rounded bg-white border border-[#D4E2DC] px-1.5 py-0.5 text-[10px] font-medium text-[#1B2420]"
                    >
                      {p}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1">
                  {companyProfile.cultureKeywords.map((k, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-[#FDF6EA] border border-[#F2DFBE] px-2 py-0.5 text-[10px] font-medium text-[#875615]"
                    >
                      #{k}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-[#596861]">
                点开随时瞄一眼「{companyProfile.name}」主力产品与文化关键词，回答更从容。
              </p>
            )}
          </div>
        )}

        {/* Confidence Lifeline Card */}
        <div className="rounded-2xl border border-[#F2DFBE] bg-[#FDF6EA] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9B6318]">
              <LifeBuoy className="h-4 w-4 text-[#C28229]" />
              答题思路急救卡
            </span>
            <button
              type="button"
              disabled={lifelineLoading || finished}
              onClick={handleRequestLifeline}
              className="rounded-lg bg-white border border-[#ECD3A6] px-2.5 py-1 text-[11px] font-semibold text-[#9B6318] hover:bg-[#C28229] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              {lifelineLoading ? "生成提示中…" : "有点卡壳，给我思路"}
            </button>
          </div>

          {lifelineHint ? (
            <div className="rounded-xl bg-white/90 border border-[#F2DFBE] p-3 text-xs leading-relaxed text-[#6E4713] whitespace-pre-line animate-fade-up">
              {lifelineHint}
            </div>
          ) : (
            <p className="text-[11px] text-[#875615] leading-relaxed">
              大脑突然空白很正常！点击上方按钮，立刻获取结合你本人简历的 3 步开口关键词，从容接上话。
            </p>
          )}
        </div>

        {/* Optional Local Webcam Mirror */}
        <div className="rounded-2xl border border-[#E6E3DC] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-[#1B2420]">
                本地镜头感练习（可选）
              </h4>
              <p className="text-[10px] text-[#7B8882]">
                仅在浏览器本地镜像，绝不上传视频
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleCamera}
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                camEnabled
                  ? "bg-[#EAF2EE] text-[#0E3A2F]"
                  : "border border-[#E2DFD7] bg-[#FAF9F6] text-[#515F59] hover:border-[#0E3A2F]"
              }`}
            >
              {camEnabled ? (
                <>
                  <VideoOff className="h-3.5 w-3.5" />
                  <span>关闭镜头</span>
                </>
              ) : (
                <>
                  <Video className="h-3.5 w-3.5" />
                  <span>开启自拍镜像</span>
                </>
              )}
            </button>
          </div>

          {camEnabled && (
            <div className="overflow-hidden rounded-xl border border-[#DCE5E0] bg-[#14201C] aspect-video relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover -scale-x-100"
              />
              <span className="absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white backdrop-blur-xs">
                本地镜像 · 试着微笑并直视镜头
              </span>
            </div>
          )}

          {camError && (
            <p className="text-[11px] text-[#9B6318]">{camError}</p>
          )}
        </div>
      </aside>

      {/* Right Main Chat Area */}
      <section className="lg:col-span-8 flex flex-col rounded-3xl border border-[#E6E3DC] bg-white shadow-xs overflow-hidden min-h-[540px] max-h-[680px]">
        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF9F6]/55">
          {messages.map((msg) => {
            const isBot = msg.role === "interviewer";
            const isThisPlaying = playingMsgId === msg.id && voiceState !== "idle";
            const isThisLoading = playingMsgId === msg.id && voiceState === "loading";

            return (
              <div
                key={msg.id}
                className={`flex ${isBot ? "justify-start" : "justify-end"} animate-fade-up`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                    isBot
                      ? "bg-white border border-[#E4E1D9] text-[#1B2420] rounded-tl-sm shadow-2xs"
                      : "bg-[#0E3A2F] text-white rounded-tr-sm shadow-xs"
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-3 text-[10px] mb-1.5 ${
                      isBot ? "text-[#7B8882]" : "text-[#B8D8CA]"
                    }`}
                  >
                    <span className="font-semibold">
                      {isBot
                        ? `${companyProfile ? `${companyProfile.name} · ` : ""}${currentPersonaObj.name}`
                        : `${resume.name}（你）`}
                    </span>

                    <div className="flex items-center gap-2">
                      {isBot && (
                        <button
                          type="button"
                          onClick={() => handleToggleMessageAudio(msg)}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                            isThisPlaying
                              ? "bg-[#0E3A2F] text-white"
                              : "bg-[#EAF2EE] text-[#0E3A2F] hover:bg-[#0E3A2F] hover:text-white"
                          }`}
                          title={isThisPlaying ? "停止播放" : "用真人声线重听这一句"}
                        >
                          {isThisLoading ? (
                            <>
                              <Loader2 className="h-2.5 w-2.5 animate-spin" />
                              <span>合成中</span>
                            </>
                          ) : isThisPlaying ? (
                            <>
                              <Square className="h-2.5 w-2.5 fill-current" />
                              <span>停止</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-2.5 w-2.5" />
                              <span>重听</span>
                            </>
                          )}
                        </button>
                      )}
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>
                  {msg.content}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-[#E4E1D9] bg-white px-4 py-3 text-xs text-[#6B7973] inline-flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0E3A2F]" />
                <span>面试官正在组织下一个问题…</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Bottom Input or Completion Bar */}
        <div className="border-t border-[#EAE7E0] bg-white p-4">
          {finished ? (
            <div className="space-y-3 rounded-2xl bg-[#F2F7F4] border border-[#D4E2DC] p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#0E3A2F]">
                    🎉 太棒了！你已顺利完成第 {round} 轮模拟面试
                  </div>
                  <p className="text-xs text-[#4C5C55] mt-0.5">
                    给现在的自己打个底气星级，再进入复盘页看看你的进步与亮点吧！
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStepChange();
                    voicePlayer.stop();
                    onNextStep();
                  }}
                  className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#0E3A2F] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#165142] cursor-pointer"
                >
                  <span>查看「5. 面试复盘」报告</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Post-interview Subjective Confidence Check-in */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#DCE7E2]">
                <span className="text-[11px] font-semibold text-[#1B2420]">
                  练完这一轮，现在底气感升到几颗星了？
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (postMoodRating || 0) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          soundEngine.playAdoptSuccess();
                          onSetPostMood(star);
                        }}
                        className={`rounded-lg p-1 transition-all cursor-pointer ${
                          active
                            ? "bg-white text-[#C28229] shadow-2xs scale-105"
                            : "bg-white/60 text-[#B8C0BC] hover:text-[#C28229]"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${active ? "fill-[#C28229]" : ""}`}
                        />
                      </button>
                    );
                  })}
                  {preMoodRating && postMoodRating && postMoodRating > preMoodRating && (
                    <span className="ml-1 rounded-full bg-[#FDF6EA] border border-[#F2DFBE] px-2 py-0.5 text-[10px] font-bold text-[#9B6318]">
                      底气 +{postMoodRating - preMoodRating}★
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {voiceNotice && (
                <div className="text-[11px] text-[#9B6318] bg-[#FDF6EA] rounded-lg px-3 py-1.5">
                  {voiceNotice}
                </div>
              )}

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                    isListening
                      ? "border-[#C28229] bg-[#FDF6EA] text-[#C28229] animate-pulse"
                      : "border-[#E2DFD7] bg-[#FAF9F6] text-[#0E3A2F] hover:bg-[#EAF2EE]"
                  }`}
                  title={isListening ? "点击停止语音输入" : "点击开麦语音作答"}
                >
                  {isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </button>

                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSendAnswer();
                    }
                  }}
                  placeholder={
                    isListening
                      ? "正在聆听你的语音，说完点击右侧发送即可…"
                      : "输入你的回答（或点击左侧麦克风语音作答），Enter 发送…"
                  }
                  className="flex-1 rounded-xl border border-[#E2DFD7] bg-[#FAF9F6] px-3.5 py-2 text-xs sm:text-[13px] text-[#1B2420] focus:border-[#0E3A2F] focus:bg-white focus:outline-none resize-none"
                />

                <button
                  type="button"
                  disabled={!input.trim() || sending}
                  onClick={() => void handleSendAnswer()}
                  className="flex h-10 items-center gap-1.5 rounded-xl bg-[#0E3A2F] px-4 text-xs font-semibold text-white hover:bg-[#165142] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">发送</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#7B8882]">
                <div className="flex flex-wrap items-center gap-2">
                  {input.trim().length > 0 ? (
                    (() => {
                      const len = input.trim().length;
                      const sec = Math.max(3, Math.round(len / 3.2));
                      const isGolden = len >= 48 && len <= 280;
                      return (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            isGolden
                              ? "bg-[#EAF2EE] text-[#0E3A2F]"
                              : "bg-[#FDF6EA] text-[#9B6318]"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          <span>
                            {len} 字 · 预计口述约 {sec} 秒
                            {isGolden
                              ? "（黄金回答节奏）"
                              : len < 48
                                ? "（可补一句具体动作或结果）"
                                : "（内容很扎实，可把结论放第一句）"}
                          </span>
                        </span>
                      );
                    })()
                  ) : (
                    <span>
                      {isListening
                        ? "🎙️ 语音识别已开启，直接自然口语表达即可"
                        : "支持打字或语音作答，不用追求完美，像聊天一样讲清楚就好"}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleDemoQuickFill}
                  className="inline-flex items-center gap-1 text-[#0E3A2F] font-medium hover:underline cursor-pointer"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>演示快捷填入参考作答</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
