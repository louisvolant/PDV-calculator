// src/lib/calculations.ts

export interface LegalIndemnity {
  amount: number;
  monthsEq: number;
  totalYears: number;
  illAmount: number;
  iclAmount: number;
  isILL: boolean;
  detail: string;
}

export interface ExtraLegalIndemnity {
  amount: number;
  monthsEq: number;
  detail: string;
}

export interface ReclassificationResult {
  amount: number;
  preavisAmountBrut: number;
  preavisMonths: number;
  preavisTotalPeriodBrut: number;
  leaveAmountBrut: number;
  leaveEffectuesBrut: number;
  leaveNonEffectuesBrut: number;
  leaveAmountNet: number;
  leaveMonths: number;
  leaveTotalPeriodBrut: number;
  leaveMonthlyAllowance: number;
  leaveCSGCRDS: number;
  leavePrevoyance: number;
  leaveMutuelle: number;
  leaveRetraiteTA: number;
  leaveRetraiteTB: number;
  leaveCET: number;
  leaveTotalCharges: number;
  preavisRemaining: number;
  leaveRemaining: number;
  totalRemaining: number;
  detail: string;
}

// Annual Social Security Ceiling (PASS) reference values
export const PASS_2026 = 48060;
export const PASS_2027 = 48900;

// CSG / CRDS breakdown rates (%)
export const CSG_DEDUCTIBLE_RATE = 6.8;
export const CSG_NON_DEDUCTIBLE_RATE = 2.4;
export const CRDS_RATE = 0.5;
export const TOTAL_CSG_CRDS_RATE = 9.7;

// Standard employee social security contributions rate excluding CSG/CRDS (%)
// Combined with 9.7% CSG/CRDS, total employee deductions equal ~23%
export const DEFAULT_SOCIAL_CONTRIB_RATE = 13.3;

export type TerminationType =
  | 'pdv_pse'
  | 'licenciement'
  | 'rupture_conv_ind'
  | 'rupture_conv_coll'
  | 'mandataire';

export type LawRegime = 'old' | 'new_2027';
export type ReferenceYear = 2026 | 2027;

export interface RegimeBreakdown {
  regime: LawRegime;
  passValue: number;
  grossAmount: number;
  socialCapPass: number;
  socialCapAmount: number;
  fiscalCapPass: number | null;
  fiscalCapAmount: number | null;
  exclusionThresholdPass: number;
  isExcludedAboveThreshold: boolean;
  exemptSocialAmount: number;
  subjectToSocialAmount: number;
  band1PassTo2Pass: number;
  socialContributions: number;
  csgCrdsTotal: number;
  csgDeductible: number;
  csgCrdsNonDeductible: number;
  totalSocialDeductions: number;
  netBeforeIr: number;
  exemptFiscalAmount: number;
  taxableIrAmount: number;
  estimatedIrOnExcess: number;
  netAfterIr: number;
}

export interface ReformComparison {
  year: ReferenceYear;
  passValue: number;
  terminationType: TerminationType;
  activeRegime: LawRegime;
  tmiRate: number;
  socialContribRate: number;
  oldRegime: RegimeBreakdown;
  newRegime: RegimeBreakdown;
  extraSocialDeductions: number;
  extraCsgCrds: number;
  extraIrTax: number;
  netLossBeforeIr: number;
  netLossAfterIr: number;
  band1To2PassAmount: number;
  band1To2PassExtraCost: number;
}

export interface ReformResult {
  /** PASS value used for the calculation */
  passValue: number;
  /** Exempt portion of total severance indemnities (<= 1 PASS) */
  exemptAmount: number;
  /** Portion of indemnities above 1 PASS (subject to social charges + IR) */
  taxableSupra: number;
  /** Taxable fraction originating from legal/conventional indemnity */
  taxableLegal: number;
  /** Taxable fraction originating from extra-legal indemnity */
  taxableExtra: number;
  /** Estimated standard social charges (excluding CSG/CRDS) on taxable fraction */
  socialCharges: number;
  /** CSG/CRDS on taxable fraction */
  csgCrds: number;
  /** Net after social charges & CSG/CRDS, before income tax */
  netBeforeIr: number;
  /** Estimated income tax on taxable fraction */
  incomeTax: number;
  /** Net-net under 2027 reform (severance indemnities only) */
  netNet: number;
  /** Net-net under old regime (severance indemnities only) for comparison */
  currentNetNet: number;
  /** Impact: reform netNet - old regime netNet (negative = loss) */
  delta: number;
  /** Detailed side-by-side comparison for all termination types and years */
  comparison: ReformComparison;
}

