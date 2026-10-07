// tests/calculations.test.mjs
// Tests for the 2027 reform scenario (single 1 PASS exemption cap, PLF/PLFSS).
// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReformScenario,
  runCalculation,
  PASS_2026,
  REFORM_EMPLOYEE_CHARGE_RATE,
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

test('PASS_2026 constant matches the 2026 social security ceiling', () => {
  assert.equal(PASS_2026, 48060);
});

test('reform scenario: fully exempt when indemnities are below 1 PASS', () => {
  const r = computeReformScenario(30000, 30000, REFORM_EMPLOYEE_CHARGE_RATE, PASS_2026, 30000, 30);
  assert.equal(r.exemptAmount, 30000);
  assert.equal(r.taxableSupra, 0);
  assert.equal(r.socialCharges, 0);
  assert.equal(r.incomeTax, 0);
  assert.equal(r.netNet, 30000);
  assert.equal(r.delta, 0);
});

test('reform scenario: only the portion above 1 PASS is taxed and charged', () => {
  // 213 200 € gross, 33 200 € legal + 180 000 € extra-legal
  const r = computeReformScenario(213200, 33200, REFORM_EMPLOYEE_CHARGE_RATE, PASS_2026, 195740, 30);
  assert.equal(r.exemptAmount, PASS_2026);
  assert.equal(r.taxableSupra, 213200 - PASS_2026);
  // Legal share (33 200 €) is fully inside the taxable portion since it is below the PASS
  assert.equal(r.taxableLegal, 33200);
  assert.equal(r.taxableExtra, 213200 - PASS_2026 - 33200);
  // Standard social contributions on the taxable portion
  assert.ok(Math.abs(r.socialCharges - r.taxableSupra * 0.23) < 0.01);
  // Income tax on the net-after-charges portion
  const netBeforeIr = r.taxableSupra - r.socialCharges;
  assert.ok(Math.abs(r.incomeTax - netBeforeIr * 0.3) < 0.01);
  // Net net = exempt + taxable after charges and IR
  assert.ok(Math.abs(r.netNet - (PASS_2026 + netBeforeIr * 0.7)) < 0.01);
  // The reform is less favorable than the current regime
  assert.ok(r.delta < 0);
  assert.ok(Math.abs(r.delta - (r.netNet - 195740)) < 0.01);
});

test('reform scenario: taxable split consumes the legal indemnity first', () => {
  // Legal alone above the PASS: everything beyond 1 PASS is taxable legal
  const r = computeReformScenario(60000, 50000, 23, PASS_2026, 60000, 0);
  assert.equal(r.taxableSupra, 60000 - PASS_2026);
  assert.equal(r.taxableLegal, 60000 - PASS_2026); // legal = 50 000 > PASS, covers all taxable
  assert.equal(r.taxableExtra, 0);
});

test('runCalculation exposes the reform scenario consistently', () => {
  const r = runCalculation(BASE_PARAMS);
  assert.equal(r.reform.currentNetNet, r.totalIndemnitesNetNet);
  assert.ok(Math.abs(r.reform.delta - (r.reform.netNet - r.totalIndemnitesNetNet)) < 0.01);
  // Gross base of the reform = indemnities gross total
  const recomputed = computeReformScenario(
    r.totalIndemnitesBrut,
    r.legal.amount,
    REFORM_EMPLOYEE_CHARGE_RATE,
    PASS_2026,
    r.totalIndemnitesNetNet,
    BASE_PARAMS.incomeTaxRate
  );
  assert.ok(Math.abs(r.reform.netNet - recomputed.netNet) < 0.01);
});
