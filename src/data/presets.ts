import {
  CompanyProfile,
  DiffSuggestion,
  InterviewMessage,
  InterviewReview,
  InterviewerPersona,
  JdAnalysis,
  PrepQuestion,
  ResumeData,
  TrackId,
} from "@/types/offerloop";

export interface TrackPreset {
  id: TrackId;
  name: string;
  shortLabel: string;
  tagline: string;
  company: string;
  role: string;
  studentHint: string;
  resume: ResumeData;
  jdText: string;
  coreKeywords: string[];
}

export const TRACK_PRESETS: Record<TrackId, TrackPreset> = {
  tech: {
    id: "tech",
    name: "技术研发 · 前端/全栈实习",
    shortLabel: "技术研发",
    tagline: "把课程设计与校园竞赛，翻译成工程师语言",
    company: "星澜智科（互联网大厂校招）",
    role: "前端开发实习生（2027 届暑期）",
    studentHint: "计算机大三 · 仅有课程项目与院系官网维护经历",
    coreKeywords: [
      "React",
      "TypeScript",
      "性能优化",
      "组件化",
      "工程化",
      "接口联调",
      "响应式布局",
      "Git协作",
    ],
    resume: {
      name: "林致远",
      targetRole: "前端开发实习生",
      school: "华东理工大学",
      major: "计算机科学与技术（本科）",
      gradYear: "2027 届",
      phone: "138-0000-4219",
      email: "zhiyuan.lin@campus.edu.cn",
      summary:
        "计算机大三在读，热爱前端开发，平时喜欢自己写一些网页小工具，学习能力较强，希望能进入团队实习积累真实项目经验。",
      experiences: [
        {
          id: "exp-1",
          title: "校园二手书交易与课程评价平台（课程设计）",
          role: "前端负责人",
          period: "2025.09 - 2025.12",
          bullets: [
            "负责整个网站前端页面的编写，用 React 写了首页、商品详情页和登录注册页面。",
            "和后端同学对接了接口，实现了发布图书、搜索图书和评论打分的功能。",
            "后来发现图片太多页面打开有点慢，上网查了资料做了一些加载优化。",
          ],
        },
        {
          id: "exp-2",
          title: "学院本科教学信息网改版项目（院系勤工助学）",
          role: "学生开发成员",
          period: "2025.03 - 2025.07",
          bullets: [
            "帮学院老师重新排版了旧官网的公告栏和下载专区，让手机端也能正常打开。",
            "负责平时上传通知文档和修复页面偶尔错位的小问题。",
          ],
        },
      ],
      skills: ["HTML5 / CSS3", "JavaScript (ES6+)", "React", "Git", "基础 Node.js"],
    },
    jdText: `岗位职责：
1. 参与公司核心 Web 平台前端功能开发与迭代，使用 React + TypeScript 构建高可维护性的通用业务组件；
2. 与产品、设计及后端工程师紧密协作，高质量完成复杂交互页面还原与 RESTful 接口联调；
3. 关注前端性能优化与用户体验，能够定位并解决首屏加载慢、长列表卡顿、多端响应式适配等问题；
4. 参与团队工程化规范建设与 Git 协作流程（Code Review、分支管理）。

任职要求：
1. 2027 届本科及以上在读，计算机、软件工程等相关专业优先；
2. 扎实掌握 HTML/CSS/JavaScript 基础，熟悉 React 生态及 TypeScript 优先；
3. 有完整的校园项目、竞赛或开源作品，能够清晰讲清自己的架构思考与排查问题的过程；
4. 具备良好的沟通协作意识与自驱力，每周可实习 4 天以上。`,
  },

  product: {
    id: "product",
    name: "产品运营 · AI 产品经理实习",
    shortLabel: "产品运营",
    tagline: "从校园活动与双创比赛，提炼用户洞察与闭环思维",
    company: "云雀智能（AI 效率应用团队）",
    role: "AI 产品经理实习生",
    studentHint: "信管大三 · 有校园小程序策划与双创竞赛经历",
    coreKeywords: [
      "用户调研",
      "PRD文档",
      "原型设计",
      "数据分析",
      "留存转化",
      "AI工作流",
      "竞品分析",
      "跨团队推进",
    ],
    resume: {
      name: "苏明月",
      targetRole: "AI 产品经理实习生",
      school: "南京大学",
      major: "信息管理与信息系统（本科）",
      gradYear: "2027 届",
      phone: "139-0000-8831",
      email: "mingyue.su@campus.edu.cn",
      summary:
        "信管专业大三在读，对大模型和效率类产品非常感兴趣，在校内做过小程序策划和双创比赛，沟通认真踏实，希望在真实业务中打磨产品基本功。",
      experiences: [
        {
          id: "exp-1",
          title: "“轻学笔记”校园 AI 复习助手（互联网+ 双创赛项目）",
          role: "项目策划 / 产品负责人",
          period: "2025.06 - 2025.11",
          bullets: [
            "针对期末周复习资料太多的问题，想出了做一个自动总结 PPT 重点的小程序点子。",
            "用问卷星收集了同学们的意见，画了产品原型图并协调技术同学开发出来。",
            "最后项目在省赛拿了银奖，期末周有不少同学扫码试用。",
          ],
        },
        {
          id: "exp-2",
          title: "院系学生会新媒体中心",
          role: "内容与活动策划",
          period: "2024.09 - 2025.06",
          bullets: [
            "负责每周推文的选题策划和排版，以及迎新季线上打卡活动。",
            "活动参与人数比去年多了一些，获得了老师的表扬。",
          ],
        },
      ],
      skills: ["Axure / Figma 原型", "XMind", "问卷调研", "SQL 基础", "AI Prompt 编写"],
    },
    jdText: `岗位职责：
1. 协助产品经理完成 AI 学习与办公场景的用户调研、竞品分析，提炼核心用户痛点与机会点；
2. 负责细分功能模块的原型设计与 PRD 文档撰写，跟进设计、研发、测试跨团队推进上线；
3. 持续跟踪核心漏斗数据（激活率、次日留存、功能渗透率），通过数据复盘驱动产品快速迭代；
4. 深度体验各类大模型能力，设计贴合真实场景的 AI 工作流与交互体验。

任职要求：
1. 2027 届本科及以上在读，专业不限，对 AI 产品与用户体验有强烈热情；
2. 具备良好的结构化逻辑表达与同理心，熟悉 Figma/Axure 等原型工具；
3. 有校园产品策划、创新创业竞赛或内容增长实践经历者优先；
4. 习惯用数据说话，能拆解问题并落地执行。`,
  },

  marketing: {
    id: "marketing",
    name: "市场管培 · 品牌营销与商业分析",
    shortLabel: "市场/管培",
    tagline: "让社团拉赞助与校园推广，变成可量化的商业增长案例",
    company: "森屿消费（新锐国潮生活品牌）",
    role: "品牌市场管培生（2027 届）",
    studentHint: "市场营销大四 · 有校园音乐节外联与社媒账号运营经历",
    coreKeywords: [
      "整合营销",
      "内容种草",
      "转化率",
      "商务谈判",
      "活动复盘",
      "品牌曝光",
      "用户画像",
      "预算控制",
    ],
    resume: {
      name: "陈星河",
      targetRole: "品牌市场管培生",
      school: "武汉大学",
      major: "市场营销（本科）",
      gradYear: "2027 届",
      phone: "136-0000-5190",
      email: "xinghe.chen@campus.edu.cn",
      summary:
        "市场营销专业在读，性格开朗擅长沟通，在校期间深度参与过大型校园活动外联和自媒体内容运营，希望在品牌营销一线创造真实声量与转化。",
      experiences: [
        {
          id: "exp-1",
          title: "校园草地音乐节暨品牌集市（校级大型活动）",
          role: "外联部副部长",
          period: "2025.03 - 2025.06",
          bullets: [
            "负责联系校外奶茶和数码品牌来学校做赞助，谈下来几家合作方。",
            "协助安排活动当天的展位布置和现场抽奖互动，现场氛围很好。",
          ],
        },
        {
          id: "exp-2",
          title: "个人小红书校园好物分享账号",
          role: "主理人",
          period: "2024.11 - 至今",
          bullets: [
            "自己拍摄剪辑宿舍好物和学习日常笔记，发了三十多篇内容。",
            "有几篇笔记点赞评论挺高的，涨了一批精准大学生粉丝。",
          ],
        },
      ],
      skills: ["新媒体文案", "小红书/抖音运营", "商务外联", "Excel 数据透视", "剪映/Canva"],
    },
    jdText: `岗位职责：
1. 参与品牌年轻化整合营销战役策划，结合大学生及 Z 世代用户画像制定线上线下联动方案；
2. 负责小红书/B站等内容种草矩阵搭建与达人建联，优化图文/短视频点击率与转化率；
3. 统筹高校快闪及线下体验活动执行，把控预算控制、商务谈判与物料落地；
4. 每次活动后输出结构化活动复盘报告，追踪品牌曝光、ROI 及拉新成本。

任职要求：
1. 2027 届本科及以上，市场营销、新闻传播、经管类专业优先；
2. 对内容趋势敏感，有校园大型活动外联、社媒账号孵化或品牌实习经验优先；
3. 具备出色的沟通推动力、商业敏感度与抗压能力。`,
  },

  design: {
    id: "design",
    name: "设计新媒体 · UI/UX 体验设计实习",
    shortLabel: "设计/新媒体",
    tagline: "告别只谈“好看”，用设计方法论与可用性提升打动面试官",
    company: "素白交互（数字体验设计中心）",
    role: "UI/UX 体验设计实习生",
    studentHint: "数字媒体大三 · 有课程 App 改版与文创视觉设计作品",
    coreKeywords: [
      "Figma组件库",
      "交互原型",
      "用户旅程",
      "可用性测试",
      "设计规范",
      "视觉层级",
      "无障碍设计",
      "设计走查",
    ],
    resume: {
      name: "周清禾",
      targetRole: "UI/UX 体验设计实习生",
      school: "江南大学",
      major: "数字媒体艺术（本科）",
      gradYear: "2027 届",
      phone: "137-0000-7742",
      email: "qinghe.zhou@campus.edu.cn",
      summary:
        "数字媒体艺术大三在读，注重细节与人文关怀，擅长使用 Figma 进行界面与交互设计，希望加入专业设计团队将美学直觉转化为清晰好用的产品体验。",
      experiences: [
        {
          id: "exp-1",
          title: "“暖伴就医”适老化医院挂号 App 改版（专业核心课作品）",
          role: "独立设计师",
          period: "2025.09 - 2025.12",
          bullets: [
            "觉得现在医院挂号软件对老年人太复杂了，重新设计了首页、挂号和取药流程界面。",
            "把字体调大了，颜色配得更柔和清晰，最后用 Figma 做了一个可点击的演示原型。",
          ],
        },
        {
          id: "exp-2",
          title: "校园秋季文化节视觉与周边设计",
          role: "主视觉设计",
          period: "2025.04 - 2025.06",
          bullets: [
            "负责设计活动主海报、帆布袋、书签以及微信公众号头图，统一了活动风格。",
            "和印刷厂沟通校色并跟进打样，保证最终成品和设计稿一致。",
          ],
        },
      ],
      skills: ["Figma", "Photoshop / Illustrator", "交互原型", "版式与色彩", "基础动效"],
    },
    jdText: `岗位职责：
1. 参与核心移动端/Web 端产品的交互与视觉设计，梳理用户旅程并输出高保真交互原型；
2. 协助维护与迭代团队 Figma 组件库与设计规范（Design System），提升跨页面视觉层级一致性；
3. 参与小规模可用性测试与用户访谈，结合无障碍设计与体验走查结果持续优化方案；
4. 与前端研发紧密配合完成设计走查与像素级还原。

任职要求：
1. 2027 届设计类相关专业本科及以上在读，具备扎实审美功底与清晰的设计推导逻辑；
2. 熟练掌握 Figma（Auto Layout、Component、Variables 优先）；
3. 作品集能体现“发现问题 → 设计推导 → 验证迭代”的完整过程，而非单纯界面堆砌。`,
  },
};