export interface CalculationResult {
  refMonthly: number;
  baseMonthly: number;
  legalRefMonthly: number;
  extraRefMonthly: number;
  totalYears: number;
  legal: LegalIndemnity;
  multiplier: number;
  extraRaw: ExtraLegalIndemnity;
  legalExtraSum: number;
  legalExtraAdjusted: number;
  reclass: ReclassificationResult;
  totalBrut: number;
  legalAdjusted: number;
  extraAdjusted: number;
  legalNet: number;
  extraNet: number;
  preavisNet: number;
  leaveNet: number;
  primesNet: number;
  totalNet: number;
  legalNetNet: number;
  extraNetNet: number;
  preavisNetNet: number;
  leaveNetNet: number;
  primesNetNet: number;
  totalNetNet: number;
  totalIndemnitesBrut: number;
  totalIndemnitesNet: number;
  totalIndemnitesNetNet: number;
  chargesDeducted: number;
  incomeTaxDeducted: number;
  taxableAmount: number;
  preavisPeriodBrut: number;
  preavisPeriodNet: number;
  preavisPeriodNetNet: number;
  leaveEffectuesBrut: number;
  leaveEffectuesNet: number;
  leaveEffectuesNetNet: number;
  leaveNonEffectuesBrut: number;
  leaveNonEffectuesNet: number;
  leaveNonEffectuesNetNet: number;
  reform: ReformResult;
}

/**
 * Returns the PASS value for the given reference year.
 */
export function getPassByYear(year: ReferenceYear): number {
  return year === 2027 ? PASS_2027 : PASS_2026;
}

export function getMultiplierBySeniority(totalYears: number): number {
  if (totalYears <= 5) {
    return 1.0;
  } else if (totalYears <= 10) {
    return 1.0;
  } else if (totalYears < 15) {
    return 1.2;
  } else {
    return 1.5;
  }
}

export function getFloorBySeniority(totalYears: number): number {
  if (totalYears <= 5) {
    return 70000;
  } else if (totalYears <= 10) {
    return 90000;
  } else if (totalYears < 15) {
    return 110000;
  } else {
    return 130000;
  }
}

export function clamp(value: number, min: number | null, max: number | null): number {
  if (max !== null && value > max) return max;
  if (min !== null && value < min) return min;
  return value;
}

export function computeLegalIndemnity(
  refMonthly: number,
  years: number,
  months: number,
  illFracFirst: number,
  illFracAfter: number,
  iclFracFirst: number,
  iclFracAfter: number,
  locale: 'fr' | 'en' = 'fr'
): LegalIndemnity {
  const totalYears = years + months / 12;
  const cappedFirst = Math.min(totalYears, 10);
  const remaining = Math.max(totalYears - 10, 0);

  // Legal dismissal indemnity (ILL)
  const illMonthsEq = cappedFirst * illFracFirst + remaining * illFracAfter;
  const illAmount = refMonthly * illMonthsEq;

  // Conventional dismissal indemnity (ICL)
  const iclMonthsEq = cappedFirst * iclFracFirst + remaining * iclFracAfter;
  const iclAmount = refMonthly * iclMonthsEq;

  // Retain the most favorable amount
  const amount = Math.max(illAmount, iclAmount);
  const monthsEq = amount === illAmount ? illMonthsEq : iclMonthsEq;
  const isILL = amount === illAmount;

  let detail = '';
  if (Math.abs(illAmount - iclAmount) < 0.01) {
    detail =
      locale === 'en'
        ? `${monthsEq.toFixed(2)} months salary (ILL = ICL)`
        : `${monthsEq.toFixed(2)} mois de salaire (ILL = ICL)`;
  } else if (isILL) {
    detail =
      locale === 'en'
        ? `${monthsEq.toFixed(2)} months salary - ILL retained (${illAmount.toFixed(2)} €) > ICL (${iclAmount.toFixed(2)} €)`
        : `${monthsEq.toFixed(2)} mois de salaire - ILL retenue (${illAmount.toFixed(2)} €) > ICL (${iclAmount.toFixed(2)} €)`;
  } else {
    detail =
      locale === 'en'
        ? `${monthsEq.toFixed(2)} months salary - ICL retained (${iclAmount.toFixed(2)} €) > ILL (${illAmount.toFixed(2)} €)`
        : `${monthsEq.toFixed(2)} mois de salaire - ICL retenue (${iclAmount.toFixed(2)} €) > ILL (${illAmount.toFixed(2)} €)`;
  }

  return {
    amount,
    monthsEq,
    totalYears,
    illAmount,
    iclAmount,
    isILL,
    detail,
  };
}

