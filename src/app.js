(function () {
  const RESUME_TYPES = [".pdf", ".doc", ".docx", ".xls", ".xlsx"];
  const TEMPLATE_TYPES = [".doc", ".docx", ".xls", ".xlsx"];
  const state = {
    resumeFileName: "",
    templateFileName: "",
    templateKind: "word",
    extracted: null,
    result: null
  };
  const fields = [
    ["name", "姓名", "input"],
    ["phone", "手机号", "input"],
    ["email", "邮箱", "input"],
    ["targetRole", "目标岗位", "input"],
    ["education", "教育经历", "textarea"],
    ["experience", "工作经历", "textarea"],
    ["projects", "项目经历", "textarea"],
    ["skills", "技能", "textarea"]
  ];

  const resumeInput = document.querySelector("#resume-file");
  const templateInput = document.querySelector("#template-file");
  const templateKindInputs = document.querySelectorAll("input[name='template-kind']");
  const extractButton = document.querySelector("#extract-button");
  const generateButton = document.querySelector("#generate-button");
  const downloadButton = document.querySelector("#download-button");
  const reviewForm = document.querySelector("#review-form");

  function getStepState() {
    const hasUploads = Boolean(state.resumeFileName && state.templateFileName);
    const hasExtracted = Boolean(state.extracted);
    const hasResult = Boolean(state.result);

    return {
      canExtract: hasUploads,
      canGenerate: hasExtracted,
      activeStep: hasResult ? "done" : hasExtracted ? "review" : hasUploads ? "extract" : "upload"
    };
  }

  function getMockExtraction() {
    return {
      name: "林亦辰",
      phone: "138 0000 2468",
      email: "yichen.lin@example.com",
      targetRole: "数据分析师",
      education: "上海财经大学 统计学 本科 | 2018 - 2022",
      experience:
        "上海某科技公司 数据分析师 | 2022 - 至今\n负责用户增长分析、业务指标看板和 A/B 测试评估，支持运营团队提升转化率。",
      projects: "会员留存分析项目\n搭建分层用户画像，识别高流失风险用户群，并输出运营触达策略。",
      skills: "Excel、SQL、Python、数据可视化、业务分析、简历结构化整理"
    };
  }

  function generateResult() {
    const extension = state.templateKind === "excel" ? "xlsx" : "docx";
    const formatLabel = state.templateKind === "excel" ? "Excel" : "Word";
    const safeName = (state.extracted.name || "候选人").trim() || "候选人";

    return {
      fileName: `${safeName}-转换简历.${extension}`,
      formatLabel,
      summary: `已将 ${safeName} 的简历内容套用到 ${state.templateFileName || formatLabel + "模板"}。`
    };
  }

  function setText(id, value) {
    document.querySelector(id).textContent = value;
  }

  function stepOrder(step) {
    return {
      upload: 1,
      extract: 2,
      review: 3,
      done: 4
    }[step];
  }

  function renderSteps() {
    const { activeStep } = getStepState();
    document.querySelectorAll(".step").forEach((step) => {
      step.classList.toggle("is-active", step.dataset.step === activeStep);
      step.classList.toggle("is-complete", Number(step.dataset.order) < stepOrder(activeStep));
    });
  }

  function renderUploadState() {
    setText("#resume-file-name", state.resumeFileName || "尚未选择原始简历");
    setText("#template-file-name", state.templateFileName || "尚未选择模板文件");
    setText("#resume-types", RESUME_TYPES.join(" / "));
    setText("#template-types", TEMPLATE_TYPES.join(" / "));
  }

  function renderReviewForm() {
    reviewForm.innerHTML = "";

    if (!state.extracted) {
      reviewForm.hidden = true;
      return;
    }

    reviewForm.hidden = false;
    fields.forEach(([key, label, type]) => {
      const group = document.createElement("label");
      group.className = "field";

      const title = document.createElement("span");
      title.textContent = label;

      const control = document.createElement(type);
      control.name = key;
      control.value = state.extracted[key] || "";
      if (type === "textarea") {
        control.rows = key === "skills" ? 3 : 5;
      }
      control.addEventListener("input", (event) => {
        state.extracted[key] = event.target.value;
        state.result = null;
        renderResultPreview();
        updateControls();
      });

      group.append(title, control);
      reviewForm.append(group);
    });
  }

  function renderResultPreview() {
    const preview = document.querySelector("#result-preview");

    if (!state.result) {
      preview.hidden = true;
      return;
    }

    preview.hidden = false;
    setText("#result-file", state.result.fileName);
    setText("#result-format", state.result.formatLabel);
    setText("#result-summary", state.result.summary);
  }

  function updateControls() {
    const stepState = getStepState();
    extractButton.disabled = !stepState.canExtract;
    generateButton.disabled = !stepState.canGenerate;
    downloadButton.disabled = !state.result;
    renderSteps();
  }

  function renderAll() {
    renderUploadState();
    renderReviewForm();
    renderResultPreview();
    updateControls();
  }

  resumeInput.addEventListener("change", (event) => {
    state.resumeFileName = event.target.files[0]?.name || "";
    state.extracted = null;
    state.result = null;
    extractButton.textContent = "开始识别";
    renderAll();
  });

  templateInput.addEventListener("change", (event) => {
    state.templateFileName = event.target.files[0]?.name || "";
    const fileName = state.templateFileName.toLowerCase();
    state.templateKind = fileName.endsWith(".xls") || fileName.endsWith(".xlsx") ? "excel" : "word";
    document.querySelector(`#template-${state.templateKind}`).checked = true;
    state.result = null;
    renderAll();
  });

  templateKindInputs.forEach((input) => {
    input.addEventListener("change", (event) => {
      state.templateKind = event.target.value;
      state.result = null;
      renderAll();
    });
  });

  extractButton.addEventListener("click", () => {
    if (!getStepState().canExtract) return;
    extractButton.disabled = true;
    extractButton.textContent = "识别中...";

    window.setTimeout(() => {
      state.extracted = getMockExtraction();
      state.result = null;
      extractButton.textContent = "重新识别";
      renderAll();
    }, 500);
  });

  generateButton.addEventListener("click", () => {
    if (!getStepState().canGenerate) return;
    state.result = generateResult();
    renderAll();
  });

  downloadButton.addEventListener("click", () => {
    if (!state.result) return;
    const blob = new Blob(
      [
        "这是原型生成的模拟文件。\n",
        `文件名：${state.result.fileName}\n`,
        `摘要：${state.result.summary}\n`
      ],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = state.result.fileName.replace(/\.(docx|xlsx)$/i, ".txt");
    link.click();
    URL.revokeObjectURL(url);
  });

  renderAll();
})();
