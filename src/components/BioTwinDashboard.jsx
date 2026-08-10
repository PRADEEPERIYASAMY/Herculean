import React, { useState } from 'react';
import { Info, Activity, ChevronDown, ChevronUp, Flame, Shield, Brain, Wind, List, Droplet, Zap, Heart, DollarSign, ChevronLeft, Copy, Edit } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getDailyPercentage, dailyValues } from '../utils/dailyValues';
import { formatNutrition } from '../utils/nutritionHelpers';
import { NUTRIENT_INFO, getNutrientInfo, getBarColor, getDVTextColor } from '../utils/nutrientInfo';
import { useUser } from '../contexts/UserContext';
import InfoTooltip from './InfoTooltip';

// ─── Progress Row ─────────────────────────────────────────────────────────────
const ProgressRow = ({ label, value, max, unit, dv, goodIfHigh = true, nutrientKey, profile }) => {
    const safeVal = value || 0;
    const safeMax = max || 100;
    const pct = Math.min((safeVal / safeMax) * 100, 100);
    const barFill = getBarColor(dv, goodIfHigh);
    const dvColor = getDVTextColor(dv, goodIfHigh);

    return (
        <div className="py-2.5 border-b border-zinc-800 last:border-0">
            <div className="flex items-center justify-between mb-1.5">
                <span className="text-[12px] text-zinc-400 leading-none">{label}</span>
                <div className="flex items-center gap-2">
                    <span className="text-[12px] font-mono text-zinc-200 tabular-nums">
                        {formatNutrition(safeVal)}<span className="text-zinc-600 ml-0.5 text-[10px]">{unit}</span>
                    </span>
                    {dv !== null && dv !== undefined && (
                        <span className={`text-[11px] font-semibold tabular-nums leading-none ${dvColor}`}>{dv}%</span>
                    )}
                    {nutrientKey && <InfoTooltip nutrientKey={nutrientKey} value={safeVal} unit={unit} dv={dv} text={profile?.lastAnalysis?.justifications?.[nutrientKey]} />}
                </div>
            </div>
            <div className="h-[3px] w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className={`h-full ${barFill} rounded-full transition-all duration-500`}
                    style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
};

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ icon: Icon, label }) => (
    <div className="flex items-center gap-2.5 mb-4">
        {Icon && <Icon size={13} className="text-zinc-500 flex-shrink-0" />}
        <h4 className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">{label}</h4>
        <div className="flex-1 h-px bg-zinc-800" />
    </div>
);

// ─── Stat Block ───────────────────────────────────────────────────────────────
const StatBlock = ({ label, value, sub, nutrientKey, profile }) => (
    <div className="bg-zinc-900 border border-[#1e1e22] rounded-xl p-3">
        <div className="flex justify-between items-start mb-1.5">
            <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-medium">{label}</p>
            {nutrientKey && <InfoTooltip nutrientKey={nutrientKey} text={profile?.lastAnalysis?.justifications?.[nutrientKey]} />}
        </div>
        <p className="text-base font-semibold font-mono text-zinc-100 leading-none">{value}</p>
        {sub && <p className="text-[10px] text-zinc-600 mt-1 leading-snug">{sub}</p>}
    </div>
);