export function createBlankResume(): ResumeData {
  return {
    name: "你的姓名",
    targetRole: "目标校招/实习岗位",
    school: "就读院校",
    major: "所学专业（本科）",
    gradYear: "2027 届",
    phone: "138-0000-0000",
    email: "yourname@campus.edu.cn",
    summary:
      "简短介绍你的年级、核心优势、校园实践亮点与求职意向（2-3 句话，真诚具体即可）。",
    experiences: [
      {
        id: "exp-custom-1",
        title: "填写你的核心课程项目 / 社团 / 竞赛 / 实习名称",
        role: "担任角色",
        period: "2025.09 - 2025.12",
        bullets: [
          "用大白话先写下你具体做了什么，等下可以点右侧「STAR 一键润色」帮你升级成专业表达。",
          "补充一个你解决过的小难题，或者最终达成的效果（哪怕是小范围数据也很好）。",
        ],
      },
    ],
    skills: ["填写你的核心技能 1", "技能 2", "工具 3"],
  };
}

/** Smart fallback STAR bullet polisher for Demo Mode */
export function demoPolishBullet(
  bullet: string,
  expTitle: string,
  trackId: TrackId
): { improved: string; reason: string } {
  const b = bullet.trim();

  // Specific high-fidelity rewrites for preset naive bullets
  const presetMap: Record<string, { improved: string; reason: string }> = {
    "负责整个网站前端页面的编写，用 React 写了首页、商品详情页和登录注册页面。": {
      improved:
        "基于 React + TypeScript 独立搭建首页、商品详情与登录鉴权等 8 个核心页面，抽离弹窗、商品卡片、表单校验等 12 个高复用业务组件，页面开发效率提升约 35%。",
      reason: "补充了技术栈精度、页面/组件量化规模与提效结果，体现组件化思维。",
    },
    "和后端同学对接了接口，实现了发布图书、搜索图书和评论打分的功能。": {
      improved:
        "协同 2 名后端成员规范 18 个 RESTful API 契约，封装统一 Axios 请求拦截与错误提示层，高质量交付图书发布、多条件防抖搜索及评分互动全链路功能。",
      reason: "把“对接接口”升级为工程化契约协作、防抖交互与统一异常处理，展现工程意识。",
    },
    "后来发现图片太多页面打开有点慢，上网查了资料做了一些加载优化。": {
      improved:
        "针对图书列表大图加载卡顿问题，定位网络瀑布流瓶颈并落地图片懒加载、WebP 压缩与骨架屏占位方案，使首屏可交互时间从 2.8s 缩短至 1.1s。",
      reason: "用“定位瓶颈 → 具体技术手段 → 量化前后对比”替换模糊的“做了一些优化”。",
    },
    "帮学院老师重新排版了旧官网的公告栏和下载专区，让手机端也能正常打开。": {
      improved:
        "主导学院教学网公告栏与资料下载区重构，采用 Flex/Grid 响应式布局适配 375px-1440px 多端视口，解决移动端错位痛点，服务全院 2,000+ 师生日常访问。",
      reason: "明确技术方案（响应式断点）与真实服务人群规模，提升经历含金量。",
    },
    "针对期末周复习资料太多的问题，想出了做一个自动总结 PPT 重点的小程序点子。": {
      improved:
        "洞察大学生期末周“PPT 页数多、划重点耗时”核心痛点，0-1 策划「轻学笔记」AI 复习小程序，设计“课件上传 → 考点提炼 → 错题自测”三步闭环工作流。",
      reason: "把“想了个点子”翻译成痛点洞察与核心产品工作流闭环。",
    },
    "用问卷星收集了同学们的意见，画了产品原型图并协调技术同学开发出来。": {
      improved:
        "回收 186 份在校生有效问卷并深度访谈 12 名目标用户，独立输出 24 页交互原型与 PRD 文档，采用看板推进 3 名研发同学在 4 周内完成 MVP 版本上线。",
      reason: "量化用户调研样本、PRD 产出与跨职能推进节奏，对齐校招产品经理核心能力。",
    },
    "最后项目在省赛拿了银奖，期末周有不少同学扫码试用。": {
      improved:
        "项目获“互联网+”省赛银奖；期末周通过校园社群冷启动推广，累计触达 640+ 真实学生用户，核心“PPT 总结”功能 7 日留存率达 42%。",
      reason: "补充冷启动渠道与真实用户规模/留存数据，让成果具象可信。",
    },
    "负责联系校外奶茶和数码品牌来学校做赞助，谈下来几家合作方。": {
      improved:
        "独立梳理 20+ 校外目标品牌权益包并进行商务谈判，成功签约 4 家头部茶饮与 3C 品牌，累计筹得现金及物资赞助 3.2 万元，超出原定目标 28%。",
      reason: "突出商务谈判漏斗、签约数量与超额完成的商业结果。",
    },
    "自己拍摄剪辑宿舍好物和学习日常笔记，发了三十多篇内容。": {
      improved:
        "围绕 Z 世代大学生宿舍与学习场景搭建个人小红书矩阵，持续输出 36 篇图文/短视频种草笔记，通过标题 A/B 测试优化封面点击率至 11.4%。",
      reason: "体现人群定位、内容产出节奏与数据化迭代方法论。",
    },
    "觉得现在医院挂号软件对老年人太复杂了，重新设计了首页、挂号和取药流程界面。": {
      improved:
        "通过实地走访 8 位老年患者绘制就医用户旅程图，定位“科室难选、操作路径深”两大痛点，将核心挂号链路从 6 步精简至 3 步并重构 18 个高保真界面。",
      reason: "用“用户研究 → 痛点诊断 → 路径精简量化”取代主观的“觉得太复杂”。",
    },
    "把字体调大了，颜色配得更柔和清晰，最后用 Figma 做了一个可点击的演示原型。": {
      improved:
        "依据 WCAG AA 无障碍对比度标准搭建适老化 Figma 组件库（规范字号阶梯与高识别度色板），输出全流程可交互原型并邀请 6 位长辈完成可用性测试，任务完成耗时降低 48%。",
      reason: "引入专业设计标准（WCAG、组件库、可用性测试），显著拉开与普通课程作业的差距。",
    },
  };

  if (presetMap[b]) {
    return presetMap[b];
  }

  // Generic intelligent STAR enhancer for any custom student input
  const domainAction: Record<TrackId, string> = {
    tech: "拆解核心功能模块并优化代码结构与交互性能，保障多端稳定运行",
    product: "结合用户痛点梳理需求优先级与功能闭环，推动方案高效落地与数据复盘",
    marketing: "围绕目标人群画像策划传播节奏与转化路径，实现曝光与互动双提升",
    design: "梳理核心用户旅程并建立统一视觉规范与可交互原型，提升整体易用性",
  };

  return {
    improved: `在「${expTitle}」中，针对原有流程痛点主动推进落地：${b.replace(/[。.]$/, "")}；进一步${domainAction[trackId]}，使核心环节效率/体验获得可验证提升（建议补充你的具体数据，如覆盖人数或提升百分比）。`,
    reason: "已按 STAR 法则补全“背景痛点 → 主动行动 → 量化结果占位”，你可把括号中的数字替换为真实经历。",
  };
}

