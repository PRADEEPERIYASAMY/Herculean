import React, { useRef, useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { Info, Brain, TrendingUp, TrendingDown } from 'lucide-react';
import { getNutrientInfo } from '../utils/nutrientInfo';
import { mapAiKeyToNutrientKey } from '../utils/nutritionHelpers';
import { useUser } from '../contexts/UserContext';

const TOOLTIP_WIDTH = 288;
const MARGIN = 10;

export default function InfoTooltip({ text, nutrientKey, dv, goodIfHigh }) {
    const { profile } = useUser();
    const triggerRef = useRef(null);
    const tooltipRef = useRef(null);
    const [visible, setVisible] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0, above: false, arrowLeft: 144 });

    const computePosition = useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const tooltipH = tooltipRef.current ? tooltipRef.current.offsetHeight : 400;

        // Vertical — prefer below, flip above if not enough room
        const spaceBelow = vh - rect.bottom - MARGIN;
        const above = spaceBelow < tooltipH + 12 && rect.top - MARGIN > spaceBelow;
        let top = above ? rect.top - tooltipH - 12 : rect.bottom + 12;
        top = Math.max(MARGIN, Math.min(top, vh - tooltipH - MARGIN));

        // Horizontal — center on trigger, clamp to viewport
        let left = rect.left + rect.width / 2 - TOOLTIP_WIDTH / 2;
        left = Math.max(MARGIN, Math.min(left, vw - TOOLTIP_WIDTH - MARGIN));

        // Arrow points back to trigger center
        const arrowLeft = Math.max(12, Math.min(rect.left + rect.width / 2 - left, TOOLTIP_WIDTH - 12));

        setPos({ top, left, above, arrowLeft });
    }, []);

    const show = useCallback(() => {
        setVisible(true);
        requestAnimationFrame(() => {
            computePosition();
            requestAnimationFrame(computePosition); // second pass with real height
        });
    }, [computePosition]);

    const hide = useCallback(() => setVisible(false), []);

    useEffect(() => {
        if (!visible) return;
        window.addEventListener('scroll', computePosition, true);
        window.addEventListener('resize', computePosition);
        return () => {
            window.removeEventListener('scroll', computePosition, true);
            window.removeEventListener('resize', computePosition);
        };
    }, [visible, computePosition]);

    // ── Resolve nutrient data ─────────────────────────────────────
    let resolvedText = text;
    let aiNumericalTarget = null;
    let aiNumericalUnit = '';

    if (profile?.lastAnalysis && nutrientKey) {
        if (!resolvedText && profile.lastAnalysis.justifications) {
            if (profile.lastAnalysis.justifications[nutrientKey]) {
                resolvedText = profile.lastAnalysis.justifications[nutrientKey];
            } else {
                for (const [aiKey, rationale] of Object.entries(profile.lastAnalysis.justifications)) {
                    if (mapAiKeyToNutrientKey(aiKey) === nutrientKey || mapAiKeyToNutrientKey(aiKey) === mapAiKeyToNutrientKey(nutrientKey)) {
                        resolvedText = rationale;
                        break;
                    }
                }
            }
        }

        const searchTarget = (obj) => {
            if (!obj || typeof obj !== 'object') return null;
            for (const [key, value] of Object.entries(obj)) {
                if (key === 'justifications') continue;
                if (typeof value === 'number' || typeof value === 'string') {
                    if (mapAiKeyToNutrientKey(key) === nutrientKey || mapAiKeyToNutrientKey(key) === mapAiKeyToNutrientKey(nutrientKey))
                        return value;
                } else if (typeof value === 'object') {
                    const res = searchTarget(value);
                    if (res !== null) return res;
                }
            }
            return null;
        };

        aiNumericalTarget = searchTarget(profile.lastAnalysis);
        if (aiNumericalTarget !== null && typeof aiNumericalTarget === 'number') {
            aiNumericalTarget = Number.isInteger(aiNumericalTarget) ? aiNumericalTarget : aiNumericalTarget.toFixed(1);
        }
        if (nutrientKey.endsWith('_mg')) aiNumericalUnit = 'mg';
        else if (nutrientKey.endsWith('_mcg')) aiNumericalUnit = 'mcg';
        else if (nutrientKey.endsWith('_g')) aiNumericalUnit = 'g';
        else if (nutrientKey.endsWith('_iu')) aiNumericalUnit = 'IU';
        else if (nutrientKey === 'calories_kcal') aiNumericalUnit = 'kcal';
    }

    if (!resolvedText && !nutrientKey) return null;

    const mappedKey = mapAiKeyToNutrientKey(nutrientKey);
    const staticInfo = mappedKey ? getNutrientInfo(mappedKey) : null;

    const getDVColor = (dv, goodIfHigh) => {
        if (dv == null) return '';
        if (goodIfHigh === null || goodIfHigh === undefined) return 'text-zinc-400 dark:text-zinc-500';
        if (goodIfHigh) {
            if (dv < 50) return 'text-red-500 dark:text-red-400';
            if (dv < 100) return 'text-amber-500 dark:text-amber-400';
            return 'text-emerald-500 dark:text-emerald-400';
        } else {
            if (dv < 50) return 'text-emerald-500 dark:text-emerald-400';
            if (dv < 100) return 'text-amber-500 dark:text-amber-400';
            return 'text-red-500 dark:text-red-400';
        }
    };

    // ── Portal tooltip ────────────────────────────────────────────
    const tooltip = visible ? (
        <div
            ref={tooltipRef}
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: TOOLTIP_WIDTH, zIndex: 99999, pointerEvents: 'none' }}
        >
            {/* Arrow — top (tooltip below trigger) */}
            {!pos.above && (
                <div style={{ left: pos.arrowLeft - 5, top: -5, position: 'absolute' }}
                    className="w-2.5 h-2.5 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 border-t border-l rotate-45" />
            )}

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-4 shadow-2xl">

                {staticInfo && (
                    <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-zinc-900 dark:text-zinc-100 font-semibold text-[12px] leading-snug">{staticInfo.name}</p>
                        {dv !== null && dv !== undefined && (
                            <span className={`text-[11px] font-bold flex-shrink-0 tabular-nums ${getDVColor(dv, goodIfHigh ?? staticInfo.goodIfHigh)}`}>
                                {dv}% DV
                            </span>
                        )}
                    </div>
                )}

                {(resolvedText || aiNumericalTarget !== null) && (
                    <div className="mb-3">
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5 text-zinc-900 dark:text-zinc-100 font-semibold">
                                <Brain size={12} className="text-purple-500 dark:text-purple-400" />
                                <span className="text-[11px]">AI Rationale</span>
                            </div>
                            {aiNumericalTarget !== null && (
                                <div className="flex items-center gap-1 bg-purple-50 dark:bg-purple-900/20 px-2 py-0.5 rounded border border-purple-100 dark:border-purple-800/30">
                                    <span className="text-[9px] text-purple-600 dark:text-purple-400 uppercase tracking-widest font-bold">Your Target</span>
                                    <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 font-mono">{aiNumericalTarget}{aiNumericalUnit}</span>
                                </div>
                            )}
                        </div>
                        {resolvedText && <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">"{resolvedText}"</p>}
                    </div>
                )}

                {(resolvedText || aiNumericalTarget !== null) && staticInfo && (
                    <div className="h-px w-full bg-zinc-100 dark:bg-zinc-800 mb-3" />
                )}

                {staticInfo && (
                    <div>
                        <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed mb-3">{staticInfo.description}</p>
                        {staticInfo.target && (
                            <div className="bg-zinc-50 dark:bg-zinc-800/60 rounded-xl px-3 py-2 mb-2 border border-zinc-100 dark:border-zinc-700/50">
                                <p className="text-[9px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-medium mb-0.5">Daily Target</p>
                                <p className="text-zinc-700 dark:text-zinc-300 text-[11px] leading-snug">{staticInfo.target}</p>
                            </div>
                        )}
                        {staticInfo.ranges && (
                            <div className="bg-zinc-50 dark:bg-zinc-800/60 rounded-xl px-3 py-2 mb-2 border border-zinc-100 dark:border-zinc-700/50">
                                <p className="text-[9px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest font-medium mb-1">Clinical Ranges</p>
                                <p className="text-zinc-700 dark:text-zinc-300 text-[10px] leading-snug">{staticInfo.ranges}</p>
                            </div>
                        )}
                        {(staticInfo.foodsToIncrease?.length > 0 || staticInfo.foodsToDecrease?.length > 0) && (
                            <div className="space-y-2 mt-3 mb-2">
                                {staticInfo.foodsToIncrease?.length > 0 && (
                                    <div>
                                        <div className="flex items-center gap-1 mb-1 text-emerald-600 dark:text-emerald-400">
                                            <TrendingUp size={10} />
                                            <span className="text-[9px] uppercase tracking-wider font-bold">Foods to Increase</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {staticInfo.foodsToIncrease.slice(0, 4).map((f, i) => (
                                                <span key={i} className="text-[9px] bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 px-1.5 py-0.5 rounded-md">{f}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {staticInfo.foodsToDecrease?.length > 0 && (
                                    <div>
                                        <div className="flex items-center gap-1 mb-1 text-red-600 dark:text-red-400">
                                            <TrendingDown size={10} />
                                            <span className="text-[9px] uppercase tracking-wider font-bold">Foods to Decrease</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {staticInfo.foodsToDecrease.slice(0, 4).map((f, i) => (
                                                <span key={i} className="text-[9px] bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/50 px-1.5 py-0.5 rounded-md">{f}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {staticInfo.source && (
                            <p className="text-zinc-400 dark:text-zinc-600 text-[10px] italic leading-snug mt-2">Calculated: {staticInfo.source}</p>
                        )}
                    </div>
                )}
            </div>

            {/* Arrow — bottom (tooltip above trigger) */}
            {pos.above && (
                <div style={{ left: pos.arrowLeft - 5, bottom: -5, position: 'absolute' }}
                    className="w-2.5 h-2.5 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 border-b border-r rotate-45" />
            )}
        </div>
    ) : null;

    return (
        <span
            ref={triggerRef}
            onMouseEnter={show}
            onMouseLeave={hide}
            className="relative inline-flex items-center cursor-help normal-case tracking-normal"
        >
            <Info
                size={10}
                className={`flex-shrink-0 transition-colors ${visible ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-400 dark:text-zinc-600'}`}
            />
            {typeof document !== 'undefined' && ReactDOM.createPortal(tooltip, document.body)}
        </span>
    );
}