export function computeExtraLegal(
  refMonthly: number,
  totalYears: number,
  minMonths: number,
  customMultiplier: number | null = null,
  locale: 'fr' | 'en' = 'fr'
): ExtraLegalIndemnity {
  let monthsEq = 0;
  const detailParts: string[] = [];

  if (customMultiplier !== null && customMultiplier > 0) {
    monthsEq = totalYears * customMultiplier;
    detailParts.push(
      locale === 'en'
        ? `${totalYears.toFixed(2)} yrs × ${customMultiplier.toFixed(2)}`
        : `${totalYears.toFixed(2)} ans × ${customMultiplier.toFixed(2)}`
    );
  } else {
    const multiplier = getMultiplierBySeniority(totalYears);
    let trancheLabel = '1-5 ans';
    if (totalYears <= 5) {
      trancheLabel = locale === 'en' ? '1-5 yrs' : '1-5 ans';
    } else if (totalYears <= 10) {
      trancheLabel = locale === 'en' ? '5-10 yrs' : '5-10 ans';
    } else if (totalYears <= 15) {
      trancheLabel = locale === 'en' ? '10-15 yrs' : '10-15 ans';
    } else {
      trancheLabel = locale === 'en' ? '+15 yrs' : '+15 ans';
    }
    monthsEq = totalYears * multiplier;
    detailParts.push(
      locale === 'en'
        ? `${totalYears.toFixed(2)} yrs × ${multiplier.toFixed(1)} (bracket ${trancheLabel})`
        : `${totalYears.toFixed(2)} ans × ${multiplier.toFixed(1)} (tranche ${trancheLabel})`
    );
  }

  monthsEq = Math.max(monthsEq, minMonths);
  const amount = refMonthly * monthsEq;

  const detailText =
    minMonths > 0
      ? locale === 'en'
        ? `${monthsEq.toFixed(2)} months reference salary (${detailParts.join(' + ')}, floor ${minMonths} months)`
        : `${monthsEq.toFixed(2)} mois de salaire de référence (${detailParts.join(' + ')}, plancher ${minMonths} mois)`
      : locale === 'en'
        ? `${monthsEq.toFixed(2)} months reference salary (${detailParts.join(' + ')})`
        : `${monthsEq.toFixed(2)} mois de salaire de référence (${detailParts.join(' + ')})`;

  return {
    amount,
    monthsEq,
    detail: detailText,
  };
}

export function computeReclassification(
  preavisBaseMonthly: number,
  preavisMonths: number,
  preavisRate: number,
  preavisUsed: number,
  leaveRefMonthly: number,
  leaveMonths: number,
  leaveRate: number,
  leaveUsed: number,
  reducedRate: number,
  csgCrdsRate: number,
  prevoyanceRate: number,
  mutuelleRate: number,
  retraiteTaRate: number,
  retraiteTbRate: number,
  cetRate: number,
  locale: 'fr' | 'en' = 'fr'
): ReclassificationResult {
  const preavisRemaining = Math.max(preavisMonths - preavisUsed, 0);
  const preavisMonthlyAllowance = preavisBaseMonthly * (preavisRate / 100);
  const preavisAmountBrut = preavisMonthlyAllowance * preavisRemaining;
  const preavisTotalPeriodBrut = preavisMonthlyAllowance * preavisMonths;

  const leaveMonthlyAllowance = leaveRefMonthly * (leaveRate / 100);
  const leaveUsedClamped = Math.min(Math.max(leaveUsed, 0), leaveMonths);
  const leaveRemaining = Math.max(leaveMonths - leaveUsedClamped, 0);
  const leaveTotalPeriodBrut = leaveMonthlyAllowance * leaveMonths;
  const leaveEffectuesBrut = leaveMonthlyAllowance * leaveUsedClamped;
  const leaveRemainingAt80 = leaveMonthlyAllowance * leaveRemaining;
  const leaveNonEffectuesBrut =
    leaveRemaining > 0 ? leaveRemainingAt80 * (reducedRate / 100) : 0;
  const leaveAmountBrut = leaveEffectuesBrut + leaveNonEffectuesBrut;

  const leaveCSGCRDS = leaveAmountBrut * (csgCrdsRate / 100);
  const leavePrevoyance = leaveAmountBrut * (prevoyanceRate / 100);
  const leaveMutuelle = leaveAmountBrut * (mutuelleRate / 100);
  const leaveRetraiteTA = leaveAmountBrut * (retraiteTaRate / 100);
  const leaveRetraiteTB = leaveAmountBrut * (retraiteTbRate / 100);
  const leaveCET = leaveAmountBrut * (cetRate / 100);
  const leaveTotalCharges =
    leaveCSGCRDS +
    leavePrevoyance +
    leaveMutuelle +
    leaveRetraiteTA +
    leaveRetraiteTB +
    leaveCET;
  const leaveAmountNet = leaveAmountBrut - leaveTotalCharges;

  const totalAmount = preavisAmountBrut + leaveAmountBrut;
  const totalRemaining = preavisRemaining + leaveRemaining;

  let detail = '';
  if (preavisRemaining > 0 && leaveRemaining > 0) {
    detail =
      locale === 'en'
        ? `${preavisRemaining.toFixed(2)} months notice (${preavisRate.toFixed(0)}%) + ${leaveRemaining.toFixed(2)} months leave (${leaveRate.toFixed(0)}%) → ${reducedRate.toFixed(0)}% paid (reduced leave)`
        : `${preavisRemaining.toFixed(2)} mois pré-avis (${preavisRate.toFixed(0)}%) + ${leaveRemaining.toFixed(2)} mois congé (${leaveRate.toFixed(0)}%) → ${reducedRate.toFixed(0)}% payé car congé réduit`;
  } else if (preavisRemaining > 0) {
    detail =
      locale === 'en'
        ? `${preavisRemaining.toFixed(2)} months notice unconsumed (${preavisRate.toFixed(0)}%)`
        : `${preavisRemaining.toFixed(2)} mois pré-avis non consommés (${preavisRate.toFixed(0)}%)`;
  } else if (leaveRemaining > 0) {
    detail =
      locale === 'en'
        ? `${leaveRemaining.toFixed(2)} months leave unconsumed (${leaveRate.toFixed(0)}%) → ${reducedRate.toFixed(0)}% paid (reduced leave)`
        : `${leaveRemaining.toFixed(2)} mois congé non consommés (${leaveRate.toFixed(0)}%) → ${reducedRate.toFixed(0)}% payé car congé réduit`;
  } else {
    detail =
      locale === 'en'
        ? 'No months remaining (all leave consumed)'
        : 'Aucun mois restant (tout le congé a été consommé)';
  }

  return {
    amount: totalAmount,
    preavisAmountBrut,
    preavisMonths,
    preavisTotalPeriodBrut,
    leaveAmountBrut,
    leaveEffectuesBrut,
    leaveNonEffectuesBrut,
    leaveAmountNet,
    leaveMonths,
    leaveTotalPeriodBrut,
    leaveMonthlyAllowance,
    leaveCSGCRDS,
    leavePrevoyance,
    leaveMutuelle,
    leaveRetraiteTA,
    leaveRetraiteTB,
    leaveCET,
    leaveTotalCharges,
    preavisRemaining,
    leaveRemaining,
    totalRemaining,
    detail,
  };
}

