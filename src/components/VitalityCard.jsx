import React, { useState } from 'react';
import { ChevronDown, ChevronUp, AlertCircle, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';
import { getDailyPercentage } from '../utils/dailyValues';
import { formatNutrition } from '../utils/nutritionHelpers';
import { getNutrientInfo, getDVTextColor } from '../utils/nutrientInfo';
import InfoTooltip from './InfoTooltip';
import { useUser } from '../contexts/UserContext';

// ─── Inline Info Tooltip ──────────────────────────────────────────────────────
const VitalityCard = ({ data, expanded = false, userTargets, sortBy = '' }) => {
    const { profile } = useUser();
    const [isExpanded, setIsExpanded] = useState(expanded);

    const getSortByLabelAndValue = () => {
        if (!sortBy) return null;
        const raw = sortBy.split('.').reduce((acc, part) => acc && acc[part], data) || 0;
        let value = 0;
        let unit = '';
        
        if (sortBy === 'financials.price') {
            const weight = data.financials?.weight || 100;
            value = weight > 0 ? (raw / weight) * 100 : 0;
            unit = data.financials?.currency || '$';
            return { label: 'Price/100g', value: `${unit}${value.toFixed(2)}` };
        }
        
        const servingSize = data.servingSize?.amount || 100;
        value = servingSize > 0 ? (raw / servingSize) * 100 : raw;
        
        if (sortBy.includes('_mcg')) unit = 'mcg';
        else if (sortBy.includes('_mg')) unit = 'mg';
        else if (sortBy.includes('_g')) unit = 'g';
        else if (sortBy.includes('_iu')) unit = 'IU';
        else if (sortBy.includes('calories_kcal')) unit = 'kcal';
        
        const parts = sortBy.split('.');
        const lastPart = parts[parts.length - 1];
        const label = lastPart.replace(/_[a-z]+$/, '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        return { label: `${label}/100g`, value: `${formatNutrition(value)}${unit}` };
    };
    
    const sortInfo = getSortByLabelAndValue();

    if (!data) return null;

    const Metric = ({ label, value, unit, goodIfHigh = true, fieldKey, className = '' }) => {
        if (value === null || value === undefined || value === '' || value === 0) return null;

        let dv = null;
        if (fieldKey) {
            let normalizedValue = value;
            const mgTargets = ['zinc', 'iron', 'copper', 'manganese', 'fluoride', 'boron', 'silicon', 'lithium'];
            const cleanKey = fieldKey.split('.').pop();

            if (unit && unit.toLowerCase().includes('mcg') && mgTargets.includes(cleanKey.toLowerCase())) {
                normalizedValue = value / 1000;
            }

            if (userTargets) {
                let userTarget = null;
                if (fieldKey === 'calories_kcal' && userTargets.calories?.target) userTarget = userTargets.calories.target;
                else if (fieldKey === 'total_protein_g' && userTargets.macros_g?.protein) userTarget = userTargets.macros_g.protein;
                else if (fieldKey === 'total_fat_g' && userTargets.macros_g?.fat) userTarget = userTargets.macros_g.fat;
                else if ((fieldKey === 'net_carbs_g' || fieldKey === 'carbs') && userTargets.macros_g?.carbs) userTarget = userTargets.macros_g.carbs;
                else if (userTargets.micros_mg?.[cleanKey]) userTarget = userTargets.micros_mg[cleanKey];
                if (userTarget) dv = Math.round((normalizedValue / userTarget) * 100);
            }

            if (dv === null) dv = getDailyPercentage(fieldKey, normalizedValue);
        }

        // Semantic DV badge color
        const getDVBadgeClass = () => {
            if (dv === null) return '';
            const info = getNutrientInfo(fieldKey);
            const direction = goodIfHigh !== undefined ? goodIfHigh : info?.goodIfHigh ?? true;
            if (direction === false) {
                if (dv >= 100) return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40';
                if (dv >= 75) return 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40';
                return 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/40';
            }
            if (dv >= 70) return 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/40';
            if (dv >= 35) return 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40';
            return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40';
        };

        const info = getNutrientInfo(fieldKey);
        const direction = goodIfHigh !== undefined ? goodIfHigh : info?.goodIfHigh ?? true;

        return (
            <div className={`flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800/60 last:border-0 ${className}`}>
                <span className="text-[13px] text-zinc-600 dark:text-zinc-400">{label}</span>
                <div className="flex items-center gap-2">
                    <span className="text-[13px] font-mono font-medium text-zinc-800 dark:text-zinc-200 tabular-nums">
                        {typeof value === 'string' ? value : formatNutrition(value)}
                        <span className="text-[11px] text-zinc-400 ml-0.5">{unit}</span>
                    </span>
                    {dv !== null && (
                        <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${getDVBadgeClass()}`}>
                            {dv}%
                        </span>
                    )}
                    {fieldKey && <InfoTooltip nutrientKey={fieldKey} dv={dv} goodIfHigh={direction} text={profile?.lastAnalysis?.justifications?.[fieldKey]} />}
                </div>
            </div>
        );
    };

    const Section = ({ title, children, className = '' }) => (
        <div className={`rounded-xl p-3 border border-zinc-100 dark:border-zinc-800 ${className}`}>
            <h4 className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2">{title}</h4>
            <div>{children}</div>
        </div>
    );

    const energy = data.energy_and_metabolism || {};
    const perf = data.athletic_performance_matrix || {};
    const protein = data.protein_and_collagen_profile || {};
    const lipids = data.lipid_optimization || {};
    const micros = data.micronutrient_optimization || {};
    const bioactives = data.bioactive_payload || {};
    const system = data.system_specific_health || {};
    const scores = data.calculated_insights || {};
    const financials = data.financials || {};

    return (
        <div className="bg-white dark:bg-[#0e0e10] rounded-2xl shadow-sm border border-zinc-200 dark:border-[#1e1e22] overflow-hidden hover:shadow-md transition-shadow">
            {/* ── Header ───────────────────────────────────────────────── */}
            <div
                className="p-4 cursor-pointer select-none"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex justify-between items-start min-h-[72px]">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                                {data.identity?.food_group || 'Ingredient'}
                            </span>
                        </div>
                        <h3 className="font-bold text-[16px] text-zinc-900 dark:text-white leading-snug truncate">
                            {data.identity?.name || data.name}
                        </h3>
                        {/* Key Stats Strip */}
                        <div className="flex items-center gap-1 mt-2 flex-nowrap whitespace-nowrap overflow-x-auto no-scrollbar text-[12px] font-mono">
                            <span className="text-zinc-400 dark:text-zinc-500">
                                {data.servingSize?.amount}{data.servingSize?.unit}
                            </span>
                            
                            {/* Calories */}
                            <span className="text-zinc-300 dark:text-zinc-700">•</span>
                            <span className="flex items-center text-zinc-600 dark:text-zinc-400">
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{formatNutrition(energy.calories_kcal)}</span> kcal
                            </span>

                            {/* Protein */}
                            <span className="text-zinc-300 dark:text-zinc-700">•</span>
                            <span className="flex items-center text-zinc-500">
                                P <span className="text-zinc-700 dark:text-zinc-300 ml-0.5">{formatNutrition(protein.total_protein_g)}g</span>
                            </span>

                            {/* Fat */}
                            <span className="text-zinc-300 dark:text-zinc-700">•</span>
                            <span className="flex items-center text-zinc-500">
                                F <span className="text-zinc-700 dark:text-zinc-300 ml-0.5">{formatNutrition(lipids.total_fat_g)}g</span>
                            </span>

                            {/* Carbs */}
                            <span className="text-zinc-300 dark:text-zinc-700">•</span>
                            <span className="flex items-center text-zinc-500">
                                C <span className="text-zinc-700 dark:text-zinc-300 ml-0.5">{formatNutrition(energy.glycemic_profile?.net_carbs_g)}g</span>
                            </span>
                        </div>

                        {/* Active Sort Tag */}
                        {sortInfo && (
                            <div className="mt-2.5 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-zinc-100/50 dark:bg-zinc-800/50 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 border border-zinc-200/50 dark:border-zinc-700/50 shadow-sm">
                                <span className="opacity-60 uppercase tracking-widest text-[9px]">{sortInfo.label}:</span>
                                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">{sortInfo.value}</span>
                            </div>
                        )}
                    </div>

                    {/* Price & Bought Size summary */}
                    {financials?.price > 0 && (
                        <div className="text-right flex flex-col items-end justify-start ml-3 flex-shrink-0">
                            <span className="text-[13px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums font-mono">
                                {financials.currency || '$'}{financials.price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mt-0.5">
                                per {financials.weight}g
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Expanded Details ──────────────────────────────────────── */}
            {isExpanded && (
                <div className="px-4 pb-4 pt-2 space-y-6 border-t border-zinc-100 dark:border-zinc-800">
                    {/* Core Nutrition */}
                    <div>
                        <p className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 uppercase tracking-widest mb-3">Core Nutrition</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-600 uppercase tracking-widest mb-2">Macros</p>
                                {financials?.price > 0 && (
                                    <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800/60">
                                        <span className="text-[13px] text-zinc-600 dark:text-zinc-400">Serving Cost</span>
                                        <span className="text-[13px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                                            {financials.currency || '$'}{financials.price.toFixed(2)}
                                        </span>
                                    </div>
                                )}
                                <Metric label="Calories" value={energy.calories_kcal} unit="kcal" fieldKey="calories_kcal" />
                                <Metric label="Protein" value={protein.total_protein_g} unit="g" fieldKey="total_protein_g" />
                                <Metric label="Total Fat" value={lipids.total_fat_g} unit="g" fieldKey="total_fat_g" goodIfHigh={null} />
                                <Metric label="Net Carbs" value={energy.glycemic_profile?.net_carbs_g} unit="g" fieldKey="net_carbs_g" goodIfHigh={null} />
                                <Metric label="Fiber" value={(system.digestive_transit?.fiber_breakdown_g?.soluble || 0) + (system.digestive_transit?.fiber_breakdown_g?.insoluble || 0)} unit="g" fieldKey="fiber_g" />
                                <Metric label="Sugar" value={energy.glycemic_profile?.sugar_g} unit="g" fieldKey="sugar_g" goodIfHigh={false} />
                                <Metric label="Trans Fat" value={lipids.inflammatory_profile?.trans_fats_g} unit="g" goodIfHigh={false} />
                                <Metric label="Cholesterol" value={lipids.cholesterol_mg} unit="mg" fieldKey="cholesterol_mg" goodIfHigh={false} />
                                <Metric label="Sodium" value={micros.electrolytes_mg?.sodium} unit="mg" fieldKey="sodium" goodIfHigh={false} />
                            </div>
                            <div>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-600 uppercase tracking-widest mb-2">Key Micronutrients</p>
                                <Metric label="Vitamin D" value={micros.vitamins_complete?.d_iu} unit="IU" fieldKey="d_iu" />
                                <Metric label="Vitamin C" value={micros.vitamins_complete?.c_mg} unit="mg" fieldKey="c_mg" />
                                <Metric label="Magnesium" value={micros.electrolytes_mg?.magnesium} unit="mg" fieldKey="magnesium" />
                                <Metric label="Potassium" value={micros.electrolytes_mg?.potassium} unit="mg" fieldKey="potassium" />
                                <Metric label="Calcium" value={micros.electrolytes_mg?.calcium} unit="mg" fieldKey="calcium" />
                                <Metric label="Zinc" value={micros.trace_minerals_mcg?.zinc} unit="mcg" fieldKey="zinc" />
                                <Metric label="Iron" value={micros.trace_minerals_mcg?.iron} unit="mcg" fieldKey="iron" />
                                <Metric label="Selenium" value={micros.trace_minerals_mcg?.selenium} unit="mcg" fieldKey="selenium" />
                            </div>
                        </div>
                    </div>

                    {/* Specialized Sections */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Section title="Performance">
                            <Metric label="Creatine" value={perf.anabolic_support_mg?.creatine} unit="mg" fieldKey="creatine" />
                            <Metric label="Citrulline (Pump)" value={perf.vascular_pump_mg?.citrulline} unit="mg" fieldKey="citrulline" />
                            <Metric label="Nitrates" value={perf.vascular_pump_mg?.nitrates} unit="mg" fieldKey="nitrates" />
                            <Metric label="Tyrosine (Focus)" value={perf.neuro_drive_mg?.tyrosine} unit="mg" fieldKey="tyrosine" />
                        </Section>

                        <Section title="Sexual Vitality">
                            <Metric label="Zinc (T-support)" value={micros.trace_minerals_mcg?.zinc} unit="mcg" fieldKey="zinc" />
                            <Metric label="Boron (Free-T)" value={micros.trace_minerals_mcg?.boron} unit="mcg" fieldKey="boron" />
                            <Metric label="Maca Alkaloids" value={bioactives.sexual_vitality_mg?.maca_alkaloids} unit="mg" />
                            <Metric label="Phenylethylamine" value={bioactives.sexual_vitality_mg?.phenylethylamine_pea} unit="mg" />
                        </Section>

                        <Section title="Protein & Recovery">
                            <Metric label="Leucine (mTOR)" value={protein.essential_aminos_mg?.leucine} unit="mg" fieldKey="leucine" />
                            <Metric label="Glutamine" value={protein.recovery_aminos_mg?.glutamine} unit="mg" fieldKey="glutamine" />
                            <Metric label="EPA+DHA" value={(lipids.omega_3_breakdown_mg?.epa || 0) + (lipids.omega_3_breakdown_mg?.dha || 0)} unit="mg" fieldKey="omega_3_total" />
                            <Metric label="Collagen (Hydroxyproline)" value={protein.collagen_matrix_mg?.hydroxyproline} unit="mg" />
                        </Section>

                        <Section title="Longevity">
                            <Metric label="Glutathione" value={bioactives.antioxidants_mg?.glutathione} unit="mg" fieldKey="glutathione" />
                            <Metric label="Spermidine" value={bioactives.longevity_compounds_mg?.spermidine} unit="mg" fieldKey="spermidine" />
                            <Metric label="CoQ10" value={energy.mitochondrial_fuel_mg?.coq10} unit="mg" fieldKey="coq10" />
                            <Metric label="NAC (Liver/Lung)" value={system.liver_detox?.n_acetyl_cysteine} unit="mg" fieldKey="n_acetyl_cysteine" />
                        </Section>

                        <Section title="Kidney & Gut">
                            <Metric label="Oxalates" value={system.kidney_health?.oxalates_mg} unit="mg" goodIfHigh={false} />
                            <Metric label="FODMAP Load" value={system.digestive_transit?.fodmap_profile?.load} unit="" goodIfHigh={false} />
                            <Metric label="Fiber (Total)" value={(system.digestive_transit?.fiber_breakdown_g?.soluble || 0) + (system.digestive_transit?.fiber_breakdown_g?.insoluble || 0)} unit="g" fieldKey="fiber_g" />
                        </Section>

                        <Section title="Dental">
                            <Metric label="Fluoride" value={micros.trace_minerals_mcg?.fluoride} unit="mcg" goodIfHigh={false} fieldKey="fluoride" />
                            <Metric label="Xylitol" value={system.dental_health?.remineralization_mg?.xylitol} unit="mg" />
                            <Metric label="Enamel Risk" value={system.dental_health?.enamel_risk} unit="" goodIfHigh={false} />
                        </Section>
                    </div>
                </div>
            )}

            <button
                className="w-full py-2.5 text-center text-[11px] text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-900 transition border-t border-zinc-100 dark:border-zinc-800"
                onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
            >
                {isExpanded ? 'Collapse' : 'Show full profile'}
            </button>
        </div>
    );
};

export default VitalityCard;

