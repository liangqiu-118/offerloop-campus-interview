import { NextRequest, NextResponse } from "next/server";
import {
  demoAnalyzeJd,
  demoGeneratePrepQuestions,
  demoGenerateReview,
  demoGenerateWriteBack,
  demoInterviewTurn,
  demoPolishBullet,
} from "@/data/presets";
import { demoAnalyzeCompany } from "@/data/company-profiles";
import {
  AiConfig,
  CompanyProfile,
  InterviewMessage,
  InterviewerPersona,
  PrepQuestion,
  ResumeData,
  TrackId,
} from "@/types/offerloop";

type AiAction =
  | "star_polish"
  | "parse_resume"
  | "analyze_company"
  | "jd_tailor"
  | "generate_prep"
  | "interview_reply"
  | "generate_review"
  | "generate_writeback";

interface AiRequestBody {
  action: AiAction;
  aiConfig?: AiConfig;
  trackId: TrackId;
  round?: number;
  resume?: ResumeData;
  rawResumeText?: string;
  bullet?: string;
  expTitle?: string;
  companyName?: string;
  companyRawText?: string;
  sourceFileName?: string;
  companyProfile?: CompanyProfile | null;
  jdText?: string;
  persona?: InterviewerPersona;
  prepQuestions?: PrepQuestion[];
  messages?: InterviewMessage[];
  requestLifeline?: boolean;
}