/**
 * Computes social and fiscal breakdown for a given severance amount under either
 * the old French regime or the 2027 PLFSS (art. 6) / PLF (art. 2) reform regime.
 */
export function computeRegimeBreakdown(params: {
  regime: LawRegime;
  grossAmount: number;
  legalIndemnityBrut: number;
  annualGross: number;
  passValue: number;
  terminationType: TerminationType;
  tmiRate: number;
  socialContribRate: number;
}): RegimeBreakdown {
  const {
    regime,
    grossAmount,
    legalIndemnityBrut,
    annualGross,
    passValue,
    terminationType,
    tmiRate,
    socialContribRate,
  } = params;

  const exclusionThresholdPass = terminationType === 'mandataire' ? 5 : 10;
  const isExcludedAboveThreshold = grossAmount > exclusionThresholdPass * passValue;

  // Portion strictly between 1 PASS and 2 PASS (the "impasse" / transition band)
  const band1PassTo2Pass = Math.max(Math.min(grossAmount, 2 * passValue) - passValue, 0);

  const effectiveLegal = Math.min(legalIndemnityBrut, grossAmount);

  if (regime === 'old') {
    // Old social regime: exempt up to 2 PASS (unless > 10 PASS / 5 PASS exclusion threshold)
    const socialCapPass = isExcludedAboveThreshold ? 0 : 2;
    const socialCapAmount = socialCapPass * passValue;

    // Social security contributions apply only above 2 PASS (or from 1st euro if excluded)
    const exemptSocialContrib = Math.min(grossAmount, socialCapAmount);
    const subjectToSocialContrib = Math.max(grossAmount - exemptSocialContrib, 0);

    // CSG/CRDS (9.7%) applies on fraction exceeding legal/conventional indemnity (or 100% if excluded)
    const csgExemptBase = isExcludedAboveThreshold
      ? 0
      : Math.min(effectiveLegal, socialCapAmount);
    const subjectToCsgCrds = Math.max(grossAmount - csgExemptBase, 0);

    const socialContributions = subjectToSocialContrib * (socialContribRate / 100);
    const csgCrdsTotal = subjectToCsgCrds * (TOTAL_CSG_CRDS_RATE / 100);
    const csgDeductible = subjectToCsgCrds * (CSG_DEDUCTIBLE_RATE / 100);
    const csgCrdsNonDeductible =
      subjectToCsgCrds * ((CSG_NON_DEDUCTIBLE_RATE + CRDS_RATE) / 100);
    const totalSocialDeductions = socialContributions + csgCrdsTotal;
    const netBeforeIr = grossAmount - totalSocialDeductions;

    // Old fiscal (IR) regime under CGI art. 80 duodecies
    let fiscalCapPass: number | null = null;
    let fiscalCapAmount: number | null = null;

    if (terminationType === 'pdv_pse' || terminationType === 'rupture_conv_coll') {
      // PSE / PDV with PSE / RCC: 100% exempt from income tax in old regime
      fiscalCapPass = null;
      fiscalCapAmount = null;
    } else if (terminationType === 'mandataire') {
      // Corporate officer forced revocation: capped at 3 PASS
      fiscalCapPass = 3;
      fiscalCapAmount = 3 * passValue;
    } else {
      // Dismissal (outside PSE) / Individual mutual termination:
      // Highest of legal indemnity, 2x annual gross, or 50% of severance, capped at 6 PASS
      fiscalCapPass = 6;
      const sixPass = 6 * passValue;
      const alternativeCap = Math.min(Math.max(2 * annualGross, 0.5 * grossAmount), sixPass);
      fiscalCapAmount = Math.max(effectiveLegal, alternativeCap);
    }

    const exemptFiscalAmount =
      fiscalCapAmount === null ? grossAmount : Math.min(grossAmount, fiscalCapAmount);
    const taxableIrAmount = Math.max(grossAmount - exemptFiscalAmount, 0);
    const estimatedIrOnExcess = taxableIrAmount * (tmiRate / 100);
    const netAfterIr = netBeforeIr - estimatedIrOnExcess;

    return {
      regime,
      passValue,
      grossAmount,
      socialCapPass,
      socialCapAmount,
      fiscalCapPass,
      fiscalCapAmount,
      exclusionThresholdPass,
      isExcludedAboveThreshold,
      exemptSocialAmount: exemptSocialContrib,
      subjectToSocialAmount: Math.max(subjectToSocialContrib, subjectToCsgCrds),
      band1PassTo2Pass,
      socialContributions,
      csgCrdsTotal,
      csgDeductible,
      csgCrdsNonDeductible,
      totalSocialDeductions,
      netBeforeIr,
      exemptFiscalAmount,
      taxableIrAmount,
      estimatedIrOnExcess,
      netAfterIr,
    };
  }

  // New 2027 Regime: PLFSS 2027 (art. 6) & PLF 2027 (art. 2)
  // Both social (contributions + CSG/CRDS) and fiscal (IR) exemption caps lowered to 1 PASS
  const socialCapPass = isExcludedAboveThreshold ? 0 : 1;
  const socialCapAmount = socialCapPass * passValue;
  const exemptSocialAmount = Math.min(grossAmount, socialCapAmount);
  const subjectToSocialAmount = Math.max(grossAmount - exemptSocialAmount, 0);

  const socialContributions = subjectToSocialAmount * (socialContribRate / 100);
  const csgCrdsTotal = subjectToSocialAmount * (TOTAL_CSG_CRDS_RATE / 100);
  const csgDeductible = subjectToSocialAmount * (CSG_DEDUCTIBLE_RATE / 100);
  const csgCrdsNonDeductible =
    subjectToSocialAmount * ((CSG_NON_DEDUCTIBLE_RATE + CRDS_RATE) / 100);
  const totalSocialDeductions = socialContributions + csgCrdsTotal;
  const netBeforeIr = grossAmount - totalSocialDeductions;

  // PLF 2027 art. 2: IR exemption ceiling lowered to 1 PASS at payment date
  const fiscalCapPass = 1;
  const fiscalCapAmount = passValue;
  const exemptFiscalAmount = Math.min(grossAmount, fiscalCapAmount);
  const taxableIrAmount = Math.max(grossAmount - exemptFiscalAmount, 0);
  const estimatedIrOnExcess = taxableIrAmount * (tmiRate / 100);
  const netAfterIr = netBeforeIr - estimatedIrOnExcess;

  return {
    regime,
    passValue,
    grossAmount,
    socialCapPass,
    socialCapAmount,
    fiscalCapPass,
    fiscalCapAmount,
    exclusionThresholdPass,
    isExcludedAboveThreshold,
    exemptSocialAmount,
    subjectToSocialAmount,
    band1PassTo2Pass,
    socialContributions,
    csgCrdsTotal,
    csgDeductible,
    csgCrdsNonDeductible,
    totalSocialDeductions,
    netBeforeIr,
    exemptFiscalAmount,
    taxableIrAmount,
    estimatedIrOnExcess,
    netAfterIr,
  };
}