/** Dynamic Demo Engine for Step 2: JD Matching & Red/Green Diff */
export function demoAnalyzeJd(
  resume: ResumeData,
  jdText: string,
  trackId: TrackId,
  companyProfile?: CompanyProfile | null
): JdAnalysis {
  const preset = TRACK_PRESETS[trackId];
  const fullResumeText = [
    resume.targetRole,
    resume.summary,
    resume.skills.join(" "),
    ...resume.experiences.flatMap((e) => [e.title, e.role, ...e.bullets]),
  ]
    .join(" ")
    .toLowerCase();

  // Extract keywords from preset + JD text overlap
  const candidateKeywords = preset.coreKeywords;
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of candidateKeywords) {
    const cleanKw = kw.toLowerCase();
    // Loose semantic match for Chinese/English keywords
    const hit =
      fullResumeText.includes(cleanKw) ||
      (kw === "组件化" && fullResumeText.includes("组件")) ||
      (kw === "接口联调" && (fullResumeText.includes("接口") || fullResumeText.includes("api"))) ||
      (kw === "性能优化" && (fullResumeText.includes("优化") || fullResumeText.includes("首屏"))) ||
      (kw === "响应式布局" && (fullResumeText.includes("响应式") || fullResumeText.includes("手机端"))) ||
      (kw === "Git协作" && fullResumeText.includes("git")) ||
      (kw === "用户调研" && (fullResumeText.includes("调研") || fullResumeText.includes("问卷"))) ||
      (kw === "原型设计" && fullResumeText.includes("原型")) ||
      (kw === "数据分析" && (fullResumeText.includes("数据") || fullResumeText.includes("留存"))) ||
      (kw === "AI工作流" && (fullResumeText.includes("ai") || fullResumeText.includes("工作流"))) ||
      (kw === "内容种草" && (fullResumeText.includes("小红书") || fullResumeText.includes("种草"))) ||
      (kw === "商务谈判" && (fullResumeText.includes("赞助") || fullResumeText.includes("谈判"))) ||
      (kw === "Figma组件库" && fullResumeText.includes("figma")) ||
      (kw === "交互原型" && fullResumeText.includes("原型")) ||
      (kw === "无障碍设计" && (fullResumeText.includes("老年") || fullResumeText.includes("无障碍")));

    if (hit) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const baseScore = Math.round(
    52 + (matchedKeywords.length / Math.max(candidateKeywords.length, 1)) * 42
  );
  const matchScore = Math.min(96, Math.max(54, baseScore));

  const suggestions: DiffSuggestion[] = [];
  resume.experiences.forEach((exp, expIdx) => {
    exp.bullets.forEach((bullet, bIdx) => {
      if (suggestions.length >= 3) return;
      // Pick bullets that look raw or lack numbers/keywords
      const hasNumber = /\d+%|\d+\+|\d+\.\d+s|\d+ 个|\d+ 份|\d+ 名/.test(bullet);
      if (!hasNumber || expIdx === 0) {
        const polished = demoPolishBullet(bullet, exp.title, trackId);
        if (polished.improved !== bullet) {
          const targetKw =
            missingKeywords[suggestions.length % Math.max(missingKeywords.length, 1)] ||
            matchedKeywords[0] ||
            "核心岗位要求";
          suggestions.push({
            id: `jd-diff-${exp.id}-${bIdx}`,
            targetExpId: exp.id,
            targetExpTitle: exp.title,
            bulletIndex: bIdx,
            original: bullet,
            improved: polished.improved,
            reason: `对齐 JD 中「${targetKw}」要求：${polished.reason}`,
            sourceTag: `JD 关键词对齐 · ${targetKw}`,
            adopted: false,
          });
        }
      }
    });
  });

  const jdSnippet = jdText.trim().slice(0, 24);
  const companySuffix = companyProfile
    ? `结合「${companyProfile.name}」看重的“${companyProfile.cultureKeywords.slice(0, 2).join(" / ")}”调性，`
    : "";
  return {
    matchScore,
    matchedKeywords,
    missingKeywords,
    summary:
      matchScore >= 80
        ? `很扎实！${companySuffix}你的简历已覆盖 ${matchedKeywords.length} 项核心要求，微调下方 ${suggestions.length} 处量化细节后即可稳稳通过初筛。`
        : `${companySuffix}你有非常好的校园实践底子（已命中 ${matchedKeywords.length} 项关键词），只需把“做过什么”升级成贴合该 JD（${jdSnippet}…）的专业表达与结果数据，匹配度就能快速跃升到 85%+！`,
    suggestions,
  };
}