async function callRealLlm(
  aiConfig: AiConfig | undefined,
  systemPrompt: string,
  userPrompt: string,
  expectJson: boolean
): Promise<string | null> {
  const apiKey =
    (aiConfig?.mode === "custom" ? aiConfig.apiKey?.trim() : "") ||
    process.env.OPENAI_API_KEY ||
    process.env.DEEPSEEK_API_KEY ||
    "";

  if (!apiKey) return null;

  const baseUrl = (
    (aiConfig?.mode === "custom" && aiConfig.baseUrl?.trim()) ||
    process.env.OPENAI_BASE_URL ||
    "https://api.deepseek.com/v1"
  ).replace(/\/+$/, "");

  const model =
    (aiConfig?.mode === "custom" && aiConfig.model?.trim()) ||
    process.env.OPENAI_MODEL ||
    "deepseek-chat";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        ...(expectJson ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: controller.signal,
    });

    clearTimeout(timer);
    if (!res.ok) return null;

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const { action, aiConfig, trackId = "tech", round = 1 } = body;

    if (action === "parse_resume") {
      const rawText = (body.rawResumeText || "").trim();
      const baseResume = body.resume;

      const llmRaw = await callRealLlm(
        aiConfig,
        `你是专业简历结构化解析助手。将以下简历原文解析为严格 JSON，尽量保留原文中的真实经历和技能，缺失字段沿用默认值：
{
  "name": "姓名",
  "targetRole": "求职意向",
  "school": "学校",
  "major": "专业",
  "gradYear": "届别（如 2027 届）",
  "phone": "手机号",
  "email": "邮箱",
  "summary": "个人简介（1-2句）",
  "experiences": [
    { "id": "exp-p-1", "title": "项目或实践名称", "role": "角色", "period": "时间段", "bullets": ["要点1", "要点2"] }
  ],
  "skills": ["技能1", "技能2"]
}`,
        `简历原文：\n${rawText.slice(0, 6000)}`,
        true
      );

      const parsedLlm = safeParseJson<ResumeData>(llmRaw);
      if (parsedLlm?.name && Array.isArray(parsedLlm.experiences) && parsedLlm.experiences.length > 0) {
        return NextResponse.json({ source: "llm", data: parsedLlm });
      }

      // Smart rule-based structured extractor fallback for PDF/TXT resumes
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.replace(/^[•·\-–—\*\d\.\s]+/, "").trim())
        .filter((l) => l.length >= 2);

      const emailMatch = rawText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
      const phoneMatch = rawText.match(/1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}/);
      const schoolMatch = rawText.match(/[\u4e00-\u9fa5]{2,12}(?:大学|学院)/);
      const gradMatch = rawText.match(/202[4-9]\s*(?:届|年毕业)?/);
      const roleMatch = rawText.match(/(?:求职意向|应聘岗位|目标岗位)[：:\s]*([^\n，,。]{2,20})/);
      const majorMatch = rawText.match(/(?:专业)[：:\s]*([^\n，,。]{2,20})/);

      // Candidate name: first short Chinese line of 2-4 chars
      const nameLine = lines.find((l) => /^[\u4e00-\u9fa5]{2,4}$/.test(l));

      // Extract recognized tech/general skills
      const skillLexicon = [
        "React", "Vue", "TypeScript", "JavaScript", "Next.js", "Node.js", "Python",
        "Java", "C++", "SQL", "MySQL", "Git", "Figma", "Axure", "Photoshop",
        "Illustrator", "Excel", "SPSS", "XMind", "小红书", "抖音", "剪映",
        "Canva", "Prompt", "数据分析", "用户调研", "PRD", "交互原型", "商务外联",
      ];
      const detectedSkills = skillLexicon.filter((sk) =>
        rawText.toLowerCase().includes(sk.toLowerCase())
      );

      // Extract experience bullets (meaningful medium/long sentences)
      const meaningfulBullets = lines
        .filter(
          (l) =>
            l.length >= 14 &&
            l.length <= 160 &&
            !l.includes("@") &&
            !/^1[3-9]\d/.test(l)
        )
        .slice(0, 6);

      const fileTitle = body.sourceFileName
        ? `从「${body.sourceFileName.replace(/\.[^.]+$/, "")}」解析的核心经历`
        : "解析导入的校园项目与实践经历";

      const fallbackResume: ResumeData = {
        name: nameLine || baseResume?.name || "候选人",
        targetRole: roleMatch?.[1]?.trim() || baseResume?.targetRole || "目标校招岗位",
        school: schoolMatch?.[0] || baseResume?.school || "就读院校",
        major: majorMatch?.[1]?.trim() || baseResume?.major || "所学专业（本科）",
        gradYear: gradMatch ? `${gradMatch[0].replace(/[^\d]/g, "")} 届` : baseResume?.gradYear || "2027 届",
        phone: phoneMatch?.[0] || baseResume?.phone || "138-0000-0000",
        email: emailMatch?.[0] || baseResume?.email || "student@campus.edu.cn",
        summary:
          meaningfulBullets[0] && meaningfulBullets.length > 3
            ? meaningfulBullets[0]
            : baseResume?.summary || "已从上传简历中智能提取核心经历与技能，点击右侧 STAR 润色可继续升级。",
        experiences: [
          {
            id: `exp-parsed-${Date.now()}`,
            title: fileTitle,
            role: "核心成员",
            period: "已导入 · 可按需补充时间",
            bullets:
              meaningfulBullets.length > 0
                ? meaningfulBullets.slice(0, 4)
                : baseResume?.experiences[0]?.bullets || [rawText.slice(0, 120)],
          },
          ...(baseResume?.experiences.slice(1) || []),
        ],
        skills:
          detectedSkills.length >= 2
            ? detectedSkills.slice(0, 8)
            : baseResume?.skills || ["沟通协作", "快速学习"],
      };

      return NextResponse.json({ source: "demo", data: fallbackResume });
    }

    if (action === "star_polish") {
      const bullet = body.bullet || "";
      const expTitle = body.expTitle || "校园经历";

      const raw = await callRealLlm(
        aiConfig,
        "你是温暖专业的大学生求职简历导师。请用 STAR 法则将学生青涩的经历描述润色为简历高分句式，语气专业不浮夸，只返回严格 JSON：{\"improved\": \"润色后的单条简历文案\", \"reason\": \"一句话温暖说明改写亮点\"}。",
        `经历名称：${expTitle}\n原句：${bullet}`,
        true
      );

      const parsed = safeParseJson<{ improved: string; reason: string }>(raw);
      if (parsed?.improved) {
        return NextResponse.json({ source: "llm", data: parsed });
      }
      return NextResponse.json({
        source: "demo",
        data: demoPolishBullet(bullet, expTitle, trackId),
      });
    }

    if (action === "analyze_company") {
      const companyName = body.companyName?.trim() || "目标公司";
      const companyRawText = body.companyRawText?.trim() || "";
      const hasDoc = companyRawText.length >= 15;

      const raw = await callRealLlm(
        aiConfig,
        `你是资深校招情报官，帮助大学生在面试前 3 分钟彻底摸清目标公司。
${hasDoc ? "请基于用户上传/粘贴的公司资料进行精准提炼，不得编造与资料矛盾的信息。" : "用户仅提供了公司名称，请结合你对该公司的公开认知与目标岗位 JD，整理一份真实靠谱的校招面试情报卡。"}
严格返回 JSON：
{
  "name": "简洁公司名",
  "industry": "行业赛道定位",
  "coreBusiness": "2句话讲清核心业务与近期重点",
  "flagshipProducts": ["核心产品1", "核心产品2", "核心产品3"],
  "cultureKeywords": ["企业文化/价值观关键词1", "关键词2", "关键词3", "关键词4"],
  "interviewStyle": "一句话概括该公司校招面试风格与考察侧重",
  "recommendedPersona": "gentle" | "strict" | "hr",
  "watchouts": ["面试雷区或高分贴士1", "贴士2"],
  "sampleCompanyQuestions": ["结合该公司产品/业务的必考题1", "结合该公司文化/求职动机的必考题2"]
}`,
        `目标公司名称：${companyName}\n目标岗位 JD：${body.jdText || ""}\n${hasDoc ? `上传/粘贴的公司资料：\n${companyRawText}` : "（未上传额外资料，请按公司名起底）"}`,
        true
      );

      const parsed = safeParseJson<Omit<CompanyProfile, "sourceMode" | "sourceFileName">>(raw);
      if (parsed?.name && parsed?.coreBusiness && Array.isArray(parsed.cultureKeywords)) {
        const profile: CompanyProfile = {
          ...parsed,
          sourceMode: hasDoc ? "uploaded" : "ai_lookup",
          sourceFileName: hasDoc ? body.sourceFileName || "粘贴的公司资料" : undefined,
        };
        return NextResponse.json({ source: "llm", data: profile });
      }

      return NextResponse.json({
        source: "demo",
        data: demoAnalyzeCompany({
          companyName,
          rawText: companyRawText,
          jdText: body.jdText,
          trackId,
          sourceFileName: body.sourceFileName,
        }),
      });
    }

    if (action === "jd_tailor" && body.resume) {
      const jdText = body.jdText || "";
      const companyCtx = body.companyProfile
        ? `\n目标公司情报：${JSON.stringify(body.companyProfile)}`
        : "";
      const raw = await callRealLlm(
        aiConfig,
        `你是温暖鼓励型的大学生求职教练。对比简历、目标公司特点与岗位 JD，输出严格 JSON：
{
  "matchScore": 0-100整数,
  "matchedKeywords": ["已命中关键词"],
  "missingKeywords": ["待补充关键词"],
  "summary": "两句话正向鼓励的诊断总结",
  "suggestions": [
    {
      "id": "唯一id",
      "targetExpId": "必须完全匹配简历中的 experience.id",
      "targetExpTitle": "经历标题",
      "bulletIndex": 0开始的整数索引,
      "original": "原句",
      "improved": "贴合公司与JD改写后的高分句",
      "reason": "对齐了公司/JD哪个要求",
      "sourceTag": "JD 关键词对齐 · xxx",
      "adopted": false
    }
  ]
}
最多给出 3 条最关键的改写建议。`,
        `学生简历 JSON：\n${JSON.stringify(body.resume)}${companyCtx}\n\n目标 JD：\n${jdText}`,
        true
      );

      const parsed = safeParseJson<ReturnType<typeof demoAnalyzeJd>>(raw);
      if (parsed && typeof parsed.matchScore === "number" && Array.isArray(parsed.suggestions)) {
        return NextResponse.json({ source: "llm", data: parsed });
      }
      return NextResponse.json({
        source: "demo",
        data: demoAnalyzeJd(body.resume, jdText, trackId, body.companyProfile),
      });
    }

    if (action === "generate_prep" && body.resume) {
      const companyCtx = body.companyProfile
        ? `\n目标公司情报：${JSON.stringify(body.companyProfile)}`
        : "";
      const raw = await callRealLlm(
        aiConfig,
        `你是陪伴大学生的低焦虑面试备考导师。根据简历、目标公司情报和 JD 生成 5 道最可能被问到的高频题（当前第 ${round} 轮训练；如果提供了目标公司情报，必须包含至少 1-2 道 category 为 "company_fit" 的该公司专属必考题），返回严格 JSON：
{
  "questions": [
    {
      "id": "q1",
      "category": "company_fit" | "resume_probe" | "role_core" | "behavioral",
      "question": "具体面试问题",
      "whyAsked": "面试官考察意图",
      "starOutline": { "s": "...", "t": "...", "a": "...", "r": "..." },
      "tip": "温暖缓解紧张的避坑/表达提示",
      "mastered": false
    }
  ]
}`,
        `简历：${JSON.stringify(body.resume)}${companyCtx}\nJD：${body.jdText || ""}`,
        true
      );

      const parsed = safeParseJson<{ questions: PrepQuestion[] }>(raw);
      if (parsed?.questions?.length) {
        return NextResponse.json({ source: "llm", data: parsed.questions });
      }
      return NextResponse.json({
        source: "demo",
        data: demoGeneratePrepQuestions(body.resume, trackId, round, body.companyProfile),
      });
    }

    if (action === "interview_reply" && body.resume) {
      const persona = body.persona || "gentle";
      const messages = body.messages || [];
      const candidateTurns = messages.filter((m) => m.role === "candidate").length;
      const companyCtx = body.companyProfile
        ? `\n你当前代表的真实公司身份与情报：\n- 公司名称：${body.companyProfile.name}\n- 核心业务：${body.companyProfile.coreBusiness}\n- 主力产品：${body.companyProfile.flagshipProducts.join("、")}\n- 企业文化关键词：${body.companyProfile.cultureKeywords.join("、")}\n- 面试风格：${body.companyProfile.interviewStyle}\n请务必全程代入「${body.companyProfile.name}」一线面试官身份，开场自报公司名，并在第 2-3 轮自然追问与本公司产品、业务场景或价值观结合的真实问题！`
        : "";

      if (body.requestLifeline) {
        const latestQ =
          [...messages].reverse().find((m) => m.role === "interviewer")?.content || "";
        const raw = await callRealLlm(
          aiConfig,
          "你是贴心的模拟面试“答题急救小纸条”助手。学生现在有点卡壳紧张，请结合学生简历与目标公司特点，给 3 条简短、温柔、可立刻开口照着说的 STAR 关键词提示（总字数 130 字内）。",
          `当前面试官问题：${latestQ}\n目标公司：${body.companyProfile ? JSON.stringify(body.companyProfile) : "未指定"}\n学生简历：${JSON.stringify(body.resume)}`,
          false
        );
        if (raw) {
          return NextResponse.json({
            source: "llm",
            data: { reply: "", isComplete: false, lifelineHint: raw },
          });
        }
        return NextResponse.json({
          source: "demo",
          data: demoInterviewTurn({
            trackId,
            persona,
            resume: body.resume,
            prepQuestions: body.prepQuestions || [],
            messages,
            round,
            requestLifeline: true,
            companyProfile: body.companyProfile,
          }),
        });
      }

      const personaDesc: Record<InterviewerPersona, string> = {
        gentle: "温和鼓励型导师面试官，语气温柔减压、先肯定再顺藤摸瓜追问",
        strict: "严谨深挖型业务面试官，客观直接，注重数据验证与细节追问，但保持礼貌不人身攻击",
        hr: "亲和力强的校招 HR 面试官，关注求职动机、团队合作、抗压与成长潜力",
      };

      const isComplete = candidateTurns >= 4;
      const raw = await callRealLlm(
        aiConfig,
        `你是一位${personaDesc[persona]}，正在与大学生进行第 ${round} 轮一对一语音模拟面试。${companyCtx}
简历信息：${JSON.stringify(body.resume)}
目标 JD：${body.jdText || ""}
口语化表达铁律（非常重要，你的回复会直接转成真人语音播报）：
- 像对面坐着的真实学长/导师一样说话：多用短句（每句 10-20 字），自然带上口语过渡词（如“嗯”、“好”、“对了”、“顺着你刚说的这个点”）。
- 绝对不要使用 1/2/3 书面分点、不要堆砌书名号或括号注释。
- 把“简短回应”和“下一个问题”用空行（两个换行符）隔开，方便语音引擎插入自然的思考停顿。
- 总字数控制在 95 字以内，每次只问 1 个具体问题。
- ${isComplete ? "学生已完成 4 轮作答，请温柔真诚地肯定他的表现，用空行隔开后宣布本轮面试结束，引导他点击下方查看复盘报告。" : "先用 1 句自然口语回应刚才的回答，空一行后再自然抛出下一个追问。"}`,
        `当前对话记录：\n${messages.map((m) => `${m.role === "interviewer" ? "面试官" : "候选人"}：${m.content}`).join("\n") || "（面试刚开始，请以本公司面试官身份自然打招呼并请候选人自我介绍）"}`,
        false
      );

      if (raw) {
        return NextResponse.json({
          source: "llm",
          data: { reply: raw, isComplete },
        });
      }

      return NextResponse.json({
        source: "demo",
        data: demoInterviewTurn({
          trackId,
          persona,
          resume: body.resume,
          prepQuestions: body.prepQuestions || [],
          messages,
          round,
          companyProfile: body.companyProfile,
        }),
      });
    }

    if (action === "generate_review" && body.resume) {
      const persona = body.persona || "gentle";
      const messages = body.messages || [];
      const companyCtx = body.companyProfile
        ? `\n目标公司情报：${JSON.stringify(body.companyProfile)}`
        : "";
      const raw = await callRealLlm(
        aiConfig,
        `你是运用“汉堡包正向激励法”的大学生面试复盘导师。请分析模拟面试记录，先充分肯定闪光点，再给出温柔具体的提升建议${body.companyProfile ? `，并专门评价候选人与「${body.companyProfile.name}」的业务了解度与文化契合度` : ""}。严格返回 JSON：
{
  "round": ${round},
  "persona": "${persona}",
  "completedAt": "HH:mm",
  "overallScore": 70-96整数,
  "confidenceScore": 72-98整数,
  "encouragementTitle": "温暖有力的一句话总评标题",
  "encouragementBody": "两句缓解焦虑、建立信心的正向寄语",
  "strengths": ["亮点1", "亮点2", "亮点3"],
  "growthAreas": ["具体可落地的提升建议1", "建议2"],
  "dimensions": [
    {"label": "简历匹配度", "score": 80},
    {"label": "逻辑结构感", "score": 78},
    {"label": "专业深挖度", "score": 75},
    {"label": "表达从容度", "score": 84},
    {"label": "抗压应变力", "score": 82}
  ],
  "qaReviews": [
    {
      "question": "问题摘要",
      "userAnswer": "学生回答",
      "highlight": "这题答得好的地方",
      "suggestion": "一句具体改法",
      "sampleAnswer": "贴合该生经历的高分参考回答"
    }
  ],
  "companyFitScore": 75-96整数,
  "companyFitNote": "两句话评价对目标公司的了解与文化契合度，并给出一句高分表达建议"
}`,
        `学生简历：${JSON.stringify(body.resume)}${companyCtx}\n面试记录：${JSON.stringify(messages)}`,
        true
      );

      const parsed = safeParseJson<ReturnType<typeof demoGenerateReview>>(raw);
      if (parsed?.dimensions?.length && parsed?.encouragementTitle) {
        return NextResponse.json({ source: "llm", data: parsed });
      }
      return NextResponse.json({
        source: "demo",
        data: demoGenerateReview({
          round,
          persona,
          resume: body.resume,
          messages,
          trackId,
          companyProfile: body.companyProfile,
        }),
      });
    }

    if (action === "generate_writeback" && body.resume) {
      const messages = body.messages || [];
      const raw = await callRealLlm(
        aiConfig,
        `你是擅长“从面试复盘反哺简历升级”的求职导师。找出模拟面试中暴露的“简历表述模糊点”或“口头讲得很出彩但简历漏写的亮点”，生成 2 条红绿 Diff 回写建议。返回严格 JSON：
{
  "suggestions": [
    {
      "id": "wb-1",
      "targetExpId": "必须严格匹配简历中已有 experience.id",
      "targetExpTitle": "经历标题",
      "bulletIndex": 0开始的整数索引,
      "original": "简历原句",
      "improved": "融合面试洞察后的升级版简历句",
      "reason": "说明对应刚才面试里哪个问答、为什么要这样回写",
      "sourceTag": "来自第 ${round} 轮模拟面试 · 问答沉淀",
      "adopted": false
    }
  ]
}`,
        `简历：${JSON.stringify(body.resume)}\n面试记录：${JSON.stringify(messages)}`,
        true
      );

      const parsed = safeParseJson<{ suggestions: ReturnType<typeof demoGenerateWriteBack> }>(raw);
      if (parsed?.suggestions?.length) {
        return NextResponse.json({ source: "llm", data: parsed.suggestions });
      }
      return NextResponse.json({
        source: "demo",
        data: demoGenerateWriteBack({
          resume: body.resume,
          messages,
          round,
          trackId,
        }),
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "AI engine error, please retry." },
      { status: 500 }
    );
  }
}