/**
 * Computes full side-by-side comparison between Old Regime and New 2027 Reform Regime.
 */
export function computeReformComparison(params: {
  grossAmount: number;
  legalIndemnityBrut: number;
  annualGross: number;
  year: ReferenceYear;
  terminationType: TerminationType;
  activeRegime: LawRegime;
  tmiRate: number;
  socialContribRate: number;
}): ReformComparison {
  const passValue = getPassByYear(params.year);

  const oldRegime = computeRegimeBreakdown({
    regime: 'old',
    grossAmount: params.grossAmount,
    legalIndemnityBrut: params.legalIndemnityBrut,
    annualGross: params.annualGross,
    passValue,
    terminationType: params.terminationType,
    tmiRate: params.tmiRate,
    socialContribRate: params.socialContribRate,
  });

  const newRegime = computeRegimeBreakdown({
    regime: 'new_2027',
    grossAmount: params.grossAmount,
    legalIndemnityBrut: params.legalIndemnityBrut,
    annualGross: params.annualGross,
    passValue,
    terminationType: params.terminationType,
    tmiRate: params.tmiRate,
    socialContribRate: params.socialContribRate,
  });

  const extraSocialDeductions =
    newRegime.totalSocialDeductions - oldRegime.totalSocialDeductions;
  const extraCsgCrds = newRegime.csgCrdsTotal - oldRegime.csgCrdsTotal;
  const extraIrTax = newRegime.estimatedIrOnExcess - oldRegime.estimatedIrOnExcess;
  const netLossBeforeIr = newRegime.netBeforeIr - oldRegime.netBeforeIr;
  const netLossAfterIr = newRegime.netAfterIr - oldRegime.netAfterIr;

  // Compute the exact cost incurred specifically on the 1 PASS -> 2 PASS band
  const band1To2PassAmount = newRegime.band1PassTo2Pass;
  const band1To2PassExtraCost =
    band1To2PassAmount *
    ((params.socialContribRate + TOTAL_CSG_CRDS_RATE + params.tmiRate) / 100);

  return {
    year: params.year,
    passValue,
    terminationType: params.terminationType,
    activeRegime: params.activeRegime,
    tmiRate: params.tmiRate,
    socialContribRate: params.socialContribRate,
    oldRegime,
    newRegime,
    extraSocialDeductions,
    extraCsgCrds,
    extraIrTax,
    netLossBeforeIr,
    netLossAfterIr,
    band1To2PassAmount,
    band1To2PassExtraCost,
  };
}

