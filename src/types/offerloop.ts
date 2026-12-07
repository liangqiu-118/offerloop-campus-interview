export type StepId = 1 | 2 | 3 | 4 | 5 | 6;

export type TrackId = "tech" | "product" | "marketing" | "design";

export type InterviewerPersona = "gentle" | "strict" | "hr";

export interface ResumeExperience {
  id: string;
  title: string;
  role: string;
  period: string;
  bullets: string[];
}

export interface ResumeData {
  name: string;
  targetRole: string;
  school: string;
  major: string;
  gradYear: string;
  phone: string;
  email: string;
  summary: string;
  experiences: ResumeExperience[];
  skills: string[];
}

export interface ResumeVersion {
  id: string;
  label: string;
  createdAt: string;
  note: string;
  data: ResumeData;
}

export interface DiffSuggestion {
  id: string;
  targetExpId: string;
  targetExpTitle: string;
  bulletIndex: number;
  original: string;
  improved: string;
  reason: string;
  sourceTag: string;
  adopted: boolean;
}

export interface JdAnalysis {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary: string;
  suggestions: DiffSuggestion[];
}

export interface CompanyProfile {
  name: string;
  industry: string;
  coreBusiness: string;
  flagshipProducts: string[];
  cultureKeywords: string[];
  interviewStyle: string;
  recommendedPersona: InterviewerPersona;
  watchouts: string[];
  sampleCompanyQuestions: string[];
  sourceMode: "preset" | "uploaded" | "ai_lookup";
  sourceFileName?: string;
}

export interface PrepQuestion {
  id: string;
  category: "resume_probe" | "role_core" | "behavioral" | "company_fit";
  question: string;
  whyAsked: string;
  starOutline: {
    s: string;
    t: string;
    a: string;
    r: string;
  };
  tip: string;
  mastered: boolean;
}

export interface InterviewMessage {
  id: string;
  role: "interviewer" | "candidate";
  content: string;
  timestamp: string;
  questionIndex?: number;
  usedLifeline?: boolean;
}

export interface QaReviewItem {
  question: string;
  userAnswer: string;
  highlight: string;
  suggestion: string;
  sampleAnswer: string;
}

export interface InterviewReview {
  round: number;
  persona: InterviewerPersona;
  completedAt: string;
  overallScore: number;
  confidenceScore: number;
  encouragementTitle: string;
  encouragementBody: string;
  strengths: string[];
  growthAreas: string[];
  dimensions: {
    label: string;
    score: number;
  }[];
  qaReviews: QaReviewItem[];
  companyFitScore?: number;
  companyFitNote?: string;
  preMoodRating?: number;
  postMoodRating?: number;
}

export interface AiConfig {
  mode: "demo" | "custom";
  baseUrl: string;
  apiKey: string;
  model: string;
  ttsMode?: "neural" | "custom";
  ttsBaseUrl?: string;
  ttsApiKey?: string;
  ttsModel?: string;
  ttsVoice?: string;
}

export interface OfferLoopState {
  view: "landing" | "workspace";
  activeStep: StepId;
  round: number;
  trackId: TrackId;
  resume: ResumeData;
  versions: ResumeVersion[];
  jdCompany: string;
  jdRole: string;
  jdText: string;
  companyRawText?: string;
  companySourceFileName?: string;
  companyProfile?: CompanyProfile | null;
  jdAnalysis: JdAnalysis | null;
  prepQuestions: PrepQuestion[];
  persona: InterviewerPersona;
  interviewMessages: InterviewMessage[];
  interviewFinished: boolean;
  preMoodRating?: number;
  postMoodRating?: number;
  reviews: InterviewReview[];
  writeBackSuggestions: DiffSuggestion[];
  soundEnabled: boolean;
  aiConfig: AiConfig;
}