// ─── Accordion Section ────────────────────────────────────────────────────────
const AccordionSection = ({ id, label, expandedSections, toggleSection, children }) => {
    const isOpen = expandedSections[id];
    return (
        <div className="border-b border-zinc-800 last:border-0">
            <button
                onClick={() => toggleSection(id)}
                className="w-full flex justify-between items-center py-3 text-left group"
            >
                <span className="text-[12px] font-medium text-zinc-300 group-hover:text-zinc-100 transition-colors">{label}</span>
                <ChevronDown size={13} className={`text-zinc-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && <div className="pb-3">{children}</div>}
        </div>
    );
};

// ─── Score Ring ───────────────────────────────────────────────────────────────
const ScoreRing = ({ value, color, label, nutrientKey, profile }) => {
    const safe = Math.max(0, Math.min(value || 0, 10));
    const d = [{ value: safe }, { value: Math.max(10 - safe, 0.01) }];
    return (
        <div className="flex flex-col items-center gap-1">
            <div className="relative w-14 h-14">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={d} cx="50%" cy="50%" innerRadius={20} outerRadius={26}
                            startAngle={90} endAngle={-270} dataKey="value" stroke="none">
                            <Cell fill={color} />
                            <Cell fill="#1e1e22" />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[11px] font-bold font-mono text-white tabular-nums">{safe.toFixed(1)}</span>
                </div>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[9px] uppercase tracking-widest font-semibold text-zinc-500">{label}</span>
                {nutrientKey && <InfoTooltip nutrientKey={nutrientKey} dv={null} text={profile?.lastAnalysis?.justifications?.[nutrientKey]} />}
            </div>
        </div>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const BioTwinDashboard = ({ data, userTargets, onBack, onCopy, onEdit, onDelete }) => {
    const { profile } = useUser();
    const [activeTab, setActiveTab] = useState('overview');
    const [expandedSections, setExpandedSections] = useState({});

    if (!data) return null;

    const toggleSection = (id) =>
        setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));

    // DV calculation with user target override
    const getDV = (key, val, inputUnit = '') => {
        if (!val) return null;
        let v = val;
        const mgTargets = ['zinc', 'iron', 'copper', 'manganese', 'fluoride', 'boron', 'silicon', 'lithium', 'selenium'];
        const ck = key.split('.').pop();
        if (inputUnit === 'mcg' && mgTargets.includes(ck)) v = val / 1000;
        if (userTargets) {
            let t = null;
            if (key === 'calories_kcal' && userTargets.calories?.target) t = userTargets.calories.target;
            else if (key === 'total_protein_g' && userTargets.macros_g?.protein) t = userTargets.macros_g.protein;
            else if (key === 'total_fat_g' && userTargets.macros_g?.fat) t = userTargets.macros_g.fat;
            else if ((key === 'net_carbs_g' || key === 'carbs') && userTargets.macros_g?.carbs) t = userTargets.macros_g.carbs;
            else if (userTargets.micros_mg?.[ck]) t = userTargets.micros_mg[ck];
            if (t) return Math.round((v / t) * 100);
        }
        return getDailyPercentage(key, v);
    };

    const getDVMax = (key, fallback = 100) => {
        const ck = key.split('.').pop();
        return dailyValues[ck] || fallback;
    };

    // Data extraction
    const energy = data.energy_and_metabolism || {};
    const perf = data.athletic_performance_matrix || {};
    const protein = data.protein_and_collagen_profile || {};
    const lipids = data.lipid_optimization || {};
    const micros = data.micronutrient_optimization || {};
    const bioactives = data.bioactive_payload || {};
    const system = data.system_specific_health || {};
    const scores = data.calculated_insights || {};
    const financials = data.financials || {};
    
    // Calculate precise serving cost based on bought weight and serving amount
    const servingCost = (financials.price > 0 && financials.weight > 0 && data.servingSize?.amount > 0)
        ? (financials.price * (data.servingSize.amount / financials.weight))
        : (financials.price || 0);

    // Score calculations
    const safeP = (val, target) => target > 0 ? Math.min((val || 0) / target, 1) : 0;
    const targetProtein = userTargets?.macros_g?.protein || 150;

    const anabolicScore = parseFloat(Math.min((
        safeP(protein.total_protein_g, targetProtein) * 4 +
        safeP(perf.anabolic_support_mg?.creatine, 5000) * 3 +
        safeP(protein.essential_aminos_mg?.leucine, 3000) * 3
    ), 10).toFixed(1));

    const recoveryScore = parseFloat(Math.min((
        safeP(micros.electrolytes_mg?.magnesium, 420) * 3 +
        safeP(protein.recovery_aminos_mg?.glutamine, 5000) * 3 +
        safeP((lipids.omega_3_breakdown_mg?.epa || 0) + (lipids.omega_3_breakdown_mg?.dha || 0), 2000) * 2 +
        safeP(micros.electrolytes_mg?.potassium, 4700) * 2
    ), 10).toFixed(1));

    const vitalityScore = scores.sexual_vitality_score > 0
        ? parseFloat(scores.sexual_vitality_score.toFixed(1))
        : parseFloat(Math.min((
            safeP((micros.trace_minerals_mcg?.zinc || 0) / 1000, 11) * 3 +
            safeP(bioactives.sexual_vitality_mg?.maca_alkaloids, 500) * 3 +
            safeP(bioactives.sexual_vitality_mg?.phenylethylamine_pea, 300) * 2 +
            safeP((micros.trace_minerals_mcg?.boron || 0) / 1000, 3) * 2
        ), 10).toFixed(1));

    // ─── Tabs ─────────────────────────────────────────────────────────────────
    const renderOverview = () => (
        <div className="space-y-8">
            <div>
                <SectionHeader icon={Flame} label="Energy & Macros" />
                <div>
                    {servingCost > 0 && (
                        <div className="py-2.5 border-b border-zinc-800 flex items-center justify-between">
                            <span className="text-[12px] text-zinc-400">Serving Cost</span>
                            <div className="flex items-center gap-2">
                                <span className="text-[12px] font-mono font-semibold text-emerald-400 tabular-nums">
                                    {financials.currency || '$'}{servingCost.toFixed(2)}
                                </span>
                                <span className="relative group inline-flex items-center cursor-help">
                                    <Info size={10} className="text-zinc-700 group-hover:text-zinc-400 transition-colors" />
                                    <div className="absolute right-0 bottom-full mb-2.5 z-[200] pointer-events-none hidden group-hover:block">
                                        <div className="w-56 bg-zinc-900 border border-[#2a2a2e] rounded-2xl p-4 shadow-2xl">
                                            <p className="text-zinc-100 font-semibold text-[12px] mb-2">Serving Cost</p>
                                            <p className="text-zinc-400 text-[11px] leading-relaxed">
                                                Estimated cost per serving, calculated from the ingredient price and weight entered in the nutritional profile.
                                                Propagates to recipe and daily plan totals.
                                            </p>
                                        </div>
                                    </div>
                                </span>
                            </div>
                        </div>
                    )}
                    <ProgressRow label="Calories" value={energy.calories_kcal} max={getDVMax('calories_kcal', 2000)} unit="kcal" dv={getDV('calories_kcal', energy.calories_kcal)} nutrientKey="calories_kcal" />
                    <ProgressRow label="Protein" value={protein.total_protein_g} max={getDVMax('total_protein_g', 150)} unit="g" dv={getDV('total_protein_g', protein.total_protein_g)} nutrientKey="total_protein_g" />
                    <ProgressRow label="Total Fat" value={lipids.total_fat_g} max={getDVMax('total_fat_g', 78)} unit="g" dv={getDV('total_fat_g', lipids.total_fat_g)} goodIfHigh={null} nutrientKey="total_fat_g" />
                    <ProgressRow label="Net Carbs" value={energy.glycemic_profile?.net_carbs_g} max={getDVMax('net_carbs_g', 275)} unit="g" dv={getDV('net_carbs_g', energy.glycemic_profile?.net_carbs_g)} goodIfHigh={null} nutrientKey="net_carbs_g" />
                    <ProgressRow label="Sugar" value={energy.glycemic_profile?.sugar_g} max={50} unit="g" dv={energy.glycemic_profile?.sugar_g ? Math.round((energy.glycemic_profile.sugar_g / 36) * 100) : null} goodIfHigh={false} nutrientKey="sugar_g" />
                    <ProgressRow label="Fiber" value={(system.digestive_transit?.fiber_breakdown_g?.soluble || 0) + (system.digestive_transit?.fiber_breakdown_g?.insoluble || 0)} max={getDVMax('fiber_g', 28)} unit="g" dv={getDV('fiber_g', (system.digestive_transit?.fiber_breakdown_g?.soluble || 0) + (system.digestive_transit?.fiber_breakdown_g?.insoluble || 0))} nutrientKey="fiber_g" />
                    <ProgressRow label="Cholesterol" value={lipids.cholesterol_mg} max={getDVMax('cholesterol_mg', 300)} unit="mg" dv={getDV('cholesterol_mg', lipids.cholesterol_mg)} goodIfHigh={false} nutrientKey="cholesterol_mg" />
                    <ProgressRow label="Trans Fat" value={lipids.inflammatory_profile?.trans_fats_g} max={2} unit="g" dv={lipids.inflammatory_profile?.trans_fats_g ? Math.round((lipids.inflammatory_profile.trans_fats_g / 2) * 100) : null} goodIfHigh={false} nutrientKey="trans_fats_g" />
                    <ProgressRow label="Sodium" value={micros.electrolytes_mg?.sodium} max={getDVMax('sodium', 2300)} unit="mg" dv={getDV('sodium', micros.electrolytes_mg?.sodium)} goodIfHigh={false} nutrientKey="sodium" />
                </div>
            </div>

            <div>
                <SectionHeader icon={Shield} label="Vitamins" />
                <div>
                    {Object.entries(micros.vitamins_complete || {}).map(([key, val]) =>
                        val > 0 && <ProgressRow key={key} label={key.replace(/_/g, ' ')} value={val}
                            max={getDVMax(key, 100)} unit="" dv={getDV(key, val)} nutrientKey={key} />
                    )}
                </div>
            </div>

            <div>
                <SectionHeader icon={Droplet} label="Minerals" />
                <div>
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-2">Electrolytes</p>
                    {Object.entries(micros.electrolytes_mg || {}).filter(([k]) => k !== 'sodium').map(([key, val]) =>
                        val > 0 && <ProgressRow key={key} label={key} value={val}
                            max={getDVMax(key, 2000)} unit="mg" dv={getDV(key, val, 'mg')} nutrientKey={key} />
                    )}
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-2 mt-4">Trace Minerals</p>
                    {Object.entries(micros.trace_minerals_mcg || {}).map(([key, val]) =>
                        val > 0 && <ProgressRow key={key} label={key} value={val}
                            max={getDVMax(key, 100) * 1000} unit="mcg" dv={getDV(key, val, 'mcg')} nutrientKey={key} />
                    )}
                </div>
            </div>

            <div>
                <SectionHeader icon={Zap} label="Lipids & Omega-3" />
                <div>
                    <ProgressRow label="EPA+DHA+ALA (Total Omega-3)" value={(lipids.omega_3_breakdown_mg?.epa || 0) + (lipids.omega_3_breakdown_mg?.dha || 0) + (lipids.omega_3_breakdown_mg?.ala || 0)} max={getDVMax('omega_3_total', 2000)} unit="mg" dv={getDV('omega_3_total', (lipids.omega_3_breakdown_mg?.epa || 0) + (lipids.omega_3_breakdown_mg?.dha || 0) + (lipids.omega_3_breakdown_mg?.ala || 0))} nutrientKey="omega_3_total" />
                    <ProgressRow label="EPA" value={lipids.omega_3_breakdown_mg?.epa} max={getDVMax('epa', 1000)} unit="mg" dv={getDV('epa', lipids.omega_3_breakdown_mg?.epa)} nutrientKey="epa" />
                    <ProgressRow label="DHA (Brain)" value={lipids.omega_3_breakdown_mg?.dha} max={getDVMax('dha', 1000)} unit="mg" dv={getDV('dha', lipids.omega_3_breakdown_mg?.dha)} nutrientKey="dha" />
                    <ProgressRow label="MCTs" value={lipids.specialized_lipids_mg?.mct} max={15000} unit="mg" nutrientKey={null} />
                    {(lipids.inflammatory_profile?.omega_6_to_3_ratio || 0) > 0 && (
                        <div className="py-2.5 border-b border-zinc-800 last:border-0">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[12px] text-zinc-400">Omega 6:3 Ratio</span>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[12px] font-mono font-semibold tabular-nums ${lipids.inflammatory_profile.omega_6_to_3_ratio > 4 ? 'text-red-400' : 'text-emerald-400'}`}>
                                        {lipids.inflammatory_profile.omega_6_to_3_ratio.toFixed(1)}:1
                                    </span>
                                    <span className="text-[10px] text-zinc-600">
                                        {lipids.inflammatory_profile.omega_6_to_3_ratio > 4 ? '— High' : '— Optimal'}
                                    </span>
                                    <InfoTooltip nutrientKey="omega_6_to_3_ratio" dv={null} text={profile?.lastAnalysis?.justifications?.["omega_6_to_3_ratio"]} />
                                </div>
                            </div>
                            <div className="h-[3px] bg-zinc-800 rounded-full overflow-hidden flex">
                                <div className="bg-red-500 h-full" style={{ width: `${Math.min((lipids.inflammatory_profile.omega_6_to_3_ratio / 16) * 100, 80)}%` }} />
                                <div className="bg-emerald-500 h-full flex-1" />
                            </div>
                            <div className="flex justify-between text-[9px] text-zinc-700 mt-1">
                                <span>Inflammatory</span><span>Anti-inflammatory</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div>
                <SectionHeader icon={Activity} label="Bioactives" />
                <div>
                    {[...(Object.entries(bioactives.antioxidants_mg || {})),
                      ...(Object.entries(bioactives.longevity_compounds_mg || {})),
                      ...(Object.entries(bioactives.sexual_vitality_mg || {}))
                    ].filter(([, v]) => v > 0).map(([key, val]) =>
                        <ProgressRow key={key} label={key.replace(/_/g, ' ')} value={val}
                            max={getDVMax(key, 500)} unit="mg" dv={getDV(key, val)} nutrientKey={key} />
                    )}
                </div>
            </div>
        </div>
    );

    const renderEngine = () => (
        <div className="space-y-8">
            <div>
                <SectionHeader icon={Flame} label="Mitochondrial Fuel" />
                <div>
                    <ProgressRow label="CoQ10 — ATP production" value={energy.mitochondrial_fuel_mg?.coq10} max={getDVMax('coq10', 200)} unit="mg" dv={getDV('coq10', energy.mitochondrial_fuel_mg?.coq10)} nutrientKey="coq10" />
                    <ProgressRow label="PQQ — Mitogenesis" value={energy.mitochondrial_fuel_mg?.pqq} max={20} unit="mg" nutrientKey={null} />
                    <ProgressRow label="Alpha Lipoic Acid" value={energy.mitochondrial_fuel_mg?.alpha_lipoic_acid} max={600} unit="mg" nutrientKey={null} />
                    <ProgressRow label="L-Carnitine — Fat → Energy" value={energy.mitochondrial_fuel_mg?.carnitine} max={2000} unit="mg" nutrientKey={null} />
                    <ProgressRow label="MCTs — Ketogenic Fuel" value={lipids.specialized_lipids_mg?.mct} max={15000} unit="mg" nutrientKey={null} />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <StatBlock label="Glycemic Index" value={formatNutrition(energy.glycemic_profile?.gi_estimate) || '—'} sub="<55 low · 56–69 medium · 70+ high" nutrientKey="gi_estimate" />
                <StatBlock label="Net Carbs" value={`${formatNutrition(energy.glycemic_profile?.net_carbs_g) || '—'}g`} sub="Total carbs minus fiber" nutrientKey="net_carbs_g" />
                <StatBlock label="Water Content" value={`${formatNutrition(energy.water_content_g) || '—'}g`} sub="Hydration contribution" nutrientKey="water_content_g" />
                <StatBlock label="Sugar Load" value={`${formatNutrition(energy.glycemic_profile?.sugar_g) || '—'}g`} sub="Free + natural sugars" nutrientKey="sugar_g" />
            </div>
        </div>
    );

    const renderGym = () => (
        <div className="space-y-8">
            <div>
                <SectionHeader icon={Activity} label="Vascular Pump" />
                <div>
                    <ProgressRow label="Citrulline — Nitric Oxide Precursor" value={perf.vascular_pump_mg?.citrulline} max={getDVMax('citrulline', 6000)} unit="mg" dv={getDV('citrulline', perf.vascular_pump_mg?.citrulline)} nutrientKey="citrulline" />
                    <ProgressRow label="Nitrates — Vasodilation" value={perf.vascular_pump_mg?.nitrates} max={getDVMax('nitrates', 500)} unit="mg" dv={getDV('nitrates', perf.vascular_pump_mg?.nitrates)} nutrientKey="nitrates" />
                    <ProgressRow label="Arginine" value={perf.vascular_pump_mg?.arginine} max={3000} unit="mg" nutrientKey={null} />
                    <ProgressRow label="Pycnogenol" value={perf.vascular_pump_mg?.pycnogenol} max={100} unit="mg" nutrientKey={null} />
                </div>
            </div>
            <div>
                <SectionHeader icon={Brain} label="Neuro Drive" />
                <div>
                    <ProgressRow label="Tyrosine — Dopamine pathway" value={perf.neuro_drive_mg?.tyrosine} max={getDVMax('tyrosine', 2000)} unit="mg" dv={getDV('tyrosine', perf.neuro_drive_mg?.tyrosine)} nutrientKey="tyrosine" />
                    <ProgressRow label="Alpha-GPC — Acetylcholine" value={perf.neuro_drive_mg?.alpha_gpc} max={getDVMax('alpha_gpc', 600)} unit="mg" dv={getDV('alpha_gpc', perf.neuro_drive_mg?.alpha_gpc)} nutrientKey="alpha_gpc" />
                    <ProgressRow label="Caffeine" value={perf.neuro_drive_mg?.caffeine} max={getDVMax('caffeine', 400)} unit="mg" dv={getDV('caffeine', perf.neuro_drive_mg?.caffeine)} goodIfHigh={false} nutrientKey="caffeine" />
                    <ProgressRow label="L-Theanine — Calm focus" value={perf.neuro_drive_mg?.theanine} max={400} unit="mg" nutrientKey={null} />
                </div>
            </div>
            <div>
                <SectionHeader icon={Zap} label="Anabolic & Endurance" />
                <div>
                    <ProgressRow label="Creatine — Power output" value={perf.anabolic_support_mg?.creatine} max={getDVMax('creatine', 5000)} unit="mg" dv={getDV('creatine', perf.anabolic_support_mg?.creatine)} nutrientKey="creatine" />
                    <ProgressRow label="Beta-Alanine — Lactic acid buffer" value={perf.anabolic_support_mg?.beta_alanine} max={getDVMax('beta_alanine', 3200)} unit="mg" dv={getDV('beta_alanine', perf.anabolic_support_mg?.beta_alanine)} nutrientKey="beta_alanine" />
                    <ProgressRow label="HMB — Anti-catabolic" value={perf.anabolic_support_mg?.hmb} max={3000} unit="mg" nutrientKey={null} />
                    <ProgressRow label="Taurine — Cell hydration" value={perf.endurance_mg?.taurine} max={2000} unit="mg" nutrientKey={null} />
                    <ProgressRow label="Leucine — mTOR trigger" value={protein.essential_aminos_mg?.leucine} max={3000} unit="mg" nutrientKey="leucine" />
                    <ProgressRow label="Glutamine — Recovery" value={protein.recovery_aminos_mg?.glutamine} max={getDVMax('glutamine', 5000)} unit="mg" dv={getDV('glutamine', protein.recovery_aminos_mg?.glutamine)} nutrientKey="glutamine" />
                </div>
            </div>
            <div>
                <SectionHeader icon={Activity} label="Complete Amino Acid Profile" />
                <div>
                    {Object.entries(protein.essential_aminos_mg || {}).filter(([, v]) => v > 0).map(([key, val]) =>
                        <ProgressRow key={key} label={key.replace(/_/g, ' ')} value={val} max={3000} unit="mg" nutrientKey={key} />
                    )}
                </div>
            </div>
        </div>
    );

    const renderDoctor = () => {
        const omegaRatio = lipids.inflammatory_profile?.omega_6_to_3_ratio || 0;
        const fiberTotal = (system.digestive_transit?.fiber_breakdown_g?.soluble || 0) + (system.digestive_transit?.fiber_breakdown_g?.insoluble || 0);

        return (
            <div className="space-y-8">
                <div>
                    <SectionHeader label="Kidney Health" />
                    <div>
                        <ProgressRow label="Renal Load Score" value={system.kidney_health?.renal_load_score} max={10} unit="/10" dv={system.kidney_health?.renal_load_score ? Math.round(system.kidney_health.renal_load_score / 10 * 100) : null} goodIfHigh={false} />
                        <div className="grid grid-cols-2 gap-3 mt-3">
                            <StatBlock label="Oxalates" value={`${formatNutrition(system.kidney_health?.oxalates_mg) || '—'}mg`} sub="High = kidney stone risk" nutrientKey="oxalates_mg" />
                            <StatBlock label="Uric Acid Risk" value={system.kidney_health?.uric_acid_risk || 'Low'} sub="Gout & stone risk indicator" />
                        </div>
                    </div>
                </div>

                <div>
                    <SectionHeader label="Liver Detox" />
                    <div>
                        <ProgressRow label="NAC — Glutathione precursor" value={system.liver_detox?.n_acetyl_cysteine} max={getDVMax('n_acetyl_cysteine', 1200)} unit="mg" dv={getDV('n_acetyl_cysteine', system.liver_detox?.n_acetyl_cysteine)} nutrientKey="n_acetyl_cysteine" />
                        <ProgressRow label="Glutathione support" value={system.liver_detox?.glutathione_support_mg} max={getDVMax('glutathione', 500)} unit="mg" dv={getDV('glutathione', system.liver_detox?.glutathione_support_mg)} nutrientKey="glutathione" />
                        <div className="mt-3">
                            <StatBlock label="TMAO / Choline Risk" value={system.liver_detox?.choline_tmao_risk || 'Low'} sub="Cardiovascular disease link from choline metabolism" />
                        </div>
                    </div>
                </div>

                <div>
                    <SectionHeader icon={Heart} label="Heart & Circulation" />
                    <div>
                        <div className="pb-3 border-b border-zinc-800 mb-1">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[12px] text-zinc-400">Omega 6:3 Ratio</span>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[12px] font-mono font-semibold ${omegaRatio > 4 ? 'text-red-400' : omegaRatio > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                                        {omegaRatio > 0 ? `${omegaRatio.toFixed(1)}:1` : 'No data'}
                                    </span>
                                    <span className="text-[10px] text-zinc-600">
                                        {omegaRatio === 0 ? '' : omegaRatio > 4 ? '— Inflammatory' : '— Optimal (≤4:1)'}
                                    </span>
                                    <InfoTooltip nutrientKey="omega_6_to_3_ratio" dv={null} text={profile?.lastAnalysis?.justifications?.["omega_6_to_3_ratio"]} />
                                </div>
                            </div>
                            {omegaRatio > 0 && <div className="h-[3px] bg-zinc-800 rounded-full overflow-hidden flex">
                                <div className="bg-red-500 h-full" style={{ width: `${Math.min((omegaRatio / 16) * 100, 80)}%` }} />
                                <div className="bg-emerald-500 h-full flex-1" />
                            </div>}
                        </div>
                        <ProgressRow label="EPA+DHA — Anti-inflammation" value={(lipids.omega_3_breakdown_mg?.epa || 0) + (lipids.omega_3_breakdown_mg?.dha || 0)} max={2000} unit="mg" dv={getDV('omega_3_total', (lipids.omega_3_breakdown_mg?.epa || 0) + (lipids.omega_3_breakdown_mg?.dha || 0))} nutrientKey="omega_3_total" />
                        <ProgressRow label="Potassium — Blood pressure" value={micros.electrolytes_mg?.potassium} max={getDVMax('potassium', 4700)} unit="mg" dv={getDV('potassium', micros.electrolytes_mg?.potassium)} nutrientKey="potassium" />
                        <ProgressRow label="Magnesium — Vasodilation" value={micros.electrolytes_mg?.magnesium} max={getDVMax('magnesium', 420)} unit="mg" dv={getDV('magnesium', micros.electrolytes_mg?.magnesium)} nutrientKey="magnesium" />
                    </div>
                </div>

                <div>
                    <SectionHeader label="Skin Health" />
                    <div>
                        <ProgressRow label="Vitamin C — Collagen co-factor" value={micros.vitamins_complete?.c_mg} max={getDVMax('c_mg', 90)} unit="mg" dv={getDV('c_mg', micros.vitamins_complete?.c_mg)} nutrientKey="c_mg" />
                        <ProgressRow label="Hyaluronic Acid — Hydration" value={system.skin_health?.hydration_fats_mg?.hyaluronic_acid} max={200} unit="mg" />
                        <ProgressRow label="Ceramides — Skin barrier" value={system.skin_health?.hydration_fats_mg?.ceramides} max={100} unit="mg" />
                        <ProgressRow label="Lycopene — UV defense" value={system.skin_health?.sun_defense_mg?.lycopene} max={15} unit="mg" />
                        <div className="mt-3">
                            <StatBlock label="Acne Trigger Score" value={`${system.skin_health?.acne_trigger_score || 0}/10`} sub="Based on dairy, sugar, and high-GI content" nutrientKey="acne_trigger_score" />
                        </div>
                    </div>
                </div>

                <div>
                    <SectionHeader icon={Wind} label="Gut & Digestive" />
                    <div>
                        <div className="flex items-center justify-between py-2 border-b border-zinc-800 mb-1">
                            <span className="text-[12px] text-zinc-400">FODMAP Load</span>
                            <span className={`text-[12px] font-medium ${system.digestive_transit?.fodmap_profile?.load === 'High' ? 'text-red-400' : 'text-emerald-400'}`}>
                                {system.digestive_transit?.fodmap_profile?.load || 'Unknown'}
                            </span>
                        </div>
                        <ProgressRow label="Total Fiber" value={fiberTotal} max={getDVMax('fiber_g', 28)} unit="g" dv={getDV('fiber_g', fiberTotal)} nutrientKey="fiber_g" />
                        <ProgressRow label="Soluble Fiber — Prebiotic" value={system.digestive_transit?.fiber_breakdown_g?.soluble} max={10} unit="g" />
                        <ProgressRow label="Insoluble Fiber — Transit" value={system.digestive_transit?.fiber_breakdown_g?.insoluble} max={20} unit="g" />
                    </div>
                </div>

                <div>
                    <SectionHeader label="Respiratory" />
                    <div>
                        <ProgressRow label="NAC — Mucus clearance" value={system.respiratory_health?.mucus_support_mg?.n_acetyl_cysteine} max={1200} unit="mg" nutrientKey="n_acetyl_cysteine" />
                        <ProgressRow label="Quercetin — Natural antihistamine" value={system.respiratory_health?.anti_inflammatory_mg?.quercetin} max={getDVMax('quercetin', 500)} unit="mg" dv={getDV('quercetin', system.respiratory_health?.anti_inflammatory_mg?.quercetin)} nutrientKey="quercetin" />
                    </div>
                </div>

                <div>
                    <SectionHeader label="Dental Health" />
                    <div>
                        <div className="flex items-center justify-between py-2 border-b border-zinc-800 mb-1">
                            <span className="text-[12px] text-zinc-400">Enamel Risk</span>
                            <span className={`text-[12px] font-medium ${system.dental_health?.enamel_risk === 'High' ? 'text-red-400' : 'text-emerald-400'}`}>
                                {system.dental_health?.enamel_risk || 'Low'}
                            </span>
                        </div>
                        <ProgressRow label="Xylitol — Anti-cavity" value={system.dental_health?.remineralization_mg?.xylitol} max={5000} unit="mg" />
                        <ProgressRow label="Calcium — Remineralization" value={system.dental_health?.remineralization_mg?.calcium} max={1300} unit="mg" nutrientKey="calcium" />
                    </div>
                </div>
            </div>
        );
    };

    const renderBioHacker = () => (
        <div className="space-y-8">
            <div>
                <SectionHeader icon={Heart} label="Sexual & Hormonal" />
                <div>
                    <ProgressRow label="Citrulline → Nitric Oxide" value={perf.vascular_pump_mg?.citrulline} max={getDVMax('citrulline', 6000)} unit="mg" dv={getDV('citrulline', perf.vascular_pump_mg?.citrulline)} nutrientKey="citrulline" />
                    <ProgressRow label="Zinc — Testosterone synthesis" value={micros.trace_minerals_mcg?.zinc} max={getDVMax('zinc', 11) * 1000} unit="mcg" dv={getDV('zinc', micros.trace_minerals_mcg?.zinc, 'mcg')} nutrientKey="zinc" />
                    <ProgressRow label="Boron — Free-T activation" value={micros.trace_minerals_mcg?.boron} max={getDVMax('boron', 3) * 1000} unit="mcg" nutrientKey="boron" />
                    <ProgressRow label="Maca Alkaloids" value={bioactives.sexual_vitality_mg?.maca_alkaloids} max={1000} unit="mg" />
                    <ProgressRow label="PEA (Phenylethylamine)" value={bioactives.sexual_vitality_mg?.phenylethylamine_pea} max={500} unit="mg" />
                    <ProgressRow label="Saw Palmetto — DHT block" value={system.hair_health?.dht_blockers_mg?.saw_palmetto} max={320} unit="mg" />
                </div>
            </div>
            <div>
                <SectionHeader label="Skin & Hair" />
                <div>
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-2">Skin Matrix</p>
                    <ProgressRow label="Collagen (Hydroxyproline)" value={protein.collagen_matrix_mg?.hydroxyproline} max={1000} unit="mg" />
                    <ProgressRow label="Hyaluronic Acid" value={system.skin_health?.hydration_fats_mg?.hyaluronic_acid} max={200} unit="mg" />
                    <ProgressRow label="Vitamin E — Antioxidant" value={micros.vitamins_complete?.e_mg} max={getDVMax('e_mg', 15)} unit="mg" dv={getDV('e_mg', micros.vitamins_complete?.e_mg)} nutrientKey="e_mg" />
                    <ProgressRow label="Vitamin C — Collagen co-factor" value={micros.vitamins_complete?.c_mg} max={getDVMax('c_mg', 90)} unit="mg" dv={getDV('c_mg', micros.vitamins_complete?.c_mg)} nutrientKey="c_mg" />
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-2 mt-4">Hair Matrix</p>
                    <ProgressRow label="Biotin — Growth signal" value={system.hair_health?.growth_factors_mg?.biotin} max={5000} unit="mcg" nutrientKey="b7_biotin_mcg" />
                    <ProgressRow label="Copper — Melanin / Anti-grey" value={micros.trace_minerals_mcg?.copper} max={getDVMax('copper', 0.9) * 1000} unit="mcg" dv={getDV('copper', micros.trace_minerals_mcg?.copper, 'mcg')} nutrientKey="copper" />
                    <ProgressRow label="Iron — Follicle oxygenation" value={micros.trace_minerals_mcg?.iron} max={getDVMax('iron', 18) * 1000} unit="mcg" dv={getDV('iron', micros.trace_minerals_mcg?.iron, 'mcg')} nutrientKey="iron" />
                </div>
            </div>
            <div>
                <SectionHeader icon={Shield} label="Anti-Aging & Longevity" />
                <div>
                    <ProgressRow label="Spermidine — Autophagy" value={bioactives.longevity_compounds_mg?.spermidine} max={getDVMax('spermidine', 10)} unit="mg" dv={getDV('spermidine', bioactives.longevity_compounds_mg?.spermidine)} nutrientKey="spermidine" />
                    <ProgressRow label="Urolithin A — Mitophagy" value={bioactives.longevity_compounds_mg?.urolithin_a} max={500} unit="mg" nutrientKey="urolithin_a" />
                    <ProgressRow label="Fisetin — Senolytic" value={bioactives.longevity_compounds_mg?.fisetin} max={getDVMax('fisetin', 100)} unit="mg" dv={getDV('fisetin', bioactives.longevity_compounds_mg?.fisetin)} nutrientKey="fisetin" />
                    <ProgressRow label="Glutathione — Master antioxidant" value={bioactives.antioxidants_mg?.glutathione} max={getDVMax('glutathione', 500)} unit="mg" dv={getDV('glutathione', bioactives.antioxidants_mg?.glutathione)} nutrientKey="glutathione" />
                    <ProgressRow label="CoQ10 — Cellular energy" value={energy.mitochondrial_fuel_mg?.coq10} max={getDVMax('coq10', 200)} unit="mg" dv={getDV('coq10', energy.mitochondrial_fuel_mg?.coq10)} nutrientKey="coq10" />
                    <ProgressRow label="Selenium — DNA repair" value={micros.trace_minerals_mcg?.selenium} max={55} unit="mcg" dv={getDV('selenium', micros.trace_minerals_mcg?.selenium, 'mcg')} nutrientKey="selenium" />
                </div>
            </div>
            <div>
                <SectionHeader icon={Brain} label="Brain & Mental Performance" />
                <div>
                    <ProgressRow label="DHA — Brain structure (60%)" value={lipids.omega_3_breakdown_mg?.dha} max={getDVMax('dha', 1000)} unit="mg" dv={getDV('dha', lipids.omega_3_breakdown_mg?.dha)} nutrientKey="dha" />
                    <ProgressRow label="Choline — Memory" value={micros.vitamins_complete?.choline_mg} max={550} unit="mg" nutrientKey="choline_mg" />
                    <ProgressRow label="Tryptophan — Serotonin/sleep" value={protein.essential_aminos_mg?.tryptophan} max={400} unit="mg" nutrientKey="tryptophan" />
                    <ProgressRow label="B12 — Neurological health" value={micros.vitamins_complete?.b12_cobalamin_mcg} max={getDVMax('b12_cobalamin_mcg', 2.4)} unit="mcg" dv={getDV('b12_cobalamin_mcg', micros.vitamins_complete?.b12_cobalamin_mcg)} nutrientKey="b12_cobalamin_mcg" />
                    <ProgressRow label="Folate B9 — Methylation" value={micros.vitamins_complete?.b9_folate_dfe_mcg} max={getDVMax('b9_folate_dfe_mcg', 400)} unit="mcg" dv={getDV('b9_folate_dfe_mcg', micros.vitamins_complete?.b9_folate_dfe_mcg)} nutrientKey="b9_folate_dfe_mcg" />
                </div>
            </div>
        </div>
    );

    const renderGut = () => {
        const fiberTotal = (system.digestive_transit?.fiber_breakdown_g?.soluble || 0) + (system.digestive_transit?.fiber_breakdown_g?.insoluble || 0);
        return (
            <div className="space-y-8">
                <div>
                    <SectionHeader icon={Wind} label="Microbiome & Fiber" />
                    <div className="flex items-center justify-between py-3 border-b border-zinc-800 mb-1">
                        <span className="text-[12px] text-zinc-400">FODMAP Load</span>
                        <span className={`text-[12px] font-medium ${system.digestive_transit?.fodmap_profile?.load === 'High' ? 'text-red-400' : 'text-emerald-400'}`}>
                            {system.digestive_transit?.fodmap_profile?.load || 'Unknown'}
                        </span>
                    </div>
                    <ProgressRow label="Total Fiber" value={fiberTotal} max={getDVMax('fiber_g', 28)} unit="g" dv={getDV('fiber_g', fiberTotal)} nutrientKey="fiber_g" />
                    <ProgressRow label="Soluble Fiber — Prebiotic" value={system.digestive_transit?.fiber_breakdown_g?.soluble} max={10} unit="g" />
                    <ProgressRow label="Insoluble Fiber — Transit speed" value={system.digestive_transit?.fiber_breakdown_g?.insoluble} max={20} unit="g" />
                    <ProgressRow label="Resistant Starch — Postbiotic" value={system.digestive_transit?.fiber_breakdown_g?.resistant_starch} max={20} unit="g" />
                </div>
                <div>
                    <SectionHeader label="Dental Protection" />
                    <ProgressRow label="Xylitol — Anti-cavity" value={system.dental_health?.remineralization_mg?.xylitol} max={5000} unit="mg" />
                    <ProgressRow label="Calcium — Enamel remineralization" value={system.dental_health?.remineralization_mg?.calcium} max={1300} unit="mg" nutrientKey="calcium" />
                    <div className="flex items-center justify-between py-2.5">
                        <span className="text-[12px] text-zinc-400">Enamel Risk</span>
                        <span className={`text-[12px] font-medium ${system.dental_health?.enamel_risk === 'High' ? 'text-red-400' : 'text-emerald-400'}`}>
                            {system.dental_health?.enamel_risk || 'Low'}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: List },
        { id: 'engine', label: 'Engine', icon: Flame },
        { id: 'gym', label: 'Performance', icon: Activity },
        { id: 'doctor', label: 'Health', icon: Shield },
        { id: 'hacker', label: 'Biohack', icon: Brain },
        { id: 'gut', label: 'Gut', icon: Wind },
    ];

    return (
        <div className="bg-zinc-950 min-h-[500px] text-zinc-300 font-sans">
            {/* ── HUD Header ───────────────────────────────────────────── */}
            <div className="sticky top-16 z-10 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800">
                <div className="px-4 pt-4 pb-2">
                    {/* Top Row: Back, Title, Actions */}
                    <div className="flex items-center justify-between gap-3 mb-2">
                        {onBack && (
                            <button onClick={onBack} className="flex items-center gap-1 text-[12px] font-medium text-zinc-400 hover:text-white transition-colors shrink-0">
                                <ChevronLeft size={16} /> <span className="hidden sm:inline">Library</span>
                            </button>
                        )}
                        
                        <h2 className="text-[17px] font-bold text-white leading-tight truncate flex-1 text-center">
                            {data.identity?.name || 'Bio-Compound'}
                        </h2>
                        
                        <div className="flex items-center gap-4 shrink-0">
                            {onCopy && <button onClick={onCopy} className="text-zinc-400 hover:text-white transition-colors" title="Copy"><Copy size={16} /></button>}
                            {onEdit && <button onClick={onEdit} className="text-zinc-400 hover:text-white transition-colors" title="Edit"><Edit size={16} /></button>}
                            {onDelete && <button onClick={onDelete} className="text-[12px] font-semibold text-red-500 hover:text-red-400 transition-colors uppercase tracking-widest">Delete</button>}
                        </div>
                    </div>

                    {/* Next Row: Macros */}
                    <div className="flex items-center justify-center gap-2.5 mt-2 flex-wrap">
                        <span className="text-[11px] font-mono text-zinc-500">
                            {data.servingSize?.amount}{data.servingSize?.unit}
                        </span>
                        <span className="text-zinc-700">·</span>
                        <span className="text-[11px] font-mono text-zinc-400">
                            <span className="text-zinc-200 font-medium">{formatNutrition(energy.calories_kcal)}</span> kcal
                        </span>
                        <span className="text-zinc-700">·</span>
                        <span className="text-[11px] font-mono text-zinc-400">
                            P <span className="text-zinc-200">{formatNutrition(protein.total_protein_g)}g</span>
                        </span>
                        <span className="text-zinc-700">·</span>
                        <span className="text-[11px] font-mono text-zinc-400">
                            F <span className="text-zinc-200">{formatNutrition(lipids.total_fat_g)}g</span>
                        </span>
                        <span className="text-zinc-700">·</span>
                        <span className="text-[11px] font-mono text-zinc-400">
                            C <span className="text-zinc-200">{formatNutrition(energy.glycemic_profile?.net_carbs_g)}g</span>
                        </span>
                        {servingCost > 0 && (
                            <>
                                <span className="text-zinc-700">•</span>
                                <span className="text-[11px] font-mono font-semibold text-emerald-400">
                                    {financials.currency || '$'}{servingCost.toFixed(2)}
                                </span>
                            </>
                        )}
                    </div>

                    {/* Score Rings */}
                    <div className="flex items-center justify-around py-2 mt-2 border-t border-zinc-800">
                        {[
                            { value: anabolicScore, color: '#ffffff', label: 'Anabolic', nutrientKey: 'anabolic_score' },
                            { value: recoveryScore, color: '#ffffff', label: 'Recovery', nutrientKey: 'recovery_score' },
                            { value: vitalityScore, color: '#ffffff', label: 'Vitality', nutrientKey: 'sexual_vitality_score' },
                        ].map((s, i) => <ScoreRing key={i} {...s} />)}
                        {servingCost > 0 && (
                            <div className="flex flex-col items-center gap-1">
                                <div className="w-14 h-14 bg-zinc-900 border border-[#1e1e22] rounded-full flex items-center justify-center">
                                    <div className="text-center">
                                        <p className="text-[11px] font-bold font-mono text-emerald-400 leading-none">
                                            {financials.currency || '$'}{servingCost.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                <span className="text-[9px] uppercase tracking-widest font-semibold text-zinc-500">Cost</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex overflow-x-auto px-4 no-scrollbar">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-medium transition-all border-b-2 ${isActive
                                    ? 'border-white text-white'
                                    : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>
                                <Icon size={12} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Tab Content ──────────────────────────────────────────── */}
            <div className="px-5 py-6">
                {activeTab === 'overview' && renderOverview()}
                {activeTab === 'engine' && renderEngine()}
                {activeTab === 'gym' && renderGym()}
                {activeTab === 'doctor' && renderDoctor()}
                {activeTab === 'hacker' && renderBioHacker()}
                {activeTab === 'gut' && renderGut()}
            </div>


        </div>
    );
};

export default BioTwinDashboard;