/** Dynamic Demo Engine for Step 3: Tailored Interview Prep */
export function demoGeneratePrepQuestions(
  resume: ResumeData,
  trackId: TrackId,
  round: number,
  companyProfile?: CompanyProfile | null
): PrepQuestion[] {
  const mainExp = resume.experiences[0]?.title || "你的核心校园项目";
  const secondExp = resume.experiences[1]?.title || "你的校园实践经历";

  const trackSpecific: Record<TrackId, PrepQuestion[]> = {
    tech: [
      {
        id: `prep-t-1-r${round}`,
        category: "resume_probe",
        question:
          round === 1
            ? `请介绍一下「${mainExp}」中你最满意的一个模块，以及为什么这样设计组件结构？`
            : `【第 ${round} 轮进阶深挖】在「${mainExp}」里，如果商品/数据量暴增到 10 万条，你现在的前端架构会遇到什么瓶颈？怎么改造？`,
        whyAsked: "简历第一段项目几乎 100% 会被追问，用来验证是不是你自己亲手写的、有没有工程化思考。",
        starOutline: {
          s: `说明「${mainExp}」的业务场景和团队分工（你在前端负责哪一块）。`,
          t: "指出当时最核心的挑战：比如页面复用率低、状态同步混乱或加载慢。",
          a: "讲清楚你用了 React 哪些特性（如自定义 Hook、组件抽离、懒加载/防抖），以及为什么选它。",
          r: "给一个可感知的结果：减少重复代码、首屏速度从几秒降到几秒、或联调返工减少。",
        },
        tip: "别一上来就背代码细节，先用 30 秒讲清“项目背景 + 你的角色”，再切入技术亮点，面试官会觉得你逻辑特别清晰。",
        mastered: false,
      },
      {
        id: `prep-t-2-r${round}`,
        category: "resume_probe",
        question: `你简历中提到了页面加载性能优化，具体是怎么发现慢在哪里的？优化前后数据怎么测的？`,
        whyAsked: "面试官特别看重“用工具定位问题”而非盲目套用网上方案，这是区分背答案和真实践的分水岭。",
        starOutline: {
          s: "打开列表页时发现图片加载慢、出现白屏或布局抖动。",
          t: "需要在不改动后端存储的前提下，把首屏体验优化到 1.5 秒以内。",
          a: "用 Chrome DevTools Network / Lighthouse 排查，发现单张原图过大且同时请求，于是做懒加载 + WebP + 骨架屏。",
          r: "展示优化前后对比（如首屏 LCP / 加载耗时明显下降），体现数据闭环意识。",
        },
        tip: "即使当时没留完整截图，也可以坦诚说“当时通过浏览器 Network 面板观察加载耗时变化”，真诚比编造复杂数据更加分。",
        mastered: false,
      },
      {
        id: `prep-t-3-r${round}`,
        category: "role_core",
        question: "在实际开发中，你如何和后端同学高效联调接口？遇到字段变更或接口报错怎么处理？",
        whyAsked: "校招实习生进组后最高频的日常就是前后端联调，考察工程协作习惯与边界意识。",
        starOutline: {
          s: "多人协作开发时，前后端进度往往不同步。",
          t: "减少口头反复确认、避免上线前集中踩坑。",
          a: "开发前先对齐接口文档（路径、字段类型、状态码），前端用 Mock 数据先行开发，并封装统一请求拦截处理错误码。",
          r: "联调一次通过率高，双方返工成本显著下降。",
        },
        tip: "提到“先约定契约 + Mock 并行 + 统一错误兜底”，会让面试官眼前一亮，觉得你已经具备实习生即战力。",
        mastered: false,
      },
      {
        id: `prep-t-4-r${round}`,
        category: "behavioral",
        question: `在「${secondExp}」或团队项目里，有没有遇到过意见不合或临时改需求的情况？你怎么解决的？`,
        whyAsked: "考察情绪稳定性与合作心态，团队更愿意带一个沟通顺畅、遇事不慌的新人。",
        starOutline: {
          s: "简述一次真实的协作小分歧（如排版风格、接口方案或截止时间紧张）。",
          t: "在保证按时交付的前提下达成共识。",
          a: "先倾听对方顾虑，再用一个小 Demo 或对比优缺点客观讨论，而不是硬争对错。",
          r: "最终顺利落地，还沉淀了下次合作更顺畅的默契。",
        },
        tip: "切忌吐槽队友！把重点放在“我是如何推动问题解决的”，展现你的成熟与大局观。",
        mastered: false,
      },
    ],
    product: [
      {
        id: `prep-p-1-r${round}`,
        category: "resume_probe",
        question:
          round === 1
            ? `在「${mainExp}」中，你是怎么判断学生真的需要这个功能，而不是一个“伪需求”的？`
            : `【第 ${round} 轮进阶深挖】如果现在要把「${mainExp}」推向全校甚至商业化，你认为最大的留存瓶颈是什么？怎么破局？`,
        whyAsked: "产品经理面试第一灵魂拷问：验证你是“拍脑袋想点子”还是“基于用户调研与痛点推导”。",
        starOutline: {
          s: "期末周观察到身边同学普遍面临几十页 PPT 抓不住重点的焦虑。",
          t: "验证高频刚需场景，避免做出没人用的炫技功能。",
          a: "先做问卷定量摸底 + 12 人深度访谈，对比直接用通用聊天工具的痛点（上传繁琐、缺少考点结构）。",
          r: "锁定最核心的 3 步闭环，上线后真实试用留存印证了需求成立。",
        },
        tip: "讲清“为什么现有替代方案（比如直接问通用大模型）没完全解决痛点”，你的产品思维立刻立住！",
        mastered: false,
      },
      {
        id: `prep-p-2-r${round}`,
        category: "resume_probe",
        question: "你协调技术同学把项目做出来的过程中，遇到过需求被研发说“做不了”或排期不够吗？",
        whyAsked: "考察跨团队沟通与 MVP 优先级取舍能力，这是实习产品每天都会遇到的真实场景。",
        starOutline: {
          s: "比赛或上线节点临近，原本规划了 6 个功能，研发评估工期来不及。",
          t: "确保核心体验如期上线，不牺牲主流程质量。",
          a: "用重要性/成本矩阵砍掉非核心功能（如复杂社区），先保“上传→总结→测验”主链路，并与研发对齐每日进度。",
          r: "提前 3 天跑通 MVP 并留出测试时间，团队合作非常愉快。",
        },
        tip: "大胆展示你“敢做减法”的决断力，好产品经理不是什么都要，而是知道先保什么。",
        mastered: false,
      },
      {
        id: `prep-p-3-r${round}`,
        category: "role_core",
        question: "如果让你为这个 AI 产品定义 3 个最核心的衡量指标（北极星指标与辅助指标），你会怎么选？",
        whyAsked: "考察数据敏感度与业务闭环理解，避免只谈“用户数”这种虚荣指标。",
        starOutline: {
          s: "AI 工具常见痛点是“尝鲜一次就走”。",
          t: "选出既能反映用户获得感、又能指导迭代的指标。",
          a: "北极星选“每周完成有效总结并复用的活跃用户数”；辅助看首次生成成功率与 7 日留存率。",
          r: "一旦某环节掉队（如上传后流失），就能迅速定位是速度慢还是生成质量不够精准。",
        },
        tip: "记住黄金公式：核心价值交付动作 + 留存复访，一讲出来就很专业。",
        mastered: false,
      },
      {
        id: `prep-p-4-r${round}`,
        category: "behavioral",
        question: "你平时最喜欢哪一款 AI 产品？如果让你给它提一个改进建议，你会改哪里？",
        whyAsked: "考察日常产品积累与结构化拆解习惯，属于高频送分题。",
        starOutline: {
          s: "选一款你真的天天在用的 AI 产品，说出它的核心定位。",
          t: "先夸一个最打动你的细节设计，再切入一个具体使用场景的小遗憾。",
          a: "给出轻量化、低开发成本的优化方案，并说明预期能提升什么指标。",
          r: "同时反思这个改动可能带来的副作用（如界面变复杂），展现全面思考。",
        },
        tip: "提前准备好 1 款自己真用熟的产品，结合真实体验聊，语气会非常自然松弛。",
        mastered: false,
      },
    ],
    marketing: [
      {
        id: `prep-m-1-r${round}`,
        category: "resume_probe",
        question:
          round === 1
            ? `在「${mainExp}」拉赞助的过程中，你是怎么说服品牌方愿意给学生团队投钱的？`
            : `【第 ${round} 轮进阶深挖】假如你是品牌方市场总监，复盘完这场校园赞助，你如何评估这次投入的 ROI 值不值？`,
        whyAsked: "考察你有没有站在对方利益视角（换位思考 + 商业价值包装）去谈判，而不是靠“求支持”。",
        starOutline: {
          s: "校园活动预算有限，需要吸引校外茶饮/数码品牌赞助。",
          t: "让品牌方看到清晰的曝光与拉新回报。",
          a: "按精准人群画像定制分级权益包（主舞台露出、试饮转化券、社媒二次传播），针对不同品牌痛点定制话术。",
          r: "成功签约 4 家品牌，筹得赞助超额完成，并给合作方输出了活动结案报告。",
        },
        tip: "强调“结案报告与转化追踪”，这能让你瞬间从普通学生会外联脱颖而出！",
        mastered: false,
      },
      {
        id: `prep-m-2-r${round}`,
        category: "resume_probe",
        question: `你运营的「${secondExp}」里，哪篇爆款效果最好？你复盘过它为什么能火吗？`,
        whyAsked: "考察内容网感背后是否有可复制的方法论，而不是纯靠运气。",
        starOutline: {
          s: "前期几篇笔记数据平平，开始系统拆解同领域高赞内容。",
          t: "提升封面点击率与完播/收藏转化。",
          a: "从选题痛点（开学/期末强情绪共鸣）、首图对比感、前 3 秒钩子和评论区互动引导做 A/B 测试。",
          r: "单篇互动率显著跃升，并把这套模板复用到后续内容，实现稳定涨粉。",
        },
        tip: "哪怕粉丝不是十万级也没关系！面试官看重的是你“做实验 → 看数据 → 总结规律”的增长思维。",
        mastered: false,
      },
      {
        id: `prep-m-3-r${round}`,
        category: "role_core",
        question: "如果给你 5 万元预算，面向全国高校推一款新品饮料，你会怎么分配预算和设计传播节奏？",
        whyAsked: "经典市场场景题，考察整合营销框架与预算花在刀刃上的意识。",
        starOutline: {
          s: "明确目标（先打穿核心种子高校，而非撒胡椒面）。",
          t: "兼顾线下体验转化与线上社媒裂变。",
          a: "预算拆解：40% 线下快闪试饮与打卡物料、40% 校园 KOC/小红书种草、15% 裂变福利、5% 机动；节奏分预热-引爆-长尾三阶段。",
          r: "明确每笔钱对应的验收指标（试饮人数、UGC 发帖量、扫码领券核销率）。",
        },
        tip: "分“目标 → 人群 → 渠道与预算占比 → 节奏 → 指标验收”五步作答，结构满分且不易紧张。",
        mastered: false,
      },
      {
        id: `prep-m-4-r${round}`,
        category: "behavioral",
        question: "如果一场线下校园活动当天突然下大雨，现场人流量大减，你会怎么应急处理？",
        whyAsked: "考察管培生最看重的抗压心态、临场应变和结果导向。",
        starOutline: {
          s: "突发天气属于不可控风险，第一时间稳住团队情绪。",
          t: "保安全、保品牌方核心曝光、尽量挽回互动转化。",
          a: "迅速启动备选方案：转移至室内连廊/宿舍楼下派发 + 把现场抽奖同步转线上社群直播互动，主动与品牌方同步补救方案。",
          r: "将损失降到最低，并把这次应急沉淀进团队活动 SOP。",
        },
        tip: "先说“稳心态保安全”，再说“线上线下联动补救 + 主动同步合作方”，极显靠谱。",
        mastered: false,
      },
    ],
    design: [
      {
        id: `prep-d-1-r${round}`,
        category: "resume_probe",
        question:
          round === 1
            ? `请带我走一遍「${mainExp}」的设计推导过程：你做改版时，哪一个设计决策是你最骄傲的？`
            : `【第 ${round} 轮进阶深挖】在「${mainExp}」里，如果业务方要求在首页塞入 3 个商业广告位，你会怎么在商业诉求和适老易用性之间做平衡？`,
        whyAsked: "设计面试最怕只讲“我觉得这样好看”，面试官想听你如何从用户问题推导出界面方案。",
        starOutline: {
          s: "交代旧版挂号流程中老年人卡壳的真实观察（字小、层级深、术语看不懂）。",
          t: "降低认知负荷，让长辈不靠子女也能独立完成挂号。",
          a: "展示关键决策：精简流程步数、用直观科室图标+大字高对比度卡片、去掉干扰项并做 Figma 组件规范。",
          r: "通过小规模可用性测试验证，长辈完成挂号耗时明显缩短且报错减少。",
        },
        tip: "多用“因为用户在这里遇到了 X 问题，所以我做了 Y 调整，验证后带来了 Z 改善”的句式。",
        mastered: false,
      },
      {
        id: `prep-d-2-r${round}`,
        category: "resume_probe",
        question: "你在做项目时怎么搭建和维护 Figma 组件库？和前端开发对接还原时遇到过哪些问题？",
        whyAsked: "验证你是否具备团队协作的设计工程化意识，能和研发顺畅配合落地。",
        starOutline: {
          s: "多页面迭代时，颜色、间距和按钮状态容易不统一。",
          t: "提升改稿效率，减少研发还原偏差。",
          a: "使用 Figma Auto Layout 与 Variables 抽离基础色板、字号与通用组件，标注清晰的交互状态（悬停/禁用/空态/报错态）。",
          r: "设计走查时用截图对照表温和沟通优先级，既守住视觉底线又尊重研发排期。",
        },
        tip: "提到“异常态与空状态设计”和“温和沟通走查优先级”，研发和设计主管都会特别喜欢你！",
        mastered: false,
      },
      {
        id: `prep-d-3-r${round}`,
        category: "role_core",
        question: "当你觉得一个设计方案非常美观，但用户测试或数据反馈不好时，你会怎么处理？",
        whyAsked: "考察设计师的同理心与客观心态，避免陷入“自我陶醉式设计”。",
        starOutline: {
          s: "区分“视觉审美偏好”与“任务完成效率障碍”。",
          t: "找出导致数据或反馈不佳的真正根因。",
          a: "回看用户操作卡点，保留美学质感的同时修正信息层级与引导文案，做 2 版小范围对比验证。",
          r: "在好用与好看之间找到更优平衡点，让设计真正服务于人。",
        },
        tip: "态度坦诚开放：“设计是解决问题，不是艺术自嗨，用户反馈是最好的镜子。”",
        mastered: false,
      },
      {
        id: `prep-d-4-r${round}`,
        category: "behavioral",
        question: "平时你是怎么积累设计灵感、提升审美的？能举一个最近让你印象深刻的交互细节吗？",
        whyAsked: "考察设计师的自驱力与观察敏锐度。",
        starOutline: {
          s: "分享你日常拆解优秀 App 交互、逛设计社区或记录生活观察的习惯。",
          t: "举一个具体的微交互案例（比如某个温柔的加载动效、减压的表单提示）。",
          a: "拆解它为什么让人舒服：减少了等待焦虑还是降低了误操作成本。",
          r: "说明你如何把这种“情绪关怀”迁移到了自己的校园作品中。",
        },
        tip: "讲一个你真心喜欢的微小细节，眼神发光的分享最能打动面试官。",
        mastered: false,
      },
    ],
  };

  const baseList = trackSpecific[trackId];

  if (!companyProfile) {
    return baseList;
  }

  const productName = companyProfile.flagshipProducts[0] || `${companyProfile.name}核心产品`;
  const culturePair = companyProfile.cultureKeywords.slice(0, 2).join("、") || "务实自驱";
  const companyQuestions: PrepQuestion[] = [
    {
      id: `prep-company-1-r${round}`,
      category: "company_fit",
      question:
        companyProfile.sampleCompanyQuestions[0] ||
        `你平时了解或体验过我们「${companyProfile.name}」的「${productName}」吗？结合你应聘的岗位，最想优化哪一个细节？`,
      whyAsked: `「${companyProfile.name}」面试高频必考题，直接区分“海投广撒网”和“真正研究过我们业务”的候选人。`,
      starOutline: {
        s: `先真诚说明你了解「${companyProfile.name}」的核心业务（${companyProfile.coreBusiness.slice(0, 42)}…）并体验过「${productName}」。`,
        t: "先夸 1 个你真心认可的细节，再切入 1 个具体场景的小改进点（避免一上来就全盘否定）。",
        a: `结合你在「${mainExp}」中积累的实战方法论，给出一个轻量化、能落地的优化思路。`,
        r: `收尾呼应「${companyProfile.name}」看重的「${culturePair}」价值观，说明你为什么真心想加入团队。`,
      },
      tip: companyProfile.watchouts[0] || "聊目标公司产品时坚持「先肯定亮点 → 再给温和具体的优化建议」，最容易赢得面试官好感！",
      mastered: false,
    },
    {
      id: `prep-company-2-r${round}`,
      category: "company_fit",
      question:
        companyProfile.sampleCompanyQuestions[1] ||
        `为什么想选择「${companyProfile.name}」而不是同类竞品？你觉得自己哪一点最契合我们「${culturePair}」的团队文化？`,
      whyAsked: "考察你的求职动机真诚度与团队文化匹配度，这是决定终面是否发 Offer 的关键加分项。",
      starOutline: {
        s: `点出「${companyProfile.name}」在「${companyProfile.industry}」里最吸引你的地方。`,
        t: "把“公司特质”和你自己的“校园实践特点”精准连线，而不是空喊口号。",
        a: `举一个你在「${mainExp}」或「${secondExp}」里体现「${culturePair}」的真实小故事。`,
        r: "表达你入职实习后希望快速上手并持续贡献价值的诚意。",
      },
      tip: companyProfile.watchouts[1] || "把“为什么选你们公司”拆成「行业业务认同 + 个人经历匹配 + 成长期待」三句，自然不拍马屁。",
      mastered: false,
    },
  ];

  return [...companyQuestions, ...baseList];
}

