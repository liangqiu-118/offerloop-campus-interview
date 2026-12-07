import { ResumeData } from "@/types/offerloop";

/**
 * Shared smart rule-based structured extractor for PDF/TXT resumes.
 * Used both as server-side fallback in /api/ai and as zero-server client extractor on GitHub Pages.
 */
export function parseResumeTextLocally(
  rawText: string,
  baseResume?: ResumeData,
  sourceFileName?: string
): ResumeData {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/^[•·\-–—\*\d\.\s]+/, "").trim())
    .filter((l) => l.length >= 2);

  const emailMatch = rawText.match(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
  );
  const phoneMatch = rawText.match(/1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}/);
  const schoolMatch = rawText.match(/[\u4e00-\u9fa5]{2,12}(?:大学|学院)/);
  const gradMatch = rawText.match(/202[4-9]\s*(?:届|年毕业)?/);
  const roleMatch = rawText.match(
    /(?:求职意向|应聘岗位|目标岗位)[：:\s]*([^\n，,。]{2,20})/
  );
  const majorMatch = rawText.match(/(?:专业)[：:\s]*([^\n，,。]{2,20})/);

  const nameLine = lines.find((l) => /^[\u4e00-\u9fa5]{2,4}$/.test(l));

  const skillLexicon = [
    "React",
    "Vue",
    "TypeScript",
    "JavaScript",
    "Next.js",
    "Node.js",
    "Python",
    "Java",
    "C++",
    "SQL",
    "MySQL",
    "Git",
    "Figma",
    "Axure",
    "Photoshop",
    "Illustrator",
    "Excel",
    "SPSS",
    "XMind",
    "小红书",
    "抖音",
    "剪映",
    "Canva",
    "Prompt",
    "数据分析",
    "用户调研",
    "PRD",
    "交互原型",
    "商务外联",
  ];
  const detectedSkills = skillLexicon.filter((sk) =>
    rawText.toLowerCase().includes(sk.toLowerCase())
  );

  const meaningfulBullets = lines
    .filter(
      (l) =>
        l.length >= 14 &&
        l.length <= 160 &&
        !l.includes("@") &&
        !/^1[3-9]\d/.test(l)
    )
    .slice(0, 6);

  const fileTitle = sourceFileName
    ? `从「${sourceFileName.replace(/\.[^.]+$/, "")}」解析的核心经历`
    : "解析导入的校园项目与实践经历";

  return {
    name: nameLine || baseResume?.name || "候选人",
    targetRole:
      roleMatch?.[1]?.trim() || baseResume?.targetRole || "目标校招岗位",
    school: schoolMatch?.[0] || baseResume?.school || "就读院校",
    major: majorMatch?.[1]?.trim() || baseResume?.major || "所学专业（本科）",
    gradYear: gradMatch
      ? `${gradMatch[0].replace(/[^\d]/g, "")} 届`
      : baseResume?.gradYear || "2027 届",
    phone: phoneMatch?.[0] || baseResume?.phone || "138-0000-0000",
    email: emailMatch?.[0] || baseResume?.email || "student@campus.edu.cn",
    summary:
      meaningfulBullets[0] && meaningfulBullets.length > 3
        ? meaningfulBullets[0]
        : baseResume?.summary ||
          "已从上传简历中智能提取核心经历与技能，点击右侧 STAR 润色可继续升级。",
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
}
