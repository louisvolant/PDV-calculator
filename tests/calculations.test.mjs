// tests/calculations.test.mjs
// Unit tests for the PLFSS 2027 (art. 6) and PLF 2027 (art. 2) reform calculations.
// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PASS_2026,
  PASS_2027,
  DEFAULT_SOCIAL_CONTRIB_RATE,
  TOTAL_CSG_CRDS_RATE,
  computeRegimeBreakdown,
  computeReformComparison,
  runCalculation,
} from '../src/lib/calculations.ts';

const BASE_PARAMS = {
  annualGross: 96000,
  seniorityYears: 15,
  seniorityMonths: 0,
  refMonths: 12,
  incomeTaxRate: 30,
  illFracFirst: 0.25,
  illFracAfter: 0.33,
  iclFracFirst: 0.25,
  iclFracAfter: 0.33,
  extraMultiplier: 1.5,
  extraMinMonths: 0,
  legalExtraFloor: 0,
  legalExtraCeiling: 0,
  reclassPreavisMonths: 3,
  reclassPreavisRate: 100,
  reclassPreavisUsed: 0,
  reclassLeaveMonths: 9,
  reclassLeaveRate: 80,
  reclassLeaveUsed: 0,
  reclassReducedRate: 80,
  leaveCSGCRDSRate: 6.7,
  leavePrevoyanceRate: 0.8,
  leaveMutuelleRate: 0,
  leaveRetraiteTARate: 4.9,
  leaveRetraiteTBRate: 9.7,
  leaveCETRate: 0.1,
  trainingBonus: 0,
  businessCreationBonus: 0,
  baseMonthlyInput: 0,
  legalRefMonthlyInput: 0,
  extraRefMonthlyInput: 0,
  locale: 'fr',
};

test('PASS_2026 and PASS_2027 constants match official ceilings', () => {
  assert.equal(PASS_2026, 48060);
  assert.equal(PASS_2027, 48900);
});

test('new 2027 regime: fully exempt when indemnities are below or equal to 1 PASS', () => {
  const r = computeRegimeBreakdown({
    regime: 'new_2027',
    grossAmount: 30000,
    legalIndemnityBrut: 30000,
    annualGross: 60000,
    passValue: PASS_2027,
    terminationType: 'pdv_pse',
    tmiRate: 30,
    socialContribRate: DEFAULT_SOCIAL_CONTRIB_RATE,
  });
  assert.equal(r.exemptSocialAmount, 30000);
  assert.equal(r.subjectToSocialAmount, 0);
  assert.equal(r.socialContributions, 0);
  assert.equal(r.csgCrdsTotal, 0);
  assert.equal(r.taxableIrAmount, 0);
  assert.equal(r.estimatedIrOnExcess, 0);
  assert.equal(r.netAfterIr, 30000);
});

test('new 2027 regime: 1 PASS to 2 PASS band loses exemption and incurs social + CSG/CRDS + IR', () => {
  const gross = 80000; // Between 1 PASS (48 900) and 2 PASS (97 800)
  const comp = computeReformComparison({
    grossAmount: gross,
    legalIndemnityBrut: 30000,
    annualGross: 60000,
    year: 2027,
    terminationType: 'pdv_pse',
    activeRegime: 'new_2027',
    tmiRate: 30,
    socialContribRate: DEFAULT_SOCIAL_CONTRIB_RATE,
  });

  // Old regime: social exempt up to 2 PASS, only CSG/CRDS on supra-legal (50 000), 0% IR for PSE
  assert.equal(comp.oldRegime.socialContributions, 0);
  assert.ok(Math.abs(comp.oldRegime.csgCrdsTotal - 50000 * (TOTAL_CSG_CRDS_RATE / 100)) < 0.01);
  assert.equal(comp.oldRegime.estimatedIrOnExcess, 0);

  // New regime: exempt up to 1 PASS (48 900), remaining 31 100 subject to contrib + CSG/CRDS + IR
  const taxable = gross - PASS_2027;
  assert.equal(comp.newRegime.exemptSocialAmount, PASS_2027);
  assert.equal(comp.newRegime.subjectToSocialAmount, taxable);
  assert.equal(comp.newRegime.taxableIrAmount, taxable);
  assert.ok(Math.abs(comp.newRegime.socialContributions - taxable * (DEFAULT_SOCIAL_CONTRIB_RATE / 100)) < 0.01);
  assert.ok(Math.abs(comp.newRegime.csgCrdsTotal - taxable * (TOTAL_CSG_CRDS_RATE / 100)) < 0.01);
  assert.ok(Math.abs(comp.newRegime.estimatedIrOnExcess - taxable * 0.3) < 0.01);
  assert.ok(comp.netLossAfterIr < 0);
});

test('exclusion threshold: > 10 PASS for employees and > 5 PASS for corporate officers', () => {
  const emp = computeRegimeBreakdown({
    regime: 'new_2027',
    grossAmount: 500000, // > 10 * 48 900 = 489 000
    legalIndemnityBrut: 100000,
    annualGross: 150000,
    passValue: PASS_2027,
    terminationType: 'licenciement',
    tmiRate: 41,
    socialContribRate: DEFAULT_SOCIAL_CONTRIB_RATE,
  });
  assert.equal(emp.isExcludedAboveThreshold, true);
  assert.equal(emp.exemptSocialAmount, 0);
  assert.equal(emp.subjectToSocialAmount, 500000);

  const exec = computeRegimeBreakdown({
    regime: 'new_2027',
    grossAmount: 260000, // > 5 * 48 900 = 244 500
    legalIndemnityBrut: 0,
    annualGross: 180000,
    passValue: PASS_2027,
    terminationType: 'mandataire',
    tmiRate: 45,
    socialContribRate: DEFAULT_SOCIAL_CONTRIB_RATE,
  });
  assert.equal(exec.isExcludedAboveThreshold, true);
  assert.equal(exec.exemptSocialAmount, 0);
});

test('runCalculation integrates activeRegime and manualIndemnityGross', () => {
  const resOld = runCalculation({
    ...BASE_PARAMS,
    referenceYear: 2027,
    activeRegime: 'old',
    terminationType: 'pdv_pse',
    tmiRate: 30,
    manualIndemnityGross: 90000,
  });
  const resNew = runCalculation({
    ...BASE_PARAMS,
    referenceYear: 2027,
    activeRegime: 'new_2027',
    terminationType: 'pdv_pse',
    tmiRate: 30,
    manualIndemnityGross: 90000,
  });

  assert.equal(resOld.totalIndemnitesBrut, 90000);
  assert.equal(resNew.totalIndemnitesBrut, 90000);
  assert.ok(resNew.totalIndemnitesNetNet < resOld.totalIndemnitesNetNet);
  assert.ok(Math.abs(resNew.reform.delta - (resNew.totalIndemnitesNetNet - resOld.totalIndemnitesNetNet)) < 0.01);
});
