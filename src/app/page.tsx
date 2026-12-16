// src/app/page.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, RotateCcw, Scale } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  runCalculation,
  getFloorBySeniority,
  getMultiplierBySeniority,
  DEFAULT_SOCIAL_CONTRIB_RATE,
  LawRegime,
  ReferenceYear,
  TerminationType,
} from '@/lib/calculations';
import CalculatorForm from './components/CalculatorForm';
import CalculatorResults from './components/CalculatorResults';

// Helper function to read persisted state from localStorage safely
const getInitialValue = <T,>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const saved = localStorage.getItem('pdv_calculator_inputs');
    if (saved) {
      const data = JSON.parse(saved);
      if (data[key] !== undefined) {
        return data[key] as T;
      }
    }
  } catch (e) {
    console.error('Failed to load initial input from localStorage', e);
  }
  return defaultValue;
};

export default function Home() {
  const { t, language } = useLanguage();

  // Basic input states
  const [annualGross, setAnnualGross] = useState<number>(() => getInitialValue('annualGross', 48000));
  const [seniorityYears, setSeniorityYears] = useState<number>(() => getInitialValue('seniorityYears', 8));
  const [seniorityMonths, setSeniorityMonths] = useState<number>(() => getInitialValue('seniorityMonths', 0));
  const [refMonths, setRefMonths] = useState<number>(() => getInitialValue('refMonths', 12));
  const [incomeTaxRate, setIncomeTaxRate] = useState<number>(() => getInitialValue('incomeTaxRate', 14.5));
  
  // Reference salary overrides
  const [baseMonthlyInput, setBaseMonthlyInput] = useState<number>(() => getInitialValue('baseMonthlyInput', 0));
  const [legalRefMonthlyInput, setLegalRefMonthlyInput] = useState<number>(() => getInitialValue('legalRefMonthlyInput', 0));
  const [extraRefMonthlyInput, setExtraRefMonthlyInput] = useState<number>(() => getInitialValue('extraRefMonthlyInput', 0));

  // Reclassification & Leave
  const [reclassPreavisMonths, setReclassPreavisMonths] = useState<number>(() => getInitialValue('reclassPreavisMonths', 3));
  const [reclassPreavisRate, setReclassPreavisRate] = useState<number>(() => getInitialValue('reclassPreavisRate', 100));
  const [reclassPreavisUsed, setReclassPreavisUsed] = useState<number>(() => getInitialValue('reclassPreavisUsed', 0));
  const [reclassLeaveMonths, setReclassLeaveMonths] = useState<number>(() => getInitialValue('reclassLeaveMonths', 9));
  const [reclassLeaveRate, setReclassLeaveRate] = useState<number>(() => getInitialValue('reclassLeaveRate', 80));
  const [reclassLeaveUsed, setReclassLeaveUsed] = useState<number>(() => getInitialValue('reclassLeaveUsed', 0));
  const [reclassReducedRate, setReclassReducedRate] = useState<number>(() => getInitialValue('reclassReducedRate', 80));

  // Social Charges
  const [leaveCSGCRDSRate, setLeaveCSGCRDSRate] = useState<number>(() => getInitialValue('leaveCSGCRDSRate', 6.7));
  const [leavePrevoyanceRate, setLeavePrevoyanceRate] = useState<number>(() => getInitialValue('leavePrevoyanceRate', 0.8));
  const [leaveMutuelleRate, setLeaveMutuelleRate] = useState<number>(() => getInitialValue('leaveMutuelleRate', 0));
  const [leaveRetraiteTARate, setLeaveRetraiteTARate] = useState<number>(() => getInitialValue('leaveRetraiteTARate', 4.9));
  const [leaveRetraiteTBRate, setLeaveRetraiteTBRate] = useState<number>(() => getInitialValue('leaveRetraiteTBRate', 9.7));
  const [leaveCETRate, setLeaveCETRate] = useState<number>(() => getInitialValue('leaveCETRate', 0.1));

  // Extra legal parameters
  const [isManualMultiplier, setIsManualMultiplier] = useState<boolean>(() => getInitialValue('isManualMultiplier', false));
  const [extraMultiplier, setExtraMultiplier] = useState<number>(() => getInitialValue('extraMultiplier', 1.0));
  const [extraMinMonths, setExtraMinMonths] = useState<number>(() => getInitialValue('extraMinMonths', 0));
  
  const [isManualFloor, setIsManualFloor] = useState<boolean>(() => getInitialValue('isManualFloor', false));
  const [legalExtraFloor, setLegalExtraFloor] = useState<number>(() => getInitialValue('legalExtraFloor', 90000));
  const [legalExtraCeiling, setLegalExtraCeiling] = useState<number>(() => getInitialValue('legalExtraCeiling', 300000));

  // Legal fractions
  const [illFracFirst, setIllFracFirst] = useState<number>(() => getInitialValue('illFracFirst', 0.25));
  const [illFracAfter, setIllFracAfter] = useState<number>(() => getInitialValue('illFracAfter', 0.33));
  const [iclFracFirst, setIclFracFirst] = useState<number>(() => getInitialValue('iclFracFirst', 0.25));
  const [iclFracAfter, setIclFracAfter] = useState<number>(() => getInitialValue('iclFracAfter', 0.33));

  // Bonuses
  const [trainingBonusEnabled, setTrainingBonusEnabled] = useState<boolean>(() => getInitialValue('trainingBonusEnabled', false));
  const [trainingBonus, setTrainingBonus] = useState<number>(() => getInitialValue('trainingBonus', 10000));
  const [businessCreationBonusEnabled, setBusinessCreationBonusEnabled] = useState<boolean>(() => getInitialValue('businessCreationBonusEnabled', false));
  const [businessCreationBonus, setBusinessCreationBonus] = useState<number>(() => getInitialValue('businessCreationBonus', 20000));

  // Legal Regime & 2027 Reform (PLFSS 2027 art. 6 & PLF 2027 art. 2)
  const [referenceYear, setReferenceYear] = useState<ReferenceYear>(() => getInitialValue('referenceYear', 2027));
  const [activeRegime, setActiveRegime] = useState<LawRegime>(() => getInitialValue('activeRegime', 'new_2027'));
  const [terminationType, setTerminationType] = useState<TerminationType>(() => getInitialValue('terminationType', 'pdv_pse'));
  const [tmiRate, setTmiRate] = useState<number>(() => getInitialValue('tmiRate', 30));
  const [socialContribRate, setSocialContribRate] = useState<number>(() => getInitialValue('socialContribRate', DEFAULT_SOCIAL_CONTRIB_RATE));
  const [manualIndemnityGross, setManualIndemnityGross] = useState<number>(() => getInitialValue('manualIndemnityGross', 0));

  // Derived Seniority / Calculations
  const totalYears = useMemo(() => {
    return seniorityYears + seniorityMonths / 12;
  }, [seniorityYears, seniorityMonths]);

  const autoFloor = useMemo(() => {
    return getFloorBySeniority(totalYears);
  }, [totalYears]);

  const autoMultiplier = useMemo(() => {
    return getMultiplierBySeniority(totalYears);
  }, [totalYears]);

  // Adjust automatic suggested values during render if user has not edited them
  if (!isManualFloor && legalExtraFloor !== autoFloor) {
    setLegalExtraFloor(autoFloor);
  }

  if (!isManualMultiplier && extraMultiplier !== autoMultiplier) {
    setExtraMultiplier(autoMultiplier);
  }

  // Save states to localStorage on state changes
  useEffect(() => {
    try {
      const data = {
        annualGross,
        incomeTaxRate,
        seniorityYears,
        seniorityMonths,
        refMonths,
        baseMonthlyInput,
        legalRefMonthlyInput,
        extraRefMonthlyInput,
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
        isManualMultiplier,
        extraMultiplier,
        extraMinMonths,
        isManualFloor,
        legalExtraFloor,
        legalExtraCeiling,
        illFracFirst,
        illFracAfter,
        iclFracFirst,
        iclFracAfter,
        trainingBonusEnabled,
        trainingBonus,
        businessCreationBonusEnabled,
        businessCreationBonus,
        referenceYear,
        activeRegime,
        terminationType,
        tmiRate,
        socialContribRate,
        manualIndemnityGross,
      };
      localStorage.setItem('pdv_calculator_inputs', JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save inputs to localStorage', e);
    }
  }, [
    annualGross,
    incomeTaxRate,
    seniorityYears,
    seniorityMonths,
    refMonths,
    baseMonthlyInput,
    legalRefMonthlyInput,
    extraRefMonthlyInput,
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
    isManualMultiplier,
    extraMultiplier,
    extraMinMonths,
    isManualFloor,
    legalExtraFloor,
    legalExtraCeiling,
    illFracFirst,
    illFracAfter,
    iclFracFirst,
    iclFracAfter,
    trainingBonusEnabled,
    trainingBonus,
    businessCreationBonusEnabled,
    businessCreationBonus,
    referenceYear,
    activeRegime,
    terminationType,
    tmiRate,
    socialContribRate,
    manualIndemnityGross,
  ]);

  // Keep leave used clamped under leave months
  const activeLeaveUsed = useMemo(() => {
    return Math.min(reclassLeaveUsed, reclassLeaveMonths);
  }, [reclassLeaveUsed, reclassLeaveMonths]);

  // Run calculation reactively
  const results = useMemo(() => {
    if ((annualGross <= 0 && manualIndemnityGross <= 0) || seniorityYears < 0 || seniorityMonths < 0) {
      return null;
    }
    
    return runCalculation({
      annualGross,
      seniorityYears,
      seniorityMonths,
      refMonths,
      incomeTaxRate,
      illFracFirst,
      illFracAfter,
      iclFracFirst,
      iclFracAfter,
      extraMultiplier: extraMultiplier,
      extraMinMonths,
      legalExtraFloor,
      legalExtraCeiling,
      reclassPreavisMonths,
      reclassPreavisRate,
      reclassPreavisUsed,
      reclassLeaveMonths,
      reclassLeaveRate,
      reclassLeaveUsed: activeLeaveUsed,
      reclassReducedRate,
      leaveCSGCRDSRate,
      leavePrevoyanceRate,
      leaveMutuelleRate,
      leaveRetraiteTARate,
      leaveRetraiteTBRate,
      leaveCETRate,
      trainingBonus: trainingBonusEnabled ? trainingBonus : 0,
      businessCreationBonus: businessCreationBonusEnabled ? businessCreationBonus : 0,
      baseMonthlyInput,
      legalRefMonthlyInput,
      extraRefMonthlyInput,
      locale: language,
      referenceYear,
      activeRegime,
      terminationType,
      tmiRate,
      socialContribRate,
      manualIndemnityGross,
    });
  }, [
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
    activeLeaveUsed,
    reclassReducedRate,
    leaveCSGCRDSRate,
    leavePrevoyanceRate,
    leaveMutuelleRate,
    leaveRetraiteTARate,
    leaveRetraiteTBRate,
    leaveCETRate,
    trainingBonusEnabled,
    trainingBonus,
    businessCreationBonusEnabled,
    businessCreationBonus,
    baseMonthlyInput,
    legalRefMonthlyInput,
    extraRefMonthlyInput,
    language,
    referenceYear,
    activeRegime,
    terminationType,
    tmiRate,
    socialContribRate,
    manualIndemnityGross,
  ]);

  // Reset Handler
  const handleReset = () => {
    setAnnualGross(48000);
    setSeniorityYears(8);
    setSeniorityMonths(0);
    setRefMonths(12);
    setIncomeTaxRate(14.5);
    setBaseMonthlyInput(0);
    setLegalRefMonthlyInput(0);
    setExtraRefMonthlyInput(0);
    setReclassPreavisMonths(3);
    setReclassPreavisRate(100);
    setReclassPreavisUsed(0);
    setReclassLeaveMonths(9);
    setReclassLeaveRate(80);
    setReclassLeaveUsed(0);
    setReclassReducedRate(80);
    setLeaveCSGCRDSRate(6.7);
    setLeavePrevoyanceRate(0.8);
    setLeaveMutuelleRate(0);
    setLeaveRetraiteTARate(4.9);
    setLeaveRetraiteTBRate(9.7);
    setLeaveCETRate(0.1);
    setIsManualMultiplier(false);
    setIsManualFloor(false);
    setExtraMinMonths(0);
    setLegalExtraCeiling(300000);
    setIllFracFirst(0.25);
    setIllFracAfter(0.33);
    setIclFracFirst(0.25);
    setIclFracAfter(0.33);
    setTrainingBonusEnabled(false);
    setTrainingBonus(10000);
    setBusinessCreationBonusEnabled(false);
    setBusinessCreationBonus(20000);
    setReferenceYear(2027);
    setActiveRegime('new_2027');
    setTerminationType('pdv_pse');
    setTmiRate(30);
    setSocialContribRate(DEFAULT_SOCIAL_CONTRIB_RATE);
    setManualIndemnityGross(0);
  };

  // Helper to format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6 animate-fade-in">
      
      {/* Page Title & Reset Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
            {t('app_title')}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-xl font-medium">
            {t('app_subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-sm transition-all focus:outline-none"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('reset')}
          </button>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="flex gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 text-amber-900 dark:text-amber-400 text-xs font-semibold leading-relaxed shadow-sm">
        <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500" />
        <div>
          <span className="font-extrabold">{t('indicative_note')}</span> {t('indicative_note_text')}
        </div>
      </div>

      {/* 2027 Legislative Reform Warning Banner (49.3) */}
      <div className="flex gap-3 p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-500/5 border border-indigo-200 dark:border-indigo-500/20 text-indigo-950 dark:text-indigo-300 text-xs font-semibold leading-relaxed shadow-sm">
        <Scale className="w-5 h-5 flex-shrink-0 text-indigo-500" />
        <div>
          <span className="font-extrabold">{t('reform_banner_title')}</span> {t('reform_banner_text')}
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form (7 Cols) */}
        <div className="lg:col-span-7">
          <CalculatorForm
            annualGross={annualGross}
            setAnnualGross={setAnnualGross}
            incomeTaxRate={incomeTaxRate}
            setIncomeTaxRate={setIncomeTaxRate}
            seniorityYears={seniorityYears}
            setSeniorityYears={setSeniorityYears}
            seniorityMonths={seniorityMonths}
            setSeniorityMonths={setSeniorityMonths}
            refMonths={refMonths}
            setRefMonths={setRefMonths}
            baseMonthlyInput={baseMonthlyInput}
            setBaseMonthlyInput={setBaseMonthlyInput}
            legalRefMonthlyInput={legalRefMonthlyInput}
            setLegalRefMonthlyInput={setLegalRefMonthlyInput}
            extraRefMonthlyInput={extraRefMonthlyInput}
            setExtraRefMonthlyInput={setExtraRefMonthlyInput}
            isManualMultiplier={isManualMultiplier}
            setIsManualMultiplier={setIsManualMultiplier}
            extraMultiplier={extraMultiplier}
            setExtraMultiplier={setExtraMultiplier}
            extraMinMonths={extraMinMonths}
            setExtraMinMonths={setExtraMinMonths}
            isManualFloor={isManualFloor}
            setIsManualFloor={setIsManualFloor}
            legalExtraFloor={legalExtraFloor}
            setLegalExtraFloor={setLegalExtraFloor}
            legalExtraCeiling={legalExtraCeiling}
            setLegalExtraCeiling={setLegalExtraCeiling}
            reclassPreavisMonths={reclassPreavisMonths}
            setReclassPreavisMonths={setReclassPreavisMonths}
            reclassPreavisRate={reclassPreavisRate}
            setReclassPreavisRate={setReclassPreavisRate}
            reclassPreavisUsed={reclassPreavisUsed}
            setReclassPreavisUsed={setReclassPreavisUsed}
            reclassLeaveMonths={reclassLeaveMonths}
            setReclassLeaveMonths={setReclassLeaveMonths}
            reclassLeaveRate={reclassLeaveRate}
            setReclassLeaveRate={setReclassLeaveRate}
            reclassLeaveUsed={reclassLeaveUsed}
            setReclassLeaveUsed={setReclassLeaveUsed}
            reclassReducedRate={reclassReducedRate}
            setReclassReducedRate={setReclassReducedRate}
            leaveCSGCRDSRate={leaveCSGCRDSRate}
            setLeaveCSGCRDSRate={setLeaveCSGCRDSRate}
            leavePrevoyanceRate={leavePrevoyanceRate}
            setLeavePrevoyanceRate={setLeavePrevoyanceRate}
            leaveMutuelleRate={leaveMutuelleRate}
            setLeaveMutuelleRate={setLeaveMutuelleRate}
            leaveRetraiteTARate={leaveRetraiteTARate}
            setLeaveRetraiteTARate={setLeaveRetraiteTARate}
            leaveRetraiteTBRate={leaveRetraiteTBRate}
            setLeaveRetraiteTBRate={setLeaveRetraiteTBRate}
            leaveCETRate={leaveCETRate}
            setLeaveCETRate={setLeaveCETRate}
            illFracFirst={illFracFirst}
            setIllFracFirst={setIllFracFirst}
            illFracAfter={illFracAfter}
            setIllFracAfter={setIllFracAfter}
            iclFracFirst={iclFracFirst}
            setIclFracFirst={setIclFracFirst}
            iclFracAfter={iclFracAfter}
            setIclFracAfter={setIclFracAfter}
            trainingBonusEnabled={trainingBonusEnabled}
            setTrainingBonusEnabled={setTrainingBonusEnabled}
            trainingBonus={trainingBonus}
            setTrainingBonus={setTrainingBonus}
            businessCreationBonusEnabled={businessCreationBonusEnabled}
            setBusinessCreationBonusEnabled={setBusinessCreationBonusEnabled}
            businessCreationBonus={businessCreationBonus}
            setBusinessCreationBonus={setBusinessCreationBonus}
            referenceYear={referenceYear}
            setReferenceYear={setReferenceYear}
            activeRegime={activeRegime}
            setActiveRegime={setActiveRegime}
            terminationType={terminationType}
            setTerminationType={setTerminationType}
            tmiRate={tmiRate}
            setTmiRate={setTmiRate}
            socialContribRate={socialContribRate}
            setSocialContribRate={setSocialContribRate}
            manualIndemnityGross={manualIndemnityGross}
            setManualIndemnityGross={setManualIndemnityGross}
            autoFloor={autoFloor}
            autoMultiplier={autoMultiplier}
            formatCurrency={formatCurrency}
          />
        </div>

        {/* Right Results (5 Cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <CalculatorResults
            results={results}
            formatCurrency={formatCurrency}
          />
        </div>

      </div>

    </div>
  );
}
