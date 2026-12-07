import {
  CompanyProfile,
  InterviewerPersona,
  TrackId,
} from "@/types/offerloop";

export const QUICK_COMPANY_CHIPS: { label: string; name: string }[] = [
  { label: "字节跳动", name: "字节跳动" },
  { label: "腾讯", name: "腾讯" },
  { label: "小红书", name: "小红书" },
  { label: "华为", name: "华为" },
  { label: "美团", name: "美团" },
];

export const TRACK_DEFAULT_COMPANIES: Record<TrackId, CompanyProfile> = {
  tech: {
    name: "星澜智科",
    industry: "互联网平台 · 云协作与智能研发",
    coreBusiness:
      "聚焦面向高校与企业的多人协同文档、低代码研发平台及前端基础设施建设，强调工程效率与极致首屏体验。",
    flagshipProducts: ["星澜协同文档", "星云低代码工作台", "智码前端监控平台"],
    cultureKeywords: ["工程极致", "务实自驱", "数据说话", "开源协作"],
    interviewStyle:
      "偏重真实项目深挖与排查问题思路，喜欢能把技术选型原因和前后性能对比讲透的同学。",
    recommendedPersona: "strict",
    watchouts: [
      "避免只报框架名词却讲不出自己亲手解决过的 bug 或性能瓶颈",
      "聊团队协作时别忽略接口契约、Code Review 与异常兜底意识",
    ],
    sampleCompanyQuestions: [
      "你平时用过类似星澜协同文档这样的在线协作工具吗？如果让你优化大文档滚动卡顿，你会先从哪查？",
      "为什么想来星澜智科做前端实习，而不是直接去纯外包或传统软件团队？",
    ],
    sourceMode: "preset",
  },
  product: {
    name: "云雀智能",
    industry: "AI 原生效率应用 · 教育与办公",
    coreBusiness:
      "打造面向大学生与年轻职场人的 AI 知识整理、智能笔记与多模态复习助手，核心追求高留存与真实场景闭环。",
    flagshipProducts: ["云雀 AI 笔记", "轻学闪卡助手", "智能文献拆解插件"],
    cultureKeywords: ["用户同理心", "快速 MVP 验证", "留存驱动", "AI 场景直觉"],
    interviewStyle:
      "高频考察需求真伪判断、用户访谈洞察以及对 AI 产品幻觉/交互体验的细腻思考。",
    recommendedPersona: "gentle",
    watchouts: [
      "切忌为了套大模型而硬加 AI 功能，要先讲清楚用户原本卡在哪",
      "谈校园项目时一定要区分“拉新曝光”和“用完还想回来的留存价值”",
    ],
    sampleCompanyQuestions: [
      "如果你来负责云雀 AI 笔记的大学生期末复习场景，怎么解决同学“尝鲜生成一次就卸载”的问题？",
      "你觉得我们这类垂直 AI 学习工具，和直接打开通用对话大模型相比，核心护城河应该建在哪里？",
    ],
    sourceMode: "preset",
  },
  marketing: {
    name: "森屿消费",
    industry: "新锐国潮生活消费品牌",
    coreBusiness:
      "主打 Z 世代与高校人群的轻户外生活美学与便携茶饮周边，擅长小红书/B站内容种草与高校快闪整合营销。",
    flagshipProducts: ["森屿冷萃随行杯", "校园轻露营礼盒", "季节限定联名茶包"],
    cultureKeywords: ["年轻化网感", "品效合一", "用户共创", "强执行落地"],
    interviewStyle:
      "非常看重商业敏感度、内容爆款复盘方法论，以及线下活动突发状况的统筹抗压能力。",
    recommendedPersona: "hr",
    watchouts: [
      "避免只谈“创意很有趣”却不提预算拆解、转化路径和活动结案 ROI",
      "回答品牌认知题前，先具体举一个你观察过的年轻消费品破圈案例",
    ],
    sampleCompanyQuestions: [
      "如果森屿消费今年秋季要进驻你们学校做一场新品快闪，你觉得最容易引爆小红书打卡的钩子是什么？",
      "你为什么对新锐消费品牌的市场管培生感兴趣？你觉得自己哪一点最契合森屿的年轻化调性？",
    ],
    sourceMode: "preset",
  },
  design: {
    name: "素白交互",
    industry: "数字体验设计中心 · 医疗与民生服务",
    coreBusiness:
      "专注温润克制的数字产品体验重构、无障碍与适老化界面体系搭建，以及跨端 Design System 咨询落地。",
    flagshipProducts: ["素白无障碍组件库", "暖医挂号体验重构方案", "城市公共服务视觉规范"],
    cultureKeywords: ["人文温度", "克制审美", "可用性实证", "设计工程协同"],
    interviewStyle:
      "不只看界面好不好看，更追问每个字号、色彩和交互路径背后的用户研究依据与可用性验证。",
    recommendedPersona: "gentle",
    watchouts: [
      "不要只说“我觉得这样更高级”，要用用户痛点和测试反馈支撑设计决策",
      "别漏掉空状态、加载态、报错态等真实开发中最容易返工的细节",
    ],
    sampleCompanyQuestions: [
      "素白交互特别看重“有温度的克制设计”，你在自己的作品里有哪些细节是为了缓解用户焦虑而做的？",
      "如果业务方坚持在极简页面里增加很醒目的营销弹窗，作为设计师你会怎么平衡体验与业务诉求？",
    ],
    sourceMode: "preset",
  },
};