export function runCalculation(params: {
  annualGross: number;
  seniorityYears: number;
  seniorityMonths: number;
  refMonths: number;
  incomeTaxRate: number;
  illFracFirst: number;
  illFracAfter: number;
  iclFracFirst: number;
  iclFracAfter: number;
  extraMultiplier: number | null;
  extraMinMonths: number;
  legalExtraFloor: number;
  legalExtraCeiling: number;
  reclassPreavisMonths: number;
  reclassPreavisRate: number;
  reclassPreavisUsed: number;
  reclassLeaveMonths: number;
  reclassLeaveRate: number;
  reclassLeaveUsed: number;
  reclassReducedRate: number;
  leaveCSGCRDSRate: number;
  leavePrevoyanceRate: number;
  leaveMutuelleRate: number;
  leaveRetraiteTARate: number;
  leaveRetraiteTBRate: number;
  leaveCETRate: number;
  trainingBonus: number;
  businessCreationBonus: number;
  baseMonthlyInput: number;
  legalRefMonthlyInput: number;
  extraRefMonthlyInput: number;
  locale: 'fr' | 'en';
  // 2027 Reform & Legal Regime parameters
  referenceYear?: ReferenceYear;
  activeRegime?: LawRegime;
  terminationType?: TerminationType;
  tmiRate?: number;
  socialContribRate?: number;
  manualIndemnityGross?: number;
}): CalculationResult {
  const {
    annualGross,
    seniorityYears,
    seniorityMonths,
    refMonths,
    incomeTaxRate,
    illFracFirst,
    illFracAfter,
    iclFracFirst,
    iclFracAfter,
    extraMultiplier,
    extraMinMonths,
    legalExtraFloor,
    legalExtraCeiling,
    reclassPreavisMonths,
    reclassPreavisRate,
    reclassPreavisUsed,
    reclassLeaveMonths,
    reclassLeaveRate,
    reclassLeaveUsed,
    reclassReducedRate,
    leaveCSGCRDSRate,
    leavePrevoyanceRate,
    leaveMutuelleRate,
    leaveRetraiteTARate,
    leaveRetraiteTBRate,
    leaveCETRate,
    trainingBonus,
    businessCreationBonus,
    baseMonthlyInput,
    legalRefMonthlyInput,
    extraRefMonthlyInput,
    locale,
    referenceYear = 2027,
    activeRegime = 'new_2027',
    terminationType = 'pdv_pse',
    tmiRate = 30,
    socialContribRate = DEFAULT_SOCIAL_CONTRIB_RATE,
    manualIndemnityGross = 0,
  } = params;

  const refMonthly = annualGross / Math.max(refMonths, 1);
  const baseMonthly = baseMonthlyInput > 0 ? baseMonthlyInput : refMonthly;
  const legalRefMonthly = legalRefMonthlyInput > 0 ? legalRefMonthlyInput : refMonthly;
  const extraRefMonthly = extraRefMonthlyInput > 0 ? extraRefMonthlyInput : refMonthly;
  const totalYears = seniorityYears + seniorityMonths / 12;

  const legal = computeLegalIndemnity(
    legalRefMonthly,
    seniorityYears,
    seniorityMonths,
    illFracFirst,
    illFracAfter,
    iclFracFirst,
    iclFracAfter,
    locale
  );

  const multiplier =
    extraMultiplier !== null ? extraMultiplier : getMultiplierBySeniority(totalYears);

  const extraRaw = computeExtraLegal(
    extraRefMonthly,
    totalYears,
    extraMinMonths,
    extraMultiplier,
    locale
  );

  const legalExtraSum = legal.amount + extraRaw.amount;
  const MIN_LEGAL_EXTRA = legalExtraFloor > 0 ? legalExtraFloor : null;
  const MAX_LEGAL_EXTRA = legalExtraCeiling > 0 ? legalExtraCeiling : null;
  const computedIndemnitiesBrut = clamp(legalExtraSum, MIN_LEGAL_EXTRA, MAX_LEGAL_EXTRA);

  // Use manual gross indemnity override if provided, otherwise use computed PDV package
  const legalExtraAdjusted =
    manualIndemnityGross > 0 ? manualIndemnityGross : computedIndemnitiesBrut;

  const reclass = computeReclassification(
    baseMonthly,
    reclassPreavisMonths,
    reclassPreavisRate,
    reclassPreavisUsed,
    legalRefMonthly,
    reclassLeaveMonths,
    reclassLeaveRate,
    reclassLeaveUsed,
    reclassReducedRate,
    leaveCSGCRDSRate,
    leavePrevoyanceRate,
    leaveMutuelleRate,
    leaveRetraiteTARate,
    leaveRetraiteTBRate,
    leaveCETRate,
    locale
  );

  const totalBrut =
    legalExtraAdjusted + reclass.amount + trainingBonus + businessCreationBonus;

  const legalAdjusted = Math.min(legal.amount, legalExtraAdjusted);
  const extraAdjusted = Math.max(legalExtraAdjusted - legalAdjusted, 0);

  // Compute full comparison between Old Regime and New 2027 Reform Regime
  const comparison = computeReformComparison({
    grossAmount: legalExtraAdjusted,
    legalIndemnityBrut: legalAdjusted,
    annualGross,
    year: referenceYear,
    terminationType,
    activeRegime,
    tmiRate,
    socialContribRate,
  });

  // Active regime breakdown drives the main severance hero figures
  const activeBreakdown =
    activeRegime === 'new_2027' ? comparison.newRegime : comparison.oldRegime;

  // Severance totals according to active regime
  const totalIndemnitesBrut = legalExtraAdjusted;
  const totalIndemnitesNet = activeBreakdown.netBeforeIr;
  const totalIndemnitesNetNet = activeBreakdown.netAfterIr;

  // Split legal vs extra net proportionally for summary display
  const totalIndemnityRatio =
    totalIndemnitesBrut > 0 ? totalIndemnitesNet / totalIndemnitesBrut : 1;
  const legalNet =
    activeRegime === 'old' && !activeBreakdown.isExcludedAboveThreshold
      ? legalAdjusted
      : legalAdjusted * totalIndemnityRatio;
  const extraNet = Math.max(totalIndemnitesNet - legalNet, 0);

  // Notice period: standard charges (23%), subject to income tax
  const PREAVIS_CHARGES_RATE = 23;
  const preavisNet =
    reclass.preavisAmountBrut > 0
      ? reclass.preavisAmountBrut - reclass.preavisAmountBrut * (PREAVIS_CHARGES_RATE / 100)
      : 0;

  // Reclassification leave: reduced charges, subject to income tax
  const leaveNet = reclass.leaveAmountNet || 0;

  // Optional bonuses: no social charges, subject to income tax
  const primesNet = trainingBonus + businessCreationBonus;

  // Total Net before income tax
  const totalNet = totalIndemnitesNet + preavisNet + leaveNet + primesNet;

  // Income tax on severance (from active regime) + notice + leave + bonuses
  const legalNetNet =
    totalIndemnitesNet > 0
      ? totalIndemnitesNetNet * (legalNet / totalIndemnitesNet)
      : 0;
  const extraNetNet = Math.max(totalIndemnitesNetNet - legalNetNet, 0);

  const preavisNetNet =
    preavisNet > 0 ? preavisNet - preavisNet * (incomeTaxRate / 100) : 0;
  const leaveNetNet = leaveNet > 0 ? leaveNet - leaveNet * (incomeTaxRate / 100) : 0;
  const primesNetNet =
    primesNet > 0 ? primesNet - primesNet * (incomeTaxRate / 100) : 0;

  // Total Net-Net after income tax
  const totalNetNet =
    totalIndemnitesNetNet + preavisNetNet + leaveNetNet + primesNetNet;

  const newRegime = comparison.newRegime;
  const oldRegime = comparison.oldRegime;

  const reform: ReformResult = {
    passValue: comparison.passValue,
    exemptAmount: newRegime.exemptSocialAmount,
    taxableSupra: newRegime.subjectToSocialAmount,
    taxableLegal: Math.min(legalAdjusted, newRegime.subjectToSocialAmount),
    taxableExtra: Math.max(newRegime.subjectToSocialAmount - legalAdjusted, 0),
    socialCharges: newRegime.socialContributions,
    csgCrds: newRegime.csgCrdsTotal,
    netBeforeIr: newRegime.netBeforeIr,
    incomeTax: newRegime.estimatedIrOnExcess,
    netNet: newRegime.netAfterIr,
    currentNetNet: oldRegime.netAfterIr,
    delta: comparison.netLossAfterIr,
    comparison,
  };

  const chargesDeducted = totalBrut - totalNet;
  const incomeTaxDeducted = totalNet - totalNetNet;
  const taxableAmount =
    activeBreakdown.taxableIrAmount + preavisNet + leaveNet + primesNet;

  // Detailed Period totals
  const preavisPeriodBrut = reclass.preavisTotalPeriodBrut || 0;
  const preavisPeriodNet = preavisPeriodBrut * (1 - PREAVIS_CHARGES_RATE / 100);
  const preavisPeriodNetNet = preavisPeriodNet * (1 - incomeTaxRate / 100);

  const leaveChargeRatePct =
    reclass.leaveAmountBrut > 0
      ? (reclass.leaveTotalCharges / reclass.leaveAmountBrut) * 100
      : leaveCSGCRDSRate +
        leavePrevoyanceRate +
        leaveMutuelleRate +
        leaveRetraiteTARate +
        leaveRetraiteTBRate +
        leaveCETRate;

  const leaveEffectuesBrut = reclass.leaveEffectuesBrut || 0;
  const leaveEffectuesNet = leaveEffectuesBrut * (1 - leaveChargeRatePct / 100);
  const leaveEffectuesNetNet = leaveEffectuesNet * (1 - incomeTaxRate / 100);

  const leaveNonEffectuesBrut = reclass.leaveNonEffectuesBrut || 0;
  let leaveNonEffectuesNet = 0;
  let leaveNonEffectuesNetNet = 0;
  if (leaveNonEffectuesBrut > 0 && reclass.leaveAmountBrut > 0) {
    const ratio = leaveNonEffectuesBrut / reclass.leaveAmountBrut;
    leaveNonEffectuesNet = leaveNet * ratio;
    leaveNonEffectuesNetNet = leaveNetNet * ratio;
  }

  return {
    refMonthly,
    baseMonthly,
    legalRefMonthly,
    extraRefMonthly,
    totalYears,
    legal,
    multiplier,
    extraRaw,
    legalExtraSum,
    legalExtraAdjusted,
    reclass,
    totalBrut,
    legalAdjusted,
    extraAdjusted,
    legalNet,
    extraNet,
    preavisNet,
    leaveNet,
    primesNet,
    totalNet,
    legalNetNet,
    extraNetNet,
    preavisNetNet,
    leaveNetNet,
    primesNetNet,
    totalNetNet,
    totalIndemnitesBrut,
    totalIndemnitesNet,
    totalIndemnitesNetNet,
    chargesDeducted,
    incomeTaxDeducted,
    taxableAmount,
    preavisPeriodBrut,
    preavisPeriodNet,
    preavisPeriodNetNet,
    leaveEffectuesBrut,
    leaveEffectuesNet,
    leaveEffectuesNetNet,
    leaveNonEffectuesBrut,
    leaveNonEffectuesNet,
    leaveNonEffectuesNetNet,
    reform,
  };
}