/** Dynamic Demo Engine for Step 4: Multi-turn Mock Interview + Lifeline */
export function demoInterviewTurn(params: {
  trackId: TrackId;
  persona: InterviewerPersona;
  resume: ResumeData;
  prepQuestions: PrepQuestion[];
  messages: InterviewMessage[];
  round: number;
  requestLifeline?: boolean;
  companyProfile?: CompanyProfile | null;
}): {
  reply: string;
  isComplete: boolean;
  lifelineHint?: string;
} {
  const {
    trackId,
    persona,
    resume,
    prepQuestions,
    messages,
    round,
    requestLifeline,
    companyProfile,
  } = params;
  const candidateTurns = messages.filter((m) => m.role === "candidate");
  const turnCount = candidateTurns.length;
  const studentName = resume.name || "同学";
  const mainExp = resume.experiences[0]?.title || "你的核心项目";
  const companyName = companyProfile?.name || "";
  const companyProduct = companyProfile?.flagshipProducts[0] || "";
  const companyCulture = companyProfile?.cultureKeywords.slice(0, 2).join("、") || "";

  // Lifeline hint based on the latest interviewer question
  if (requestLifeline) {
    const activeQ = prepQuestions[Math.min(turnCount, prepQuestions.length - 1)];
    const companyTipLine = companyName
      ? `\n💡 顺手呼应「${companyName}」调性：可自然带入“${companyCulture || "业务落地"}”或结合「${companyProduct || companyName}」来聊！`
      : "";
    if (activeQ) {
      return {
        reply: "",
        isComplete: false,
        lifelineHint: `别慌，照着这 3 步自然说就行：\n① 先定背景：${activeQ.starOutline.s}\n② 讲你的动作：${activeQ.starOutline.a}\n③ 收尾亮结果：${activeQ.starOutline.r}${companyTipLine}`,
      };
    }
    return {
      reply: "",
      isComplete: false,
      lifelineHint: `放松深呼吸，试试「总-分-总」三步法：\n① 一句话先给结论，表明你的核心观点；\n② 结合「${mainExp}」里你亲手做的一件小事举例；\n③ 最后总结这件事带给你的收获或可量化变化。${companyTipLine}`,
    };
  }

  const shortExp =
    mainExp.replace(/（.*?）/g, "").replace(/\(.*?\)/g, "").trim() || mainExp;

  const companyIntroPhrase = companyName
    ? `我是${companyName}的面试官，欢迎来面我们的${resume.targetRole}。`
    : "";

  const personaOpening: Record<InterviewerPersona, string> = {
    gentle: companyName
      ? `嗨，${studentName}你好呀，先不用紧张。${companyIntroPhrase}\n\n咱们今天就是一次轻松的聊天，我刚仔细看了看你的简历，你在${shortExp}这块做得挺扎实的。\n\n要不先用一分钟左右介绍一下自己，顺便聊聊为什么想来我们${companyName}试试呀？`
      : `嗨，${studentName}你好呀，先不用紧张。\n\n咱们今天就是一次轻松的模拟聊天，我刚仔细看了看你的简历，你在${shortExp}这块做得挺扎实的。\n\n要不先用一分钟左右，简单介绍一下自己，顺便聊聊为什么想来试试${resume.targetRole}呀？`,
    strict: companyName
      ? `${studentName}你好，我是${companyName}业务团队的面试官，咱们直接进入第 ${round} 轮面试吧。\n\n简历我已经看过了，待会儿我会结合我们${companyProduct || "核心业务"}的场景多追问几句细节，不用慌，把你真实做过的讲清楚就行。\n\n先请精炼做个自我介绍，重点说说你和我们岗位最匹配的两段经历。`
      : `${studentName}你好，那咱们就直接进入第 ${round} 轮模拟面试吧。\n\n简历我已经看过了，待会儿我会顺着你的项目细节多追问几句，不用慌，把你真实做过的讲清楚就行。\n\n先请精炼做个自我介绍，重点说说你和${resume.targetRole}最匹配的两段经历。`,
    hr: companyName
      ? `哈喽 ${studentName}，很高兴见到你！我是${companyName}校招团队的 HR，别拘束哈。\n\n咱们就像平时聊天一样，放轻松就好。\n\n你先简单介绍一下自己，顺便跟我聊聊，是什么吸引你投递我们${companyName}的呀？`
      : `哈喽 ${studentName}，很高兴见到你！别拘束哈。\n\n咱们就像平时聊天一样，放轻松就好。\n\n你先简单介绍一下自己，顺便跟我分享一件大学期间让你最有成就感的小事吧？`,
  };

  if (turnCount === 0) {
    return { reply: personaOpening[persona], isComplete: false };
  }

  const lastAnswer = candidateTurns[candidateTurns.length - 1]?.content || "";
  const isShort = lastAnswer.trim().length < 35;
  const mentionsMetric = /\d+%|\d+倍|\d+秒|\d+人|\d+万|\d+个/.test(lastAnswer);

  // Max 4 candidate turns for a brisk, complete showcase loop (1 intro + 3 core Qs)
  if (turnCount >= 4) {
    const closingByPersona: Record<InterviewerPersona, string> = {
      gentle: `嗯，这段收尾特别稳！\n\n${studentName}，听得出来你对自己的经历和我们${companyName || "岗位"}都是真用心思考过的，整个过程越聊越自然了。\n\n那咱们这轮模拟面试就先到这里啦，点下面生成复盘报告，一起看看你的闪光点吧。`,
      strict: `好，今天的四轮核心深挖就先到这里。\n\n整体看下来你是有不错实践底子的，不过结合${companyName || "业务"}场景来看，还有一两处数据细节可以再磨一磨。\n\n点下面先看看复盘报告，把刚才聊出的干货顺手回写到简历里。`,
      hr: `跟你聊得特别愉快，${studentName}！\n\n能很明显感受到你的真诚和成长冲劲，这点在我们${companyName || "校招"}里真的特别加分。\n\n咱们这轮面试就顺利结束啦，快点下面看看你的专属信心成长报告吧！`,
    };
    return { reply: closingByPersona[persona], isComplete: true };
  }

  // Pick resume-probe question for turn 1, and company-specific question for turn 2 if available
  const resumeProbes = prepQuestions.filter((q) => q.category !== "company_fit");
  const nextPrep = resumeProbes[Math.min(turnCount - 1, resumeProbes.length - 1)];
  const nextQuestionText = nextPrep
    ? nextPrep.question
    : `对了，你在${shortExp}里遇到过最头疼的一个小难题是什么？当时你是怎么一步步解决的？`;

  let reaction = "";
  if (persona === "gentle") {
    reaction = isShort
      ? "嗯嗯，开头说得挺利落的。为了让我更了解你的亮点，咱们顺着往深一点聊哈。"
      : mentionsMetric
        ? "哇，你刚刚主动带出了具体的数据结果，这点特别加分，听起来特别扎实。"
        : "嗯，听下来特别真诚，思路也挺清楚的。待会儿如果能顺手带一点小细节或变化数据，就更出彩了。";
  } else if (persona === "strict") {
    reaction = isShort
      ? "好，方向明白了，不过刚才偏概括了一点，真实面试里通常会继续追问你具体动了哪些手。"
      : mentionsMetric
        ? "有量化结果很好，但我更想确认一下背后的归因，也就是这里面哪些是你自己推动的关键动作。"
        : "过程听清了，不过还缺一点可验证的效果衡量。下一问咱们试着把动作和结果讲具体一点。";
  } else {
    reaction = isShort
      ? "哈哈，听出来你是个挺务实的同学。那咱们接着往下聊得稍微展开一点。"
      : "我挺喜欢你这个聊天状态的，能感觉出来你是真在项目里投入过心思的。";
  }

  // On turn 2, ask a dedicated company business/product question when companyProfile exists!
  if (turnCount === 2 && companyProfile) {
    const companyQ =
      companyProfile.sampleCompanyQuestions[0] ||
      `对了，你平时体验过我们${companyProfile.name}的${companyProduct || "核心业务"}吗？站在大学生用户视角，你觉得哪一点做得不错，哪一点还想改一改？`;
    return {
      reply: `${reaction}\n\n对了，聊聊我们${companyProfile.name}这边吧：${companyQ}`,
      isComplete: false,
    };
  }

  // On turn 3, ask a targeted follow-up referencing track & company
  if (turnCount === 3) {
    if (companyProfile && companyProfile.sampleCompanyQuestions[1]) {
      return {
        reply: `${reaction}\n\n那最后一个问题哈：${companyProfile.sampleCompanyQuestions[1]}`,
        isComplete: false,
      };
    }
    const finalProbeByTrack: Record<TrackId, string> = {
      tech: "那最后一个问题哈：假如明天你就来组里实习了，面对一个完全陌生的前端大仓库，第一周你会怎么快速上手、交出第一个代码提交呢？",
      product: "最后一个问题哈：假如这周让你接手一个留存突然掉了百分之十五的校园功能，你第一步会先去查什么？",
      marketing: "最后一个问题哈：假如团队同时塞给你两场很急的校园活动，但人手和预算只够保一场，你会怎么沟通和取舍？",
      design: "最后一个问题哈：如果在评审会上，产品和研发都觉得你的界面太费时间、想直接用默认样式，你会怎么温和又有理有据地争取？",
    };
    return {
      reply: `${reaction}\n\n${finalProbeByTrack[trackId]}`,
      isComplete: false,
    };
  }

  return {
    reply: `${reaction}\n\n顺着这个点，我想接着问问你：${nextQuestionText}`,
    isComplete: false,
  };
}

