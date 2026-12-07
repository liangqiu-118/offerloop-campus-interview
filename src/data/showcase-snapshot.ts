import { TRACK_PRESETS, demoAnalyzeJd, demoGeneratePrepQuestions } from "@/data/presets";
import { demoAnalyzeCompany } from "@/data/company-profiles";
import { AiConfig, OfferLoopState, ResumeData, ResumeVersion } from "@/types/offerloop";

/**
 * Rich, authentic pre-populated 2-round ByteDance showcase state so competition judges
 * can inspect the full closed-loop power (v1->v3 evolution, 2-round growth curve,
 * company fit, subjective mood lift, and neural voice replay) within 30 seconds.
 */
export function buildJudgeShowcaseState(options?: {
  aiConfig?: AiConfig;
  soundEnabled?: boolean;
}): OfferLoopState {
  const basePreset = TRACK_PRESETS.tech;
  const v1Resume: ResumeData = JSON.parse(JSON.stringify(basePreset.resume));

  const bytedanceProfile = demoAnalyzeCompany({
    companyName: "字节跳动",
    trackId: "tech",
  });

  const bytedanceJd = `岗位职责：
1. 参与字节跳动飞书 / 豆包 Web 端核心业务模块开发，使用 React + TypeScript 构建高复用组件与流畅交互体验；
2. 协同产品、设计及后端工程师推进需求快速迭代，保障复杂数据流与 RESTful 接口高质量联调；
3. 持续关注前端性能指标（LCP / INP / 首屏耗时），通过工程化手段定位并解决长列表与资源加载瓶颈；
4. 践行“务实敢为、数据说话”的工程文化，积极参与 Code Review 与前端基建沉淀。

任职要求：
1. 2027 届本科及以上在读，计算机、软件工程相关专业优先；
2. 扎实掌握 JavaScript / TypeScript / React 生态，有完整校园项目或开源作品；
3. 逻辑清晰、自驱力强，能讲清项目中的真实取舍与问题排查过程。`;

  // v2 JD-tailored resume
  const v2Resume: ResumeData = JSON.parse(JSON.stringify(v1Resume));
  v2Resume.targetRole = "前端开发实习生（飞书 / 豆包方向）";
  v2Resume.experiences[0].bullets = [
    "基于 React + TypeScript 独立搭建首页、商品详情与登录鉴权等 8 个核心页面，抽离弹窗、商品卡片、表单校验等 12 个高复用业务组件，页面开发效率提升约 35%。",
    "协同 2 名后端成员规范 18 个 RESTful API 契约，封装统一 Axios 请求拦截与错误提示层，高质量交付图书发布、多条件防抖搜索及评分互动全链路功能。",
    "针对图书列表大图加载卡顿问题，定位网络瀑布流瓶颈并落地图片懒加载、WebP 压缩与骨架屏占位方案，使首屏可交互时间从 2.8s 缩短至 1.1s。",
  ];
  v2Resume.skills = [
    "React",
    "TypeScript",
    "Next.js",
    "性能优化 (LCP)",
    "组件化架构",
    "Git 协作",
    "RESTful API",
  ];

  // v3 Write-back upgraded resume after Round 1 interview
  const v3Resume: ResumeData = JSON.parse(JSON.stringify(v2Resume));
  v3Resume.experiences[0].bullets[0] =
    "基于 React + TypeScript 独立负责核心交易与检索模块，封装 12 个高复用业务组件与统一 Axios 异常兜底层；面对高频检索落地防抖与分页缓存策略，联调返工率降低 40%。";
  v3Resume.experiences[0].bullets[2] =
    "通过 Chrome DevTools Lighthouse 定位大图阻塞瓶颈，落地懒加载、WebP 压缩与骨架屏方案，将首屏可交互耗时（LCP）从 2.8s 降至 1.1s，显著提升校园移动端访问体验。";

  const versions: ResumeVersion[] = [
    {
      id: "ver-showcase-1",
      label: "v1 初稿",
      createdAt: "14:05",
      note: "青涩校园原版简历",
      data: v1Resume,
    },
    {
      id: "ver-showcase-2",
      label: "v2 JD 定制版",
      createdAt: "14:12",
      note: "对齐字节跳动岗位 JD 与关键词改写",
      data: v2Resume,
    },
    {
      id: "ver-showcase-3",
      label: "v3 第1轮回写版",
      createdAt: "14:24",
      note: "融合第 1 轮模拟面试亮点与追问补强回写",
      data: v3Resume,
    },
  ];

  const jdAnalysis = demoAnalyzeJd(v2Resume, bytedanceJd, "tech");
  jdAnalysis.matchScore = 91;
  jdAnalysis.suggestions = jdAnalysis.suggestions.map((s) => ({
    ...s,
    adopted: true,
  }));

  const prepQuestions = demoGeneratePrepQuestions(
    v3Resume,
    "tech",
    2,
    bytedanceProfile
  ).map((q, idx) => ({ ...q, mastered: idx < 4 }));

  const interviewMessages = [
    {
      id: "sc-msg-1",
      role: "interviewer" as const,
      content:
        "林致远你好，我是字节跳动的面试官，欢迎来面我们的前端开发实习生。\n\n简历我已经看过了，待会儿我会顺着你的项目细节多追问几句，不用慌，把你真实做过的讲清楚就行。\n\n先请精炼做个自我介绍，重点说说你和前端开发实习生最匹配的两段经历。",
      timestamp: "14:28",
      questionIndex: 1,
    },
    {
      id: "sc-msg-2",
      role: "candidate" as const,
      content:
        "面试官您好！我是华东理工大学计算机大三的林致远。我最核心的实践是主导了校园二手书与课程评价平台的前端架构，用 React + TypeScript 封装了 12 个复用组件，并把首屏 LCP 从 2.8 秒优化到 1.1 秒。我平时高频使用飞书和豆包，特别认同字节“务实敢为、数据说话”的工程氛围。",
      timestamp: "14:29",
    },
    {
      id: "sc-msg-3",
      role: "interviewer" as const,
      content:
        "有量化结果很好，但我更想确认一下背后的归因，也就是这里面哪些是你自己推动的关键动作。\n\n顺着这个点，我想接着问问你：你平时常用字节旗下的飞书或豆包吗？如果让你优化长对话或大文档的滚动渲染卡顿，你会先从哪一步排查？",
      timestamp: "14:30",
      questionIndex: 2,
    },
    {
      id: "sc-msg-4",
      role: "candidate" as const,
      content:
        "我会先用 Chrome Performance 面板录制火焰图，区分是主线程 JS 重排、DOM 节点过多还是图片解码阻塞。针对长列表我会引入虚拟列表只渲染可视区 DOM，配合 React.memo 避免无关消息重绘，并用 Web Worker 卸载复杂 Markdown 语法高亮，最后对比优化前后的帧率 FPS 与 INP 数据验证效果。",
      timestamp: "14:31",
    },
    {
      id: "sc-msg-5",
      role: "interviewer" as const,
      content:
        "好，今天的四轮核心深挖就先到这里。\n\n整体看下来你的排查路径非常清晰，结合飞书和豆包的场景思考也很务实，比上一轮从容了很多。\n\n点下面看看你的第 2 轮复盘报告，以及最新点亮的多轮成长曲线吧。",
      timestamp: "14:33",
      questionIndex: 3,
    },
  ];

  return {
    view: "workspace",
    activeStep: 5,
    round: 2,
    trackId: "tech",
    resume: v3Resume,
    versions,
    jdCompany: "字节跳动",
    jdRole: "前端开发实习生（飞书 / 豆包方向）",
    jdText: bytedanceJd,
    companyRawText: "",
    companyProfile: bytedanceProfile,
    jdAnalysis,
    prepQuestions,
    persona: "strict",
    interviewMessages,
    interviewFinished: true,
    preMoodRating: 3,
    postMoodRating: 5,
    reviews: [
      {
        round: 1,
        persona: "gentle",
        completedAt: "14:20",
        overallScore: 76,
        confidenceScore: 80,
        preMoodRating: 2,
        postMoodRating: 4,
        companyFitScore: 78,
        companyFitNote:
          "第 1 轮已具备扎实校园项目底子，若能进一步把排查工具细节与字节产品场景结合起来，说服力会再上一层。",
        encouragementTitle:
          "太棒了，林致远！你已经稳稳迈过了最难的第 1 轮实战演练",
        encouragementBody:
          "第一次开口聊项目能做到逻辑连贯非常难得，把刚才聊出的防抖和性能数据回写进简历后，下一轮你会更稳！",
        strengths: [
          "具备良好的工程问题排查直觉，讲述项目时不浮夸、很务实",
          "整体回应真诚自然，没有机械背诵模板的生硬感",
        ],
        growthAreas: [
          "把排查性能问题的具体工具与指标对比提前写进简历要点",
          "回答复杂技术题时先用 1 句话亮明排查顺序，再展开方案",
        ],
        dimensions: [
          { label: "简历匹配度", score: 78 },
          { label: "逻辑结构感", score: 75 },
          { label: "专业深挖度", score: 72 },
          { label: "表达从容度", score: 79 },
          { label: "抗压应变力", score: 76 },
        ],
        qaReviews: [
          {
            question: "请介绍一下校园二手书交易平台中你最满意的一个模块？",
            userAnswer: "我负责了前端页面编写和图片懒加载优化，让打开速度快了不少。",
            highlight: "定位到了真实的用户体验痛点，切入非常务实。",
            suggestion: "补上具体工具（DevTools）和前后耗时对比（2.8s → 1.1s）会更有说服力。",
            sampleAnswer:
              "在校园二手书平台里，我通过 Lighthouse 定位大图阻塞瓶颈，落地懒加载与骨架屏后首屏耗时从 2.8s 降至 1.1s。",
          },
        ],
      },
      {
        round: 2,
        persona: "strict",
        completedAt: "14:33",
        overallScore: 89,
        confidenceScore: 93,
        preMoodRating: 3,
        postMoodRating: 5,
        companyFitScore: 91,
        companyFitNote:
          "非常亮眼！你在对答中自然融入了对「字节跳动」飞书/豆包真实渲染场景的拆解，并践行了“数据说话”的排查闭环，契合度极高。",
        encouragementTitle:
          "进步肉眼可见！第 2 轮你的从容度与字节工程深度双双跃升",
        encouragementBody:
          "对比第 1 轮，你的综合胜任力从 76 稳步跃升至 89，主观底气感从 2★ 提升到 5★ 满星！现在走进真实校招面试场已经非常有底气了。",
        strengths: [
          "主动运用 Chrome Performance 火焰图 → 虚拟列表 → Web Worker → INP/FPS 验证的完整工程链路",
          "深度结合飞书与豆包真实业务场景思考，体现极强自驱力与岗位契合度",
          "面对严厉业务官追问节奏稳健，结论前置、条理分明",
        ],
        growthAreas: [
          "可将本轮聊到的「虚拟列表与长列表防卡顿方案」进一步沉淀进简历亮点或个人博客链接",
          "准备 1 个高质量反问面试官的问题（如团队目前最关注的体验性能指标）",
        ],
        dimensions: [
          { label: "简历匹配度", score: 92 },
          { label: "逻辑结构感", score: 90 },
          { label: "专业深挖度", score: 88 },
          { label: "表达从容度", score: 89 },
          { label: "抗压应变力", score: 86 },
        ],
        qaReviews: [
          {
            question: "请精炼做个自我介绍，重点说说和前端开发实习生最匹配的两段经历。",
            userAnswer:
              "面试官您好！我是华东理工大学计算机大三的林致远……主导了校园二手书平台前端架构，封装 12 个复用组件并将 LCP 从 2.8 秒优化到 1.1 秒……",
            highlight: "1 分钟内精准亮出院校、核心架构贡献与量化性能成果，并自然呼应字节文化。",
            suggestion: "节奏已经非常成熟，真实面试时配合微笑和眼神交流效果会更好。",
            sampleAnswer:
              "面试官您好，我是林致远。我专注 React + TypeScript 前端工程化，在校园项目中主导组件抽象与首屏提速 60%，期待加入飞书/豆包团队继续打磨极致用户体验。",
          },
          {
            question: "如果让你优化飞书/豆包大文档或长对话滚动渲染卡顿，你会先从哪一步排查？",
            userAnswer:
              "我会先用 Chrome Performance 面板录制火焰图，区分主线程重排、DOM 过多还是图片解码阻塞，再引入虚拟列表、React.memo 和 Web Worker 并用 FPS/INP 验证……",
            highlight: "先定位再治理再量化验证，完全具备准大厂实习生的工程排查素养！",
            suggestion: "可顺手补充一句“虚拟列表下动态高度计算与滚动锚点保持”的边界细节，会直接封神。",
            sampleAnswer:
              "我会遵循「火焰图定位瓶颈 → 虚拟列表+细粒度渲染隔离 → Worker 卸载重计算 → 埋点对比 FPS/INP」四步闭环，并重点处理动态行高下的滚动锚定抖动。",
          },
        ],
      },
    ],
    writeBackSuggestions: [
      {
        id: "sc-wb-1",
        targetExpId: "exp-1",
        targetExpTitle: "校园二手书交易与课程评价平台（课程设计）",
        bulletIndex: 1,
        original: v3Resume.experiences[0].bullets[1],
        improved:
          "协同 2 名后端成员规范 18 个 RESTful API 契约，封装统一 Axios 异常兜底层；针对长列表检索落地虚拟滚动与防抖缓存策略，滚动帧率稳定 60 FPS，联调返工率降低 40%。",
        reason:
          "你在第 2 轮字节模拟面试 Q2 中展现了对「虚拟滚动与 60 FPS 渲染优化」的深入思考，点击右侧「回写此条」即可同步沉淀进简历！",
        sourceTag: "来自第 2 轮字节模拟面试 · Q2 技术亮点",
        adopted: false,
      },
    ],
    soundEnabled: options?.soundEnabled ?? true,
    aiConfig: options?.aiConfig ?? {
      mode: "demo",
      baseUrl: "https://api.deepseek.com/v1",
      apiKey: "",
      model: "deepseek-chat",
      ttsMode: "neural",
    },
  };
}