const KNOWN_COMPANIES: { aliases: string[]; profile: Omit<CompanyProfile, "sourceMode"> }[] = [
  {
    aliases: ["字节", "字节跳动", "bytedance", "抖音", "飞书", "豆包"],
    profile: {
      name: "字节跳动",
      industry: "全球化互联网 · 内容生态、AI 与协同办公",
      coreBusiness:
        "围绕抖音/TikTok 内容推荐、豆包大模型 AI 应用、飞书企业协作与火山引擎云服务构建高频迭代的产品矩阵。",
      flagshipProducts: ["抖音 / TikTok", "豆包 AI", "飞书", "剪映"],
      cultureKeywords: ["务实敢为", "始终创业", "数据驱动", "坦诚清晰"],
      interviewStyle:
        "节奏快、直奔核心细节，高频追问数据归因、边界场景与你在高压变化下的自驱推进力。",
      recommendedPersona: "strict",
      watchouts: [
        "回答尽量“结论先行”，避免铺垫太久找不到重点",
        "被连续追问细节时不要慌，坦诚区分“已验证的事实”和“我的合理假设”",
      ],
      sampleCompanyQuestions: [
        "你平时常用字节旗下的哪款产品（比如抖音、飞书或豆包）？如果让你改一个小细节，你会动哪里、怎么验证改得好？",
        "字节特别强调“务实敢为”和“数据驱动”，能举一个你校园经历里用事实推翻直觉的例子吗？",
      ],
    },
  },
  {
    aliases: ["腾讯", "tencent", "微信", "wechat", "ieg", "wxg", "csig"],
    profile: {
      name: "腾讯",
      industry: "社交生态 · 数字内容与产业互联网",
      coreBusiness:
        "以微信/QQ 社交连接与游戏数字内容为底座，叠加腾讯云、混元大模型与元宝等 AI 助手，极度重视产品打磨与用户价值。",
      flagshipProducts: ["微信 / 微信小程序", "腾讯会议", "腾讯文档", "腾讯元宝"],
      cultureKeywords: ["用户为本", "科技向善", "尊重细节", "长期主义"],
      interviewStyle:
        "温和但极其讲究基本功与产品同理心，喜欢刨根问底考察你对用户体验细节和底层原理的真实理解。",
      recommendedPersona: "gentle",
      watchouts: [
        "忌浮夸包装，腾讯面试官非常欣赏踏实真诚、能讲清细微体验权衡的候选人",
        "谈“为什么选腾讯”时，结合具体产品体验与“用户价值”比泛泛夸大厂更有说服力",
      ],
      sampleCompanyQuestions: [
        "微信和腾讯会议里有很多非常克制的设计细节，你印象最深的一个细节是什么？它为什么打动了你？",
        "如果一个改动短期能拉高 10% 点击率但会轻微打扰用户，放在腾讯“用户为本”的语境下你会怎么选？",
      ],
    },
  },
  {
    aliases: ["小红书", "xiaohongshu", "rednote"],
    profile: {
      name: "小红书",
      industry: "生活方式社区 · 搜索与内容电商",
      coreBusiness:
        "以真实 UGC 生活分享社区为核心，逐步演进为年轻人的“国民生活搜索引擎”与买手种草电商生态。",
      flagshipProducts: ["小红书 App", "小红书搜索", "买手电商与种草生态"],
      cultureKeywords: ["真实有用", "社区温度", "用户洞察", "务实敏捷"],
      interviewStyle:
        "极度看重你对真实社区生态、创作者心理和年轻人生活方式的敏感度，同时关注业务落地闭环。",
      recommendedPersona: "hr",
      watchouts: [
        "聊小红书时切忌只把它当“带货平台”，要体现对“普通人真诚分享氛围”的保护意识",
        "最好提前准备 1-2 个你在小红书搜索或发笔记时的真实体感故事",
      ],
      sampleCompanyQuestions: [
        "你平时会用小红书搜什么？你觉得小红书的搜索体验和传统搜索引擎最大的区别在哪里？",
        "如果要吸引更多高校理工科或新生代大学生在小红书持续发帖，你会怎么设计冷启动激励？",
      ],
    },
  },
  {
    aliases: ["华为", "huawei", "鸿蒙", "harmony"],
    profile: {
      name: "华为",
      industry: "ICT 基础设施 · 智能终端、云计算与鸿蒙生态",
      coreBusiness:
        "深耕通信网络、智能终端、鸿蒙操作系统、华为云与智能汽车解决方案，高度重视硬核技术底座与执行韧性。",
      flagshipProducts: ["HarmonyOS 鸿蒙生态", "华为云", "智能终端与车 BU"],
      cultureKeywords: ["以客户为中心", "以奋斗者为本", "攻坚韧性", "扎实底层"],
      interviewStyle:
        "技术/业务基本功要求扎实，且非常重视抗压能力、责任心、团队大局观和长期投入意愿。",
      recommendedPersona: "strict",
      watchouts: [
        "谈项目遇到困难时，重点展现你迎难而上、啃硬骨头的坚持过程，切忌轻言放弃",
        "注意回答的条理性与可靠性，展现你能扛事、重交付的靠谱气质",
      ],
      sampleCompanyQuestions: [
        "在你的校园经历中，有没有哪一次项目进度极其紧张或者技术卡死了，最后你是怎么顶住压力把结果交付出来的？",
        "华为非常看重“以客户为中心”和扎实的工程素养，你怎么理解这两个词在你应聘岗位上的落地？",
      ],
    },
  },
  {
    aliases: ["美团", "meituan", "大众点评"],
    profile: {
      name: "美团",
      industry: "本地生活服务 · 即时零售与到店生态",
      coreBusiness:
        "连接亿级消费者、数百万本地商家与即时配送网络，以精细化运营、高效履约和扎实的商业基本功著称。",
      flagshipProducts: ["美团外卖", "美团闪购", "大众点评", "无人机/自动配送"],
      cultureKeywords: ["帮大家吃得更好", "追求卓越", "苦练基本功", "逻辑严密"],
      interviewStyle:
        "非常欣赏结构化拆解能力与接地气的业务思考，喜欢用真实本地生活场景做深度追问。",
      recommendedPersona: "strict",
      watchouts: [
        "回答场景题时记得同时照顾“消费者、商家、骑手/履约”多边角色，不要只看单一视角",
        "美团特别认可“把简单事情做到极致”的务实风格，忌空谈宏大概念",
      ],
      sampleCompanyQuestions: [
        "你平时在学校点外卖或用大众点评时，有没有发现某个很想吐槽的小痛点？如果由你负责优化怎么拆解？",
        "美团一直强调“苦练基本功”和极致效率，你在校园实践里有没有做过类似精细化提效的尝试？",
      ],
    },
  },
  {
    aliases: ["阿里", "阿里巴巴", "淘天", "淘宝", "阿里云", "钉钉", "通义"],
    profile: {
      name: "阿里巴巴",
      industry: "电商平台 · 云计算与 AI 大模型",
      coreBusiness:
        "以淘天电商生态与阿里云/通义大模型为双核心引擎，强调商业闭环、平台治理与大规模高并发技术沉淀。",
      flagshipProducts: ["淘宝 / 天猫", "阿里云", "通义千问", "钉钉 / 夸克"],
      cultureKeywords: ["客户第一", "拥抱变化", "拿结果说话", "皮实自省"],
      interviewStyle:
        "注重你的综合潜质、复盘自省深度以及在变化中主动拿结果的能力，常会追问“如果重来一次你会怎么改”。",
      recommendedPersona: "strict",
      watchouts: [
        "一定要准备好“一次失败或走弯路的经历 + 深刻复盘”，阿里非常看重自省和成长弹性",
        "展现你拥抱变化、不设限的开放心态",
      ],
      sampleCompanyQuestions: [
        "在你做过的校园项目里，有没有哪次结果没达到预期？当时你怎么复盘、后来又怎么调整拿回结果的？",
        "面对 AI 时代电商或效率工具的快速变化，你觉得你应聘的岗位最不可替代的价值是什么？",
      ],
    },
  },
  {
    aliases: ["米哈游", "mihoyo", "原神", "崩坏"],
    profile: {
      name: "米哈游",
      industry: "互动娱乐 · 精品二次元游戏与内容技术",
      coreBusiness:
        "坚持“技术宅拯救世界”，专注高品质原创 IP 游戏研发、图形渲染前沿技术与全球化社区内容体验。",
      flagshipProducts: ["原神", "崩坏：星穹铁道", "绝区零", "米游社"],
      cultureKeywords: ["极致品质", "真诚热爱", "技术驱动", "拒绝平庸"],
      interviewStyle:
        "非常看重你对产品/作品的真实热爱与追求极致的工匠精神，不吃套话，喜欢有独立见解的同学。",
      recommendedPersona: "gentle",
      watchouts: [
        "切忌临时抱佛脚假装资深玩家，真诚表达自己真正研究过、打磨过的作品细节更打动人",
        "重点展示你为了把一件事做到 95 分而不是 60 分所付出的额外钻研",
      ],
      sampleCompanyQuestions: [
        "能分享一个你在学习或项目里，哪怕没人要求、但你自己死磕细节做到极致的瞬间吗？",
        "你觉得高品质内容产品在“工业化效率”和“创意惊喜感”之间应该怎么找平衡？",
      ],
    },
  },
  {
    aliases: ["deepseek", "深度求索"],
    profile: {
      name: "DeepSeek（深度求索）",
      industry: "前沿通用人工智能 · 基础大模型研发",
      coreBusiness:
        "聚焦极致性价比的开源基础大模型与深度推理技术探索，崇尚高密度人才、扁平协作与第一性原理创新。",
      flagshipProducts: ["DeepSeek-V3 / R1 大模型", "DeepSeek 对话助手与开放平台"],
      cultureKeywords: ["第一性原理", "极客探索", "扁平高效", "开源精神"],
      interviewStyle:
        "高度聚焦问题本质、独立思考能力与技术/产品洞察深度，拒绝背诵标准答案。",
      recommendedPersona: "strict",
      watchouts: [
        "少背八股套话，多讲清“为什么底层是这样工作的”以及你自己的好奇心与实证过程",
        "遇到不会的问题坦诚推演思路，反而比硬猜更加分",
      ],
      sampleCompanyQuestions: [
        "你在日常使用或接入大模型时，遇到过最棘手的一次边界失效是什么？你当时是怎么排查和绕开的？",
        "如果让你抛开现有套路，从第一性原理重新设计一个帮助大学生学习的 AI 工作流，你会怎么设计？",
      ],
    },
  },
];