/** Dynamic Demo Engine for Step 5: Warm Hamburger-Method Review Report */
export function demoGenerateReview(params: {
  round: number;
  persona: InterviewerPersona;
  resume: ResumeData;
  messages: InterviewMessage[];
  trackId: TrackId;
  companyProfile?: CompanyProfile | null;
}): InterviewReview {
  const { round, persona, resume, messages, trackId, companyProfile } = params;
  const candidateMsgs = messages.filter((m) => m.role === "candidate");
  const interviewerMsgs = messages.filter((m) => m.role === "interviewer");

  const avgLen =
    candidateMsgs.length > 0
      ? candidateMsgs.reduce((acc, m) => acc + m.content.trim().length, 0) /
        candidateMsgs.length
      : 45;
  const metricCount = candidateMsgs.filter((m) =>
    /\d+%|\d+倍|\d+秒|\d+人|\d+万|\d+个|\d+/.test(m.content)
  ).length;
  const lifelineCount = candidateMsgs.filter((m) => m.usedLifeline).length;

  // Constructive scoring that rewards round progression & detailed answers
  const roundBonus = Math.min((round - 1) * 7, 16);
  const detailBonus = Math.min(Math.round(avgLen / 12), 14);
  const metricBonus = Math.min(metricCount * 4, 10);

  const matchDim = Math.min(96, 72 + roundBonus + Math.round(detailBonus * 0.5));
  const logicDim = Math.min(95, 68 + roundBonus + detailBonus);
  const depthDim = Math.min(94, 65 + roundBonus + metricBonus + Math.round(detailBonus * 0.5));
  const fluencyDim = Math.min(96, 74 + roundBonus + (lifelineCount > 0 ? 3 : 5));
  const resilienceDim = Math.min(95, 70 + roundBonus + (persona === "strict" ? 6 : 3));

  const overallScore = Math.round(
    (matchDim + logicDim + depthDim + fluencyDim + resilienceDim) / 5
  );
  const confidenceScore = Math.min(98, overallScore + 4);

  const qaReviews = candidateMsgs.slice(0, 4).map((ans, idx) => {
    const qText =
      interviewerMsgs[idx]?.content || `第 ${idx + 1} 轮核心提问`;
    const hasNum = /\d+/.test(ans.content);
    return {
      question: qText.length > 90 ? qText.slice(0, 90) + "…" : qText,
      userAnswer: ans.content,
      highlight:
        ans.content.length > 40
          ? "回答内容具体且真诚，能围绕自己的真实经历展开，没有空泛背诵感。"
          : "切入直接、不绕弯子，基本回应了面试官的核心关注点。",
      suggestion: hasNum
        ? "已有不错的数据意识！下次可以先用一句话“亮结论”，再分“背景-动作-结果”三层展开，听感会更有掌控力。"
        : "可以在结尾顺手补一个“结果变化”（如效率提升、人数覆盖或最终反馈），让面试官立刻记住你的含金量。",
      sampleAnswer:
        idx === 0
          ? `面试官您好，我是${resume.school}${resume.major}的${resume.name}。大学期间我围绕「${resume.targetRole}」积累了完整的校园实战，其中最有代表性的是「${resume.experiences[0]?.title || "核心项目"}」——我负责了核心模块落地并推动关键指标提升。今天特别希望能向团队展示我的思考与执行力。`
          : `在「${resume.experiences[0]?.title || "核心项目"}」里，当时最棘手的问题是初期流程不够顺畅。我先梳理了关键瓶颈，接着分两步落地了针对性改进方案，并主动拉齐队友复盘。最终不仅按时高质量交付，还把这套方法沉淀成了团队可复用的规范。`,
    };
  });

  if (qaReviews.length === 0) {
    qaReviews.push({
      question: `请介绍你在「${resume.experiences[0]?.title || "核心项目"}」中的核心贡献`,
      userAnswer: "（你提前结束了本轮演练，系统已为你生成示范复盘结构）",
      highlight: "迈出模拟练习第一步就已经战胜了 80% 的拖延与焦虑！",
      suggestion: "下次可以尝试用语音或文字完整回答 3-4 轮，系统就能更精准地捕捉你的表达亮点并回写简历。",
      sampleAnswer: `在「${resume.experiences[0]?.title || "核心项目"}」中，我担任${resume.experiences[0]?.role || "核心成员"}，针对核心痛点完成了方案拆解与落地，最终实现了可量化的体验提升。`,
    });
  }

  const trackStrengthHint: Record<TrackId, string> = {
    tech: "具备良好的工程问题排查直觉，讲述项目时不浮夸、很务实",
    product: "对校园真实用户场景有敏锐共情力，能从身边痛点出发做产品思考",
    marketing: "沟通状态自然有亲和力，具备把校园实践转化为商业价值的潜质",
    design: "能够站在用户视角思考体验细节，表达自带沉稳温和的设计感",
  };

  const allCandidateText = candidateMsgs.map((m) => m.content).join(" ");
  const mentionedCompany =
    companyProfile &&
    (allCandidateText.includes(companyProfile.name) ||
      companyProfile.flagshipProducts.some((p) =>
        allCandidateText.includes(p.split(" ")[0])
      ) ||
      companyProfile.cultureKeywords.some((k) => allCandidateText.includes(k)));

  const companyFitScore = companyProfile
    ? Math.min(96, (mentionedCompany ? 84 : 74) + roundBonus)
    : undefined;

  const companyFitNote = companyProfile
    ? mentionedCompany
      ? `你在对答中自然融入了对「${companyProfile.name}」业务与文化调性（${companyProfile.cultureKeywords.slice(0, 2).join(" / ")}）的理解，面试官会明显感觉到你是做足了功课的！下一步可以在反问环节顺手请教团队在「${companyProfile.flagshipProducts[0] || "核心业务"}」上的近期规划，直接锁死好感。`
      : `你的专业表达已经很稳，如果在回答“为什么选择「${companyProfile.name}」”或场景题时，能顺手提一句你体验过「${companyProfile.flagshipProducts[0] || companyProfile.name}」的真实感受，并呼应他们看重的「${companyProfile.cultureKeywords.slice(0, 2).join("、")}」文化，录用把握会立刻再上一个档次！`
    : undefined;

  return {
    round,
    persona,
    completedAt: new Date().toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    overallScore,
    confidenceScore,
    encouragementTitle:
      round === 1
        ? `太棒了，${resume.name}！你已经稳稳迈过了最难的第 1 轮${companyProfile ? `「${companyProfile.name}」` : ""}实战演练`
        : `进步肉眼可见！第 ${round} 轮你的从容度与结构感又上了一个台阶`,
    encouragementBody:
      "模拟面试的意义从来不是“挑刺”，而是把卡壳和紧张提前留在安全区里消化掉。你在这轮里已经展现出真诚的校园实战底子，接下来只需把口头聊出来的亮点顺手回写到简历里，下一轮你会更加游刃有余！",
    strengths: [
      trackStrengthHint[trackId],
      metricCount > 0
        ? `在作答中主动使用了 ${metricCount} 处具体数据或案例佐证，说服力很强`
        : "整体回应真诚自然，没有机械背诵模板的生硬感，容易拉近面试官好感",
      lifelineCount > 0
        ? "懂得在卡壳时借助思路提示稳住节奏，临场自我调节能力很好"
        : "全程独立完成多轮对答，表达连贯度与定力超出平均水平",
    ],
    growthAreas: [
      "结论前置训练：每个复杂回答前先用 1 句话亮出核心观点，再按 1-2-3 展开，能瞬间提升专业感",
      "深挖追问准备：把本次面试中提到的「具体协作方式」和「前后效果对比」提前写进简历，让真面试官顺着你的强项发问",
    ],
    dimensions: [
      { label: "简历匹配度", score: matchDim },
      { label: "逻辑结构感", score: logicDim },
      { label: "专业深挖度", score: depthDim },
      { label: "表达从容度", score: fluencyDim },
      { label: "抗压应变力", score: resilienceDim },
    ],
    qaReviews,
    companyFitScore,
    companyFitNote,
  };
}

