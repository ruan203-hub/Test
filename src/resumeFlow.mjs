export const RESUME_TYPES = [".pdf", ".doc", ".docx", ".xls", ".xlsx"];
export const TEMPLATE_TYPES = [".doc", ".docx", ".xls", ".xlsx"];

export function createInitialState(overrides = {}) {
  return {
    resumeFileName: "",
    templateFileName: "",
    templateKind: "word",
    extracted: null,
    result: null,
    ...overrides
  };
}

export function getAcceptedResumeTypes() {
  return [...RESUME_TYPES];
}

export function getAcceptedTemplateTypes() {
  return [...TEMPLATE_TYPES];
}

export function getStepState(state) {
  const hasUploads = Boolean(state.resumeFileName && state.templateFileName);
  const hasExtracted = Boolean(state.extracted);
  const hasResult = Boolean(state.result);

  return {
    canExtract: hasUploads,
    canGenerate: hasExtracted,
    activeStep: hasResult ? "done" : hasExtracted ? "review" : hasUploads ? "extract" : "upload"
  };
}

export function getMockExtraction() {
  return {
    name: "林亦辰",
    phone: "138 0000 2468",
    email: "yichen.lin@example.com",
    targetRole: "数据分析师",
    education: "上海财经大学 统计学 本科 | 2018 - 2022",
    experience:
      "上海某科技公司 数据分析师 | 2022 - 至今\n负责用户增长分析、业务指标看板和 A/B 测试评估，支持运营团队提升转化率。",
    projects:
      "会员留存分析项目\n搭建分层用户画像，识别高流失风险用户群，并输出运营触达策略。",
    skills: "Excel、SQL、Python、数据可视化、业务分析、简历结构化整理"
  };
}

export function updateField(fields, key, value) {
  return {
    ...fields,
    [key]: value
  };
}

export function generateResult(fields, options) {
  const extension = options.templateKind === "excel" ? "xlsx" : "docx";
  const formatLabel = options.templateKind === "excel" ? "Excel" : "Word";
  const safeName = (fields.name || "候选人").trim() || "候选人";

  return {
    fileName: `${safeName}-转换简历.${extension}`,
    formatLabel,
    summary: `已将 ${safeName} 的简历内容套用到 ${options.templateFileName || formatLabel + "模板"}。`
  };
}