function cleanCompanyName(raw: string): string {
  return raw
    .replace(/（.*?）/g, "")
    .replace(/\(.*?\)/g, "")
    .trim();
}

function extractHighlightsFromRawText(rawText: string): {
  summary: string;
  products: string[];
  keywords: string[];
} {
  const cleaned = rawText.replace(/\s+/g, " ").trim();
  const sentences = cleaned
    .split(/[。！？!\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 10);

  const summary =
    sentences.slice(0, 2).join("。").slice(0, 110) +
    (sentences.length > 0 ? "。" : "");

  // Extract quoted names or product-like tokens from uploaded company materials
  const quoted = Array.from(
    cleaned.matchAll(/[「《“"]([\u4e00-\u9fa5A-Za-z0-9\s+-]{2,14})[」》”"]/g)
  ).map((m) => m[1].trim());
  const products = Array.from(new Set(quoted)).slice(0, 3);

  const cultureLexicon = [
    "用户第一",
    "数据驱动",
    "技术创新",
    "务实",
    "自驱",
    "开放协作",
    "极致体验",
    "快速迭代",
    "AI",
    "全球化",
    "长期主义",
    "客户导向",
    "开源",
    "高并发",
    "增长",
    "设计美学",
  ];
  const keywords = cultureLexicon.filter((k) =>
    cleaned.toLowerCase().includes(k.toLowerCase())
  );

  return { summary, products, keywords };
}

/**
 * Dual-mode fallback Company Intelligence analyzer:
 * 1. Works when the student uploads/pastes company docs (.pdf/.txt/.md)
 * 2. Works when the student ONLY types a company name (AI knowledge lookup)
 */
export function demoAnalyzeCompany(params: {
  companyName: string;
  rawText?: string;
  jdText?: string;
  trackId: TrackId;
  sourceFileName?: string;
}): CompanyProfile {
  const { companyName, rawText = "", jdText = "", trackId, sourceFileName } = params;
  const cleanName = cleanCompanyName(companyName) || TRACK_DEFAULT_COMPANIES[trackId].name;
  const lowerName = cleanName.toLowerCase();
  const hasUploadedDoc = rawText.trim().length >= 15;

  // Check if matches one of the 4 preset companies
  const presetMatch = Object.values(TRACK_DEFAULT_COMPANIES).find((p) =>
    lowerName.includes(p.name.toLowerCase())
  );

  // Check if matches a well-known real Chinese employer
  const knownMatch = KNOWN_COMPANIES.find((item) =>
    item.aliases.some((alias) => lowerName.includes(alias.toLowerCase()))
  );

  if (hasUploadedDoc) {
    const extracted = extractHighlightsFromRawText(rawText);
    const base = knownMatch?.profile || presetMatch || TRACK_DEFAULT_COMPANIES[trackId];
    const finalProducts =
      extracted.products.length > 0
        ? extracted.products
        : knownMatch
          ? knownMatch.profile.flagshipProducts
          : [`${cleanName}核心产品`, `${cleanName}主营业务线`];
    const finalCulture =
      extracted.keywords.length >= 2
        ? extracted.keywords.slice(0, 4)
        : knownMatch
          ? knownMatch.profile.cultureKeywords
          : ["业务落地", "用户价值", "务实自驱", "持续复盘"];

    const recommendedPersona: InterviewerPersona =
      /算法|底层|架构|高并发|数据驱动|严苛|结果/.test(rawText)
        ? "strict"
        : /文化|社区|温暖|用户|设计|同理心/.test(rawText)
          ? "gentle"
          : base.recommendedPersona;

    return {
      name: cleanName,
      industry: knownMatch?.profile.industry || "已结合你上传的公司资料深度解析",
      coreBusiness:
        extracted.summary ||
        `已读取你提供的「${cleanName}」资料，重点围绕其核心业务场景、产品增长与岗位协同能力进行针对性模拟。`,
      flagshipProducts: finalProducts,
      cultureKeywords: finalCulture,
      interviewStyle: `结合上传资料判断：${cleanName}面试会重点考察你对其核心业务的理解深度，以及校园实践与「${finalCulture.slice(0, 2).join(" / ")}」调性的匹配度。`,
      recommendedPersona,
      watchouts: [
        `切忌一问三不知：上场前记住「${finalProducts[0]}」和 1-2 个你真实观察到的优化切入点`,
        `回答行为题时自然呼应「${finalCulture.slice(0, 2).join("、")}」的处事方式，更容易赢得面试官认同`,
      ],
      sampleCompanyQuestions: [
        `你提前了解过我们${cleanName}的业务和「${finalProducts[0]}」吗？站在应届生视角，你最感兴趣哪一块？`,
        `结合你了解到的${cleanName}团队特点，你觉得自己过往校园经历里最匹配我们的一点是什么？`,
      ],
      sourceMode: "uploaded",
      sourceFileName: sourceFileName || "粘贴的公司资料",
    };
  }

  // Mode B: Company-name-only AI lookup
  if (knownMatch) {
    return {
      ...knownMatch.profile,
      sourceMode: "ai_lookup",
    };
  }

  if (presetMatch) {
    return {
      ...presetMatch,
      sourceMode: "preset",
    };
  }

  // Generic intelligent profile for any custom/local/startup company name
  const jdHint = jdText.trim().slice(0, 40);
  const trackFallback = TRACK_DEFAULT_COMPANIES[trackId];
  return {
    name: cleanName,
    industry: `目标企业（结合 ${trackFallback.industry.split("·")[0].trim()} 岗位语境分析）`,
    coreBusiness: `${cleanName}当前正面向高校招募具备实战潜力的年轻人才${jdHint ? `（聚焦岗位方向：${jdHint.replace(/\s+/g, " ")}…）` : ""}，看重候选人快速上手业务与主动解决问题的能力。`,
    flagshipProducts: [`${cleanName}核心业务线`, "目标团队主力产品 / 服务"],
    cultureKeywords: ["业务理解", "快速上手", "踏实靠谱", "主动沟通"],
    interviewStyle:
      "中小或细分领域企业通常更看重务实即战力、对公司业务的真诚关注以及入职后的稳定成长意愿。",
    recommendedPersona: trackFallback.recommendedPersona,
    watchouts: [
      `面试前花 5 分钟搜一下「${cleanName}」官网或公众号最新动态，开场聊出来会瞬间拉开差距`,
      "如果你手里有该公司的宣讲会/简介 PDF 或文本，也可以随时上传进来让 AI 挖得更细！",
    ],
    sampleCompanyQuestions: [
      `你是从哪里了解到我们${cleanName}的？相比大厂或其他同类公司，为什么想投递我们这个岗位？`,
      `如果下个月来${cleanName}实习，面对节奏较快、需要自己摸索的新业务，你会怎么在两周内快速做出可见产出？`,
    ],
    sourceMode: "ai_lookup",
  };
}