/** Dynamic Demo Engine for Step 6: Interview-to-Resume Write-back Diffs */
export function demoGenerateWriteBack(params: {
  resume: ResumeData;
  messages: InterviewMessage[];
  round: number;
  trackId: TrackId;
}): DiffSuggestion[] {
  const { resume, round, trackId } = params;
  const exp0 = resume.experiences[0];
  const exp1 = resume.experiences[1];
  const diffs: DiffSuggestion[] = [];

  const writeBackByTrack: Record<
    TrackId,
    { improved0: string; reason0: string; improved1: string; reason1: string }
  > = {
    tech: {
      improved0:
        "基于 React + TypeScript 独立负责核心交易与检索模块，封装 12 个高复用业务组件与统一 Axios 异常兜底层；面对高并发检索场景落地防抖与分页缓存策略，联调返工率降低 40%。",
      reason0:
        "你在模拟面试 Q2 口头说清了“防抖、分页缓存与异常兜底”的思考，但原简历没写出来！回写进简历后，真面试官会直接顺着你的拿手点提问。",
      improved1:
        "通过 Chrome DevTools Lighthouse 定位大图阻塞瓶颈，落地懒加载、WebP 压缩与骨架屏方案，将首屏可交互耗时（LCP）从 2.8s 降至 1.1s，显著提升校园移动端访问体验。",
      reason1:
        "在 Q3 被追问“怎么排查加载慢”时，补充了具体排查工具（DevTools/Lighthouse）和明确前后耗时，回写后彻底堵住追问漏洞。",
    },
    product: {
      improved0:
        "通过 186 份问卷 + 12 人深度访谈验证期末复习痛点，对比通用大模型明确“课件直传→考点提炼→错题自测”差异化闭环，主导输出 24 页 PRD 并带领研发 4 周交付 MVP。",
      reason0:
        "面试 Q2 中你精准解释了“为什么不做通用聊天而做三步闭环”，这是极强的产品思维亮点，直接回写到简历第一条能大幅提升初筛通过率。",
      improved1:
        "在双创赛排期紧张阶段主导 MVP 优先级取舍，聚焦主流程如期上线并获省赛银奖；通过校园社群冷启动覆盖 640+ 学生用户，核心总结功能 7 日留存达 42%。",
      reason1:
        "你在模拟面试里展示了优秀的“做减法保交付”意识与真实留存数据，回写进简历能让 HR 一眼看到你的项目闭环力。",
    },
    marketing: {
      improved0:
        "基于高校人群画像打造分级赞助权益包，独立完成 20+ 品牌陌拜与商务谈判，成功签约 4 家头部茶饮/3C 品牌获 3.2 万赞助（超额 28%），并输出结案 ROI 复盘报告赢得复投意向。",
      reason0:
        "面试 Q2 里你提到了“站在品牌方视角包装权益包 + 输出结案报告”，这比单纯写“谈下赞助”专业十倍，强烈建议一键回写！",
      improved1:
        "独立孵化小红书校园垂类账号，发布 36 篇图文/短视频种草笔记；通过选题痛点与首图 A/B 测试方法论，将平均封面点击率提升至 11.4%，沉淀可复制的爆款内容模型。",
      reason1:
        "把你在 Q3 复盘的“A/B 测试迭代方法论”显性化写回简历，证明你的内容增长靠方法而非靠运气。",
    },
    design: {
      improved0:
        "实地访谈 8 位老年患者并绘制就医用户旅程图，定位“科室难选、操作深”核心痛点；将挂号主链路从 6 步精简至 3 步，产出 18 页高保真界面并覆盖空态/报错态等完整异常交互。",
      reason0:
        "面试 Q2 中你清晰阐述了“以用户研究驱动路径减法 + 异常态兜底”的推导过程，回写简历后能瞬间把课程作业升级为准专业作品。",
      improved1:
        "遵循 WCAG AA 无障碍规范搭建适老化 Figma 组件库（Auto Layout + Variables），组织 6 位长辈完成可用性测试并持续迭代，挂号任务平均完成耗时缩短 48%。",
      reason1:
        "在 Q3 中你提到了组件化与可用性测试闭环，把这套完整的设计验证数据回写到简历里，下一轮面试会更有底气。",
    },
  };

  const trackPack = writeBackByTrack[trackId];

  if (exp0 && exp0.bullets.length > 0) {
    const orig0 = exp0.bullets[0];
    const improved0 =
      orig0 === trackPack.improved0
        ? `${orig0.replace(/[。.]$/, "")}；并在第 ${round} 轮模拟深挖基础上进一步明确个人主导决策与团队复用文档沉淀。`
        : trackPack.improved0;
    diffs.push({
      id: `wb-r${round}-0`,
      targetExpId: exp0.id,
      targetExpTitle: exp0.title,
      bulletIndex: 0,
      original: orig0,
      improved: improved0,
      reason: trackPack.reason0,
      sourceTag: `来自第 ${round} 轮模拟面试 · Q2 亮点沉淀`,
      adopted: false,
    });
  }

  if (exp0 && exp0.bullets.length > 1) {
    const idx1 = exp0.bullets.length > 2 ? 2 : 1;
    const orig1 = exp0.bullets[idx1];
    const improved1 =
      orig1 === trackPack.improved1
        ? `${orig1.replace(/[。.]$/, "")}；补充完整异常边界处理与可复现验证指标，经第 ${round} 轮面试追问验证无短板。`
        : trackPack.improved1;
    diffs.push({
      id: `wb-r${round}-1`,
      targetExpId: exp0.id,
      targetExpTitle: exp0.title,
      bulletIndex: idx1,
      original: orig1,
      improved: improved1,
      reason: trackPack.reason1,
      sourceTag: `来自第 ${round} 轮模拟面试 · Q3 追问补强`,
      adopted: false,
    });
  } else if (exp1 && exp1.bullets.length > 0) {
    const orig1 = exp1.bullets[0];
    const improved1 =
      orig1 === trackPack.improved1
        ? `${orig1.replace(/[。.]$/, "")}；并补充第 ${round} 轮面试中提炼的协作复盘成果。`
        : trackPack.improved1;
    diffs.push({
      id: `wb-r${round}-1`,
      targetExpId: exp1.id,
      targetExpTitle: exp1.title,
      bulletIndex: 0,
      original: orig1,
      improved: improved1,
      reason: trackPack.reason1,
      sourceTag: `来自第 ${round} 轮模拟面试 · Q3 追问补强`,
      adopted: false,
    });
  }

  return diffs;
}
