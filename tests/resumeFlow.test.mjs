import assert from "node:assert/strict";
import test from "node:test";

import {
  createInitialState,
  getAcceptedResumeTypes,
  getAcceptedTemplateTypes,
  getMockExtraction,
  getStepState,
  updateField,
  generateResult
} from "../src/resumeFlow.mjs";

test("starts with uploads required and exposes supported file formats", () => {
  const state = createInitialState();

  assert.deepEqual(getAcceptedResumeTypes(), [".pdf", ".doc", ".docx", ".xls", ".xlsx"]);
  assert.deepEqual(getAcceptedTemplateTypes(), [".doc", ".docx", ".xls", ".xlsx"]);
  assert.equal(getStepState(state).canExtract, false);
  assert.equal(getStepState(state).canGenerate, false);
});

test("enables extraction after both source resume and template are selected", () => {
  const state = createInitialState({
    resumeFileName: "candidate.pdf",
    templateFileName: "template.xlsx",
    templateKind: "excel"
  });

  assert.equal(getStepState(state).canExtract, true);
  assert.equal(getStepState(state).activeStep, "extract");
});

test("returns editable mock extraction data for the manual review step", () => {
  const extracted = getMockExtraction();

  assert.equal(extracted.name, "林亦辰");
  assert.ok(extracted.experience.includes("增长分析"));
  assert.ok(extracted.skills.includes("Excel"));
});

test("generates a result from the user's edited fields and selected template kind", () => {
  const reviewed = updateField(getMockExtraction(), "name", "陈晨");
  const result = generateResult(reviewed, {
    templateKind: "word",
    templateFileName: "consulting-template.docx"
  });

  assert.equal(result.fileName, "陈晨-转换简历.docx");
  assert.equal(result.formatLabel, "Word");
  assert.match(result.summary, /陈晨/);
});
