import React, { useState, useEffect } from 'react';
import { useUser } from '../contexts/UserContext';
import { useAuth } from '../contexts/AuthContext';
import { analyzeUserProfile } from '../services/aiService';
import {
    Activity, Zap, Brain, Save, Heart, Shield,
    Flame, Scale, Thermometer, ShoppingBag,
    ChevronRight, AlertTriangle, Dna, Droplet, Copy
} from 'lucide-react';

export default function HealthProfile() {
    const { profile, saveProfile } = useUser();
    const [analyzing, setAnalyzing] = useState(false);

    // New Schema V1.3 Structure
    const [formData, setFormData] = useState({
        biometrics: {
            gender: 'male',
            dob: '1999-01-01', // Default DOB
            age: 25, // Calculated
            height_cm: 175,
            weight_kg: 70,
            target_weight_kg: 75,
            body_fat_percent: 15,
            target_body_fat_percent: 12
        },
        activity: {
            steps_average: 8000,
            gym_sessions_week: 3,
            cardio_minutes_week: 0,
            goal: 'maintain'
        },
        hormonal: {
            ejaculation_freq_daily: 1, // Male, expanded to Daily
            ejaculation_activity: 'masturbation', // 'masturbation', 'sex'
            ejaculation_duration_daily_total: 15,
            ejaculation_time_of_day: 'evening', // 'morning', 'evening', 'multiple'
            menstrual_phase: 'follicular',    // Female
            hair_loss_concern: false
        },
        medical_preferences: {
            kidney_stone_history: false,
            bloating_sensitive: false,
            acne_prone: false,
            body_odor_concern: false,
            skin_type: 'normal'
        },
        longevity: {
            hair_goals: [], // ['density', 'prevent_greys', 'hairline', 'thickness', 'scalp_health']
            skin_goals: [], // ['collagen_density', 'elasticity', 'glow_hydration', 'acne_free', 'uv_resistance']
            bone_goals: [], // ['density', 'joint_lubrication', 'anti_inflammatory', 'calcification_prevention']
            brain_goals: [], // ['deep_focus', 'memory_retention', 'mood_stability', 'neuro_protection', 'mental_stamina']
            eye_goals: [],   // ['visual_acuity', 'blue_light_defense', 'night_vision', 'dry_eye_prevention', 'macular_health']
            respiratory_goals: [], // ['sinus_clarity', 'lung_capacity', 'mucus_control', 'allergen_resistance', 'deep_breathing']
            gut_goals: [],   // ['microbiome_diversity', 'leak_proof_gut', 'acid_reflux_control', 'regularity', 'bloating_freedom']
            liver_goals: [],  // ['alcohol_defense', 'fatty_liver_guard', 'heavy_metal_detox', 'estrogen_control', 'glutathione_max']
            heart_goals: [],   // ['blood_pressure', 'arterial_flexibility', 'cholesterol_balance', 'athlete_heart', 'rhr_optimization']
            sexual_goals: [],   // ['semen_volume', 'erection_quality', 'refractory_period', 'morning_wood', 'high_libido']
            muscle_goals: [],   // ['hypertrophy_max', 'strength_power', 'muscle_density', 'fast_recovery', 'vascularity_pump']
            blood_goals: [],    // ['oxygen_max', 'sugar_stability', 'vessel_elasticity', 'clot_balance', 'iron_rich']
            kidney_goals: [],   // ['stone_prevention', 'filtration_speed', 'uric_acid_flush', 'fluid_balance', 'protein_processing']
            waste_goals: []     // ['stool_quality', 'urine_clarity', 'gas_reduction', 'odor_control', 'regularity_speed']
        }
    });

    const [analysisResult, setAnalysisResult] = useState(null);

    // Calculate Age Helper
    const calculateAge = (dob) => {
        const birthDate = new Date(dob);
        const difference = Date.now() - birthDate.getTime();
        const ageDate = new Date(difference);
        return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    // Update Age when DOB changes
    useEffect(() => {
        if (formData.biometrics.dob) {
            const age = calculateAge(formData.biometrics.dob);
            if (age !== formData.biometrics.age) {
                updateNested('biometrics', 'age', age);
            }
        }
    }, [formData.biometrics.dob]);

    // Load existing data
    useEffect(() => {
        if (profile) {
            setFormData(prev => ({
                ...prev,
                ...profile,
                // Ensure deep merge safety
                biometrics: { ...prev.biometrics, ...profile.biometrics },
                activity: { ...prev.activity, ...profile.activity },
                hormonal: { ...prev.hormonal, ...profile.hormonal },
                medical_preferences: { ...prev.medical_preferences, ...profile.medical_preferences }
            }));
            // Restore analysis if saved (optional, but good UX)
            if (profile.lastAnalysis) {
                setAnalysisResult(profile.lastAnalysis);
            }
        }
    }, [profile]);

    const handleCopyData = () => {
        const dataToCopy = {
            ...formData,
            lastAnalysis: analysisResult
        };
        navigator.clipboard.writeText(JSON.stringify(dataToCopy, null, 2))
            .then(() => alert('Data copied to clipboard!'))
            .catch(err => alert('Failed to copy data: ' + err));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Scrub Gender-Specific Template Leakage from the saved data
        const cleanFormData = JSON.parse(JSON.stringify(formData));
        if (cleanFormData.biometrics?.gender === 'male' && cleanFormData.hormonal) {
            delete cleanFormData.hormonal.menstrual_phase;
            delete cleanFormData.hormonal.hormone_cycle;
        }

        // Await the first save to ensure it completes before AI analysis
        await saveProfile(cleanFormData);

        try {
            setAnalyzing(true);
            const result = await analyzeUserProfile({ profile: cleanFormData });
            console.log("AI Analysis Result:", result.data);

            // Ensure all nutrient fields are populated with baseline values if missing
            const baselineNutrients = {
                zinc: 11, sodium: 2000, magnesium: 420, iron: 8, selenium: 55, cholesterol: 300,
                copper: 2, biotin_mcg: 30, vitamin_c_mg: 90, vitamin_a_rae_mcg: 900, vitamin_e_mg: 15,
                calcium_mg: 1000, vitamin_d_iu: 600, vitamin_k2_mcg: 100, boron_mg: 3,
                omega_3_dha_mg: 250, choline_mg: 550, lutein_mg: 10, zeaxanthin_mg: 2,
                quercetin_mg: 0, nac_mg: 0, glutamine_g: 5, fiber_g: 30, probiotics_billion_cfu: 5,
                silymarin_mg: 0, molybdenum_mcg: 45, coq10_mg: 100, nitrates_mg: 0, taurine_mg: 0,
                citrulline_mg: 0, pygeum_mg: 0, maca_mg: 0, creatine_mg: 5000, beta_alanine_mg: 0,
                leucine_g: 3, chromium_mcg: 35, folate_mcg: 400, vitamin_k1_mcg: 120,
                potassium_citrate_mg: 3500, astragalus_mg: 0, tart_cherry_mg: 0,
                chlorophyll_mg: 0, active_enzymes_iu: 0, magnesium_citrate_mg: 0,
                vitamin_b1_thiamin_mg: 1.2, vitamin_b2_riboflavin_mg: 1.3, vitamin_b3_niacin_mg: 16,
                vitamin_b5_pantothenic_acid_mg: 5, vitamin_b6_pyridoxine_mg: 1.7, vitamin_b12_cobalamin_mcg: 2.4,
                chloride_mg: 2300, manganese_mcg: 2300, iodine_mcg: 150,
                omega_3_total_mg: 1600, mcts_g: 0, spermidine_mg: 0,
                carnitine_mg: 0, pqq_mg: 0, alpha_lipoic_acid_mg: 0,
                hmb_mg: 0, phosphatidic_acid_mg: 0, arginine_mg: 0, agmatine_mg: 0, pycnogenol_mg: 0,
                tyrosine_mg: 0, alpha_gpc_mg: 0, caffeine_mg: 0, theanine_mg: 0,
                carnosine_mg: 0, sodium_bicarbonate_mg: 0, acetyl_l_carnitine_mg: 0,
                isoleucine_g: 2, valine_g: 2, lysine_g: 2, methionine_g: 1,
                histidine_g: 1, phenylalanine_g: 1, threonine_g: 1, tryptophan_g: 0.4,
                glycine_g: 3, proline_g: 2, hydroxyproline_g: 0, ornithine_g: 0,
                ala_mg: 0, epa_mg: 250, cla_mg: 0, phosphatidylserine_mg: 0,
                phosphorus_mg: 700, silicon_mg: 10, lithium_mcg: 1, fluoride_mg: 3, inositol_mg: 0,
                pea_mg: 0, l_dopa_mg: 0, saffron_mg: 0, melatonin_mg: 0,
                urolithin_a_mg: 0, fisetin_mg: 0, polyphenols_mg: 0, ergothioneine_mg: 0,
                resveratrol_mg: 0, glutathione_mg: 0
            };

            // Fill in missing nutrients
            const completedResult = {
                ...result.data,
                micros_mg: {
                    ...baselineNutrients,
                    ...result.data.micros_mg
                }
            };

            setAnalysisResult(completedResult);

            // Await the final save and strip undefineds that crash Firestore
            await saveProfile(JSON.parse(JSON.stringify({ ...formData, lastAnalysis: completedResult })));

            alert("Bio-Twin Profile Analyzed! Nutrients recalibrated.");
        } catch (error) {
            console.error("Analysis Failed:", error);
            alert("Saved, but AI Analysis failed: " + error.message);
        } finally {
            setAnalyzing(false);
        }
    };


    // Helper for updating nested state
    const updateNested = (section, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    return (
        <div className="min-h-screen bg-transparent transition-colors duration-300 py-12 px-4 sm:px-6 relative">

            {/* Removed colorful background ambience for pure black theme */}

            <div className="relative z-10 max-w-4xl mx-auto space-y-8">

                {/* Header */}
                <div className="text-center mb-10 relative">
                    <h1 className="text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                        Bio-Twin Configuration
                    </h1>
                    <p className="mt-2 text-lg text-zinc-500 dark:text-zinc-400">
                        Calibrate your <span className="text-zinc-900 dark:text-white font-semibold">Metadata</span> for precision targeting.
                    </p>
                    <button
                        type="button"
                        onClick={handleCopyData}
                        className="absolute right-0 top-0 flex items-center gap-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-3 py-2 rounded-lg transition-colors text-sm font-semibold"
                        title="Copy all data to clipboard"
                    >
                        <Copy size={16} />
                        <span className="hidden sm:inline">Copy Data</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">

                    {/* SECTION 1: CORE BIOMETRICS */}
                    <SectionCard title="1. The Core Biometrics" icon={<Dna className="text-zinc-500" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Gender Switch */}
                            <div className="col-span-full flex justify-center mb-4">
                                <div className="bg-zinc-100 dark:bg-zinc-900 p-1 rounded-full flex">
                                    {['male', 'female'].map(g => (
                                        <button
                                            key={g}
                                            type="button"
                                            onClick={() => updateNested('biometrics', 'gender', g)}
                                            className={`px-6 py-2 rounded-full font-bold capitalize transition-all ${formData.biometrics.gender === g
                                                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md'
                                                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                                                }`}
                                        >
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <InputGroup label="Date of Birth">
                                <div className="flex gap-2">
                                    <input type="date" value={formData.biometrics.dob || ''}
                                        onChange={(e) => updateNested('biometrics', 'dob', e.target.value)}
                                        className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all" />
                                    <div className="w-24 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 font-bold text-zinc-500">
                                        {formData.biometrics.age} yo
                                    </div>
                                </div>
                            </InputGroup>

                            <InputGroup label="Height (cm)">
                                <input type="number" value={formData.biometrics.height_cm}
                                    onChange={(e) => updateNested('biometrics', 'height_cm', Number(e.target.value))}
                                    className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all" />
                            </InputGroup>

                            {/* Enhanced Weight Inputs */}
                            <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-2">
                                <InputGroup label="Current Weight (kg)">
                                    <input type="number" value={formData.biometrics.weight_kg}
                                        onChange={(e) => updateNested('biometrics', 'weight_kg', Number(e.target.value))}
                                        className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all" />
                                </InputGroup>
                                <InputGroup label="Target Weight (kg)">
                                    <input type="number" value={formData.biometrics.target_weight_kg || ''}
                                        onChange={(e) => updateNested('biometrics', 'target_weight_kg', Number(e.target.value))}
                                        className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                        placeholder="Goal" />
                                </InputGroup>
                            </div>

                            <div className="col-span-1 md:col-span-2 space-y-6">
                                {/* Precision Body Fat Input */}
                                <PrecisionSlider
                                    label="Current Body Fat %"
                                    value={formData.biometrics.body_fat_percent}
                                    onChange={(v) => updateNested('biometrics', 'body_fat_percent', v)}
                                    min={3} max={50} step={0.5}
                                    unit="%"
                                />
                                <PrecisionSlider
                                    label="Target Body Fat %"
                                    value={formData.biometrics.target_body_fat_percent || 10}
                                    onChange={(v) => updateNested('biometrics', 'target_body_fat_percent', v)}
                                    min={3} max={50} step={0.5}
                                    unit="%"
                                    highlight={true}
                                />
                            </div>
                        </div>
                    </SectionCard>

                    {/* SECTION 2: ACTIVITY ("GOD MODE") */}
                    <SectionCard title="2. 'God Mode' Activity" icon={<Flame className="text-orange-500" />}>
                        <div className="space-y-6">
                            <PrecisionSlider
                                label="Daily Steps Average"
                                value={formData.activity.steps_average}
                                onChange={(v) => updateNested('activity', 'steps_average', v)}
                                min={0} max={50000} step={100}
                                unit=""
                            />

                            <InputGroup label="Resistance Training (Days/Week)">
                                <div className="flex gap-2">
                                    {[0, 1, 2, 3, 4, 5, 6, 7].map(d => (
                                        <button key={d} type="button"
                                            onClick={() => updateNested('activity', 'gym_sessions_week', d)}
                                            className={`w-10 h-10 rounded-lg font-bold border ${formData.activity.gym_sessions_week === d
                                                ? 'bg-orange-500 text-white border-orange-600'
                                                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                                                }`}
                                        >
                                            {d}
                                        </button>
                                    ))}
                                </div>
                            </InputGroup>

                            <InputGroup label="Primary Goal">
                                <select
                                    value={formData.activity.goal}
                                    onChange={(e) => updateNested('activity', 'goal', e.target.value)}
                                    className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                >
                                    <option value="cut">Cut (Fat Loss) - Strict Deficit</option>
                                    <option value="body_recomp">Body Recomposition - Fat Loss + Muscle Gain</option>
                                    <option value="maintain">Maintain - Performance</option>
                                    <option value="bulk">Bulk (Muscle Gain) - Surplus</option>
                                    <option value="cognitive">Cognitive Performance - Keto Bias</option>
                                </select>
                            </InputGroup>
                        </div>
                    </SectionCard>

                    {/* SECTION 3: HORMONAL & VITALITY */}
                    <SectionCard title="3. Hormonal & Vitality" icon={<Heart className="text-red-500" />}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {formData.biometrics.gender === 'male' ? (
                                <>
                                    <InputGroup label='"Release" Frequency (Daily)'>
                                        <input type="number"
                                            value={formData.hormonal.ejaculation_freq_daily}
                                            onChange={(e) => updateNested('hormonal', 'ejaculation_freq_daily', Number(e.target.value))}
                                            className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                            placeholder="#"
                                        />
                                    </InputGroup>
                                    <InputGroup label='Total Duration (Daily Minutes)'>
                                        <input type="number"
                                            value={formData.hormonal.ejaculation_duration_daily_total || 15}
                                            onChange={(e) => updateNested('hormonal', 'ejaculation_duration_daily_total', Number(e.target.value))}
                                            className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                            placeholder="Mins"
                                        />
                                    </InputGroup>
                                    <InputGroup label='Activity Type'>
                                        <select
                                            value={formData.hormonal.ejaculation_activity || 'masturbation'}
                                            onChange={(e) => updateNested('hormonal', 'ejaculation_activity', e.target.value)}
                                            className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                        >
                                            <option value="masturbation">Masturbation</option>
                                            <option value="sex">Partnered Sex</option>
                                            <option value="none">None / Retention</option>
                                        </select>
                                    </InputGroup>
                                    <InputGroup label='Typical Timing'>
                                        <select
                                            value={formData.hormonal.ejaculation_time_of_day || 'evening'}
                                            onChange={(e) => updateNested('hormonal', 'ejaculation_time_of_day', e.target.value)}
                                            className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                        >
                                            <option value="morning">Morning (Testosterone Peak)</option>
                                            <option value="afternoon">Afternoon</option>
                                            <option value="evening">Evening/Night (Sleep Aid)</option>
                                            <option value="multiple">Spread Throughout Day</option>
                                        </select>
                                    </InputGroup>
                                    <div className="col-span-1 md:col-span-2 text-xs text-zinc-400 bg-zinc-100 dark:bg-zinc-900 p-2 rounded-lg">
                                        <p>Directly impacts Daily Zinc, Selenium & Dopamine recovery targets.</p>
                                    </div>
                                </>
                            ) : (
                                <InputGroup label="Menstrual Status">
                                    <select
                                        value={formData.hormonal.menstrual_phase}
                                        onChange={(e) => updateNested('hormonal', 'menstrual_phase', e.target.value)}
                                        className="w-full p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-[#2a2a2f] rounded-lg text-sm focus:ring-1 focus:ring-zinc-400 outline-none text-zinc-900 dark:text-white transition-all"
                                    >
                                        <option value="follicular">Follicular (Normal)</option>
                                        <option value="luteal">Luteal (High Burn/Cravings)</option>
                                        <option value="menstruation">Menstruation (Iron Loading)</option>
                                        <option value="post_menopausal">Post-Menopausal</option>
                                    </select>
                                </InputGroup>
                            )}

                            <ToggleCard
                                label="Hair Loss Concerns?"
                                desc={formData.biometrics.gender === 'male' ? "Prioritizes DHT Blockers (Pumpkin Seed Oil)" : "Prioritizes Biotin & Collagen"}
                                active={formData.hormonal.hair_loss_concern}
                                onClick={() => updateNested('hormonal', 'hair_loss_concern', !formData.hormonal.hair_loss_concern)}
                            />
                        </div>
                    </SectionCard>

                    {/* SECTION 4: SYSTEM SPECIFIC */}
                    <SectionCard title="4. System Diagnostics" icon={<Shield className="text-green-500" />}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <ToggleCard
                                label="Bloating / Gas?"
                                desc="Activates Low-FODMAP mode."
                                active={formData.medical_preferences.bloating_sensitive}
                                onClick={() => updateNested('medical_preferences', 'bloating_sensitive', !formData.medical_preferences.bloating_sensitive)}
                            />
                            <ToggleCard
                                label="Kidney Stone History?"
                                desc="Strict Oxalate Limits (No Spinach/Almonds)."
                                active={formData.medical_preferences.kidney_stone_history}
                                onClick={() => updateNested('medical_preferences', 'kidney_stone_history', !formData.medical_preferences.kidney_stone_history)}
                            />
                            <ToggleCard
                                label="Body Odor Concerns?"
                                desc="Limits TMAO/Sulfur. Adds Chlorophyll."
                                active={formData.medical_preferences.body_odor_concern}
                                onClick={() => updateNested('medical_preferences', 'body_odor_concern', !formData.medical_preferences.body_odor_concern)}
                            />
                            <ToggleCard
                                label="Acne Prone?"
                                desc="Aesthetics Mode (Low Dairy/GI)."
                                active={formData.medical_preferences.acne_prone}
                                onClick={() => updateNested('medical_preferences', 'acne_prone', !formData.medical_preferences.acne_prone)}
                            />
                        </div>
                    </SectionCard>

                    {/* SECTION 5: LONG TERM GOALS */}
                    <SectionCard title="5. The Century Plan (100-Year Vision)" icon={<Thermometer className="text-zinc-500" />}>
                        <div className="space-y-6">
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">
                                Prioritize your longevity targets. The AI will aggressively tune micronutrients to serve these long-term biological assets.
                            </p>

                            <MultiSelectCapsule
                                label="Priority 1: Hair Architecture"
                                options={[
                                    { value: 'density', label: 'Maximum Density' },
                                    { value: 'prevent_greys', label: 'Pigment Protection (No Greys)' },
                                    { value: 'hairline', label: 'Hairline Defense (DHT Block)' },
                                    { value: 'thickness', label: 'Strand Thickness' },
                                    { value: 'scalp_health', label: 'Scalp Ecosystem' },
                                    { value: 'growth_speed', label: 'Accelerated Growth' }
                                ]}
                                selected={formData.longevity?.hair_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'hair_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 2: Face & Skin Structure"
                                options={[
                                    { value: 'collagen_density', label: 'Collagen Banking (Anti-Wrinkle)' },
                                    { value: 'elasticity', label: 'Elasticity & Snap-Back' },
                                    { value: 'glow_hydration', label: 'Hydration Glow (Glass Skin)' },
                                    { value: 'acne_free', label: 'Zero Blemish / Oil Control' },
                                    { value: 'uv_resistance', label: 'Internal Sunscreen (UV Resistance)' },
                                    { value: 'dark_circles', label: 'Eye Defense (Dark Circles)' }
                                ]}
                                selected={formData.longevity?.skin_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'skin_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 3: Bone & Joint Integrity"
                                options={[
                                    { value: 'density', label: 'Maximum Bone Density' },
                                    { value: 'joint_lubrication', label: 'Joint Lubrication (Synovial Fluid)' },
                                    { value: 'anti_inflammatory', label: 'Anti-Inflammatory (Pain-Free)' },
                                    { value: 'calcification_prevention', label: 'Calcification Control (K2 Focus)' },
                                    { value: 'fracture_proofing', label: 'Fracture Proofing' }
                                ]}
                                selected={formData.longevity?.bone_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'bone_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 4: Brain & Cognitive Power"
                                options={[
                                    { value: 'deep_focus', label: 'Deep Focus (Flow State)' },
                                    { value: 'memory_retention', label: 'Memory Retention (Long-Term)' },
                                    { value: 'neuro_protection', label: 'Neuro-Protection (Anti-Aging)' },
                                    { value: 'mood_stability', label: 'Mood Stability (Serotonin/Dopamine)' },
                                    { value: 'mental_stamina', label: 'Mental Stamina (No Crash)' }
                                ]}
                                selected={formData.longevity?.brain_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'brain_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 5: Vision & Eye Health"
                                options={[
                                    { value: 'visual_acuity', label: '20/20 Maintenance (Sharpness)' },
                                    { value: 'blue_light_defense', label: 'Blue Light Defense (Screen Protection)' },
                                    { value: 'night_vision', label: 'Night Vision Enhancement' },
                                    { value: 'dry_eye_prevention', label: 'Tear Film Quality (Dry Eye)' },
                                    { value: 'macular_health', label: 'Macular Integrity (Long-Term)' }
                                ]}
                                selected={formData.longevity?.eye_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'eye_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 6: Nose, Sinus & Lung Defense"
                                options={[
                                    { value: 'sinus_clarity', label: 'Sinus Clarity (No Congestion)' },
                                    { value: 'lung_capacity', label: 'Max Lung Capacity (VO2 Max)' },
                                    { value: 'mucus_control', label: 'Mucus Balance (NAC Focus)' },
                                    { value: 'allergen_resistance', label: 'Allergen Resistance (Histamine Control)' },
                                    { value: 'pollution_detox', label: 'Pollution/Smoke Detox' }
                                ]}
                                selected={formData.longevity?.respiratory_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'respiratory_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 7: Gut, Digestion & Stomach"
                                options={[
                                    { value: 'microbiome_diversity', label: 'Microbiome Diversity (Probiotics)' },
                                    { value: 'leak_proof_gut', label: 'Leak-Proof Gut (L-Glutamine)' },
                                    { value: 'acid_reflux_control', label: 'Acid Reflux Defense' },
                                    { value: 'regularity', label: 'Clockwork Regularity' },
                                    { value: 'bloating_freedom', label: 'Zero Bloating / Gas' }
                                ]}
                                selected={formData.longevity?.gut_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'gut_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 8: Liver & Detoxification"
                                options={[
                                    { value: 'alcohol_defense', label: 'Alcohol Defense (Hangover Proof)' },
                                    { value: 'fatty_liver_guard', label: 'Fatty Liver Guard (Visceral Fat)' },
                                    { value: 'heavy_metal_detox', label: 'Heavy Metal Detox' },
                                    { value: 'estrogen_control', label: 'Estrogen Control (Hormonal Detox)' },
                                    { value: 'glutathione_max', label: 'Master Antioxidant (Glutathione Max)' }
                                ]}
                                selected={formData.longevity?.liver_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'liver_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 9: Heart & Cardiovascular"
                                options={[
                                    { value: 'blood_pressure', label: 'Blood Pressure Optimization' },
                                    { value: 'arterial_flexibility', label: 'Artery Flexibility (Nitric Oxide)' },
                                    { value: 'cholesterol_balance', label: 'Cholesterol Ratio (HDL Focus)' },
                                    { value: 'athlete_heart', label: 'Athlete\'s Heart (Stroke Volume)' },
                                    { value: 'rhr_optimization', label: 'Resting Heart Rate (RHR) Drop' }
                                ]}
                                selected={formData.longevity?.heart_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'heart_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 10: Male Virility & Sexual Health"
                                options={[
                                    { value: 'semen_volume', label: 'Semen Volume (Load Size)' },
                                    { value: 'erection_quality', label: 'Erection Quality (EQ/Hardness)' },
                                    { value: 'refractory_period', label: 'Rapid Refractory Period' },
                                    { value: 'morning_wood', label: 'Morning Wood Consistency' },
                                    { value: 'high_libido', label: 'High Libido (Drive)' }
                                ]}
                                selected={formData.longevity?.sexual_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'sexual_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 11: Muscle & Athletic Performance"
                                options={[
                                    { value: 'hypertrophy_max', label: 'Hypertrophy (Max Growth)' },
                                    { value: 'strength_power', label: 'Strength & Power Output' },
                                    { value: 'muscle_density', label: 'Muscle Density (Hardness)' },
                                    { value: 'fast_recovery', label: 'Rapid Recovery Speed' },
                                    { value: 'vascularity_pump', label: 'Vascularity (Vein Popping)' }
                                ]}
                                selected={formData.longevity?.muscle_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'muscle_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 12: Blood Health & Circulation"
                                options={[
                                    { value: 'oxygen_max', label: 'Oxygen Maximization (Hemoglobin)' },
                                    { value: 'sugar_stability', label: 'Sugar Stability (A1C Control)' },
                                    { value: 'vessel_elasticity', label: 'Vessel Elasticity (Varicose Defense)' },
                                    { value: 'clot_balance', label: 'Clotting Balance' },
                                    { value: 'iron_rich', label: 'Anemia Defense (Iron Rich)' }
                                ]}
                                selected={formData.longevity?.blood_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'blood_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 13: Kidney & Renal Health"
                                options={[
                                    { value: 'stone_prevention', label: 'Stone Prevention (Oxalate Defense)' },
                                    { value: 'filtration_speed', label: 'Filtration Efficiency (GFR Support)' },
                                    { value: 'uric_acid_flush', label: 'Uric Acid Flush (Gout Defense)' },
                                    { value: 'fluid_balance', label: 'Fluid Balance (Anti-Bloat)' },
                                    { value: 'protein_processing', label: 'Protein Load Support' }
                                ]}
                                selected={formData.longevity?.kidney_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'kidney_goals', newSelection)}
                            />

                            <MultiSelectCapsule
                                label="Priority 14: Bio-Waste & Excretion (Stool/Urine/Gas)"
                                options={[
                                    { value: 'stool_quality', label: 'Perfect Stool (Bristol Scale Ideal)' },
                                    { value: 'urine_clarity', label: 'Urine Clarity & pH Balance' },
                                    { value: 'gas_reduction', label: 'Gas & Bloating Reduction (Fart Control)' },
                                    { value: 'odor_control', label: 'Body Odor/Waste Scent Optimization' },
                                    { value: 'regularity_speed', label: 'Daily Regularity (Constipation Defense)' }
                                ]}
                                selected={formData.longevity?.waste_goals || []}
                                onChange={(newSelection) => updateNested('longevity', 'waste_goals', newSelection)}
                            />
                        </div>
                    </SectionCard>

                    {/* RESULTS DISPLAY */}
                    {analysisResult && (
                        <div className="bg-zinc-900/10 border border-zinc-500/20 rounded-2xl p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            
                            {/* MEDICAL DISCLAIMER LAYER */}
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-xl p-4 flex items-start gap-3">
                                <AlertTriangle className="text-red-600 dark:text-red-500 shrink-0 mt-0.5" />
                                <div className="text-sm text-red-800 dark:text-red-300">
                                    <span className="font-bold uppercase tracking-wide">Medical Disclaimer:</span> This profile is an AI-generated biological estimation. Values exceeding standard Upper Limits (ULs) or customized medical restrictions have been forcefully capped for your safety. Always consult a physician before beginning any high-dose nutritional protocol.
                                </div>
                            </div>

                            <div className="flex items-center gap-3 mb-4">
                                <Brain className="text-zinc-500" />
                                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Bio-Twin Analysis Report</h3>
                            </div>

                            {/* Calories & Macros Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <ResultCard label="Daily Target" value={`${analysisResult.calories.target} kcal`} sub={`BMR: ${analysisResult.calories.bmr}`} />
                                <ResultCard label="Protein" value={`${analysisResult.macros_g.protein}g`} sub="Anabolic" />
                                <ResultCard label="Fats" value={`${analysisResult.macros_g.fat}g`} sub="Hormonal" />
                                <ResultCard label="Carbs" value={`${analysisResult.macros_g.carbs}g`} sub="Fuel" />
                            </div>

                            {/* Micros Grid */}
                            <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800">
                                <h4 className="text-sm font-bold text-zinc-500 uppercase mb-3">Comprehensive Micronutrient Targets</h4>
                                <div className="grid grid-cols-3 gap-3">
                                    {(() => {
                                        // MASTER NUTRIENT CONFIGURATION
                                        const masterNutrientList = [
                                            // 1. Core Minerals
                                            { key: 'zinc', label: 'Zinc', unit: 'mg' },
                                            { key: 'sodium', label: 'Sodium', unit: 'mg' },
                                            { key: 'magnesium', label: 'Magnesium', unit: 'mg' },
                                            { key: 'iron', label: 'Iron', unit: 'mg' },
                                            { key: 'calcium_mg', label: 'Calcium', unit: 'mg' },
                                            { key: 'potassium_citrate_mg', label: 'Potassium', unit: 'mg' },
                                            { key: 'chloride_mg', label: 'Chloride', unit: 'mg' },

                                            // 2. Vitamins (Complete)
                                            { key: 'vitamin_a_rae_mcg', label: 'Vitamin A (RAE)', unit: 'mcg' },
                                            { key: 'vitamin_c_mg', label: 'Vitamin C', unit: 'mg' },
                                            { key: 'vitamin_d_iu', label: 'Vitamin D3', unit: 'IU' },
                                            { key: 'vitamin_e_mg', label: 'Vitamin E', unit: 'mg' },
                                            { key: 'vitamin_k1_mcg', label: 'Vitamin K1', unit: 'mcg' },
                                            { key: 'vitamin_k2_mcg', label: 'Vitamin K2', unit: 'mcg' },
                                            // B-Complex
                                            { key: 'vitamin_b1_thiamin_mg', label: 'Thiamin (B1)', unit: 'mg' },
                                            { key: 'vitamin_b2_riboflavin_mg', label: 'Riboflavin (B2)', unit: 'mg' },
                                            { key: 'vitamin_b3_niacin_mg', label: 'Niacin (B3)', unit: 'mg' },
                                            { key: 'vitamin_b5_pantothenic_acid_mg', label: 'Pantothenic Acid (B5)', unit: 'mg' },
                                            { key: 'vitamin_b6_pyridoxine_mg', label: 'Pyridoxine (B6)', unit: 'mg' },
                                            { key: 'biotin_mcg', label: 'Biotin (B7)', unit: 'mcg' },
                                            { key: 'folate_mcg', label: 'Folate (B9)', unit: 'mcg' },
                                            { key: 'vitamin_b12_cobalamin_mcg', label: 'Cobalamin (B12)', unit: 'mcg' },
                                            { key: 'choline_mg', label: 'Choline', unit: 'mg' },

                                            // 3. Trace Minerals
                                            { key: 'selenium', label: 'Selenium', unit: 'mcg' },
                                            { key: 'copper', label: 'Copper', unit: 'mg' },
                                            { key: 'manganese_mcg', label: 'Manganese', unit: 'mcg' },
                                            { key: 'iodine_mcg', label: 'Iodine', unit: 'mcg' },
                                            { key: 'chromium_mcg', label: 'Chromium', unit: 'mcg' },
                                            { key: 'molybdenum_mcg', label: 'Molybdenum', unit: 'mcg' },
                                            { key: 'boron_mg', label: 'Boron', unit: 'mg' },
                                            { key: 'silicon_mg', label: 'Silicon', unit: 'mg' },
                                            { key: 'lithium_mcg', label: 'Lithium', unit: 'mcg' },
                                            { key: 'fluoride_mg', label: 'Fluoride', unit: 'mg' },

                                            // 4. Lipids & Fatty Acids
                                            { key: 'cholesterol', label: 'Cholesterol', unit: 'mg' },
                                            { key: 'omega_3_total_mg', label: 'Omega-3 Total', unit: 'mg' },
                                            { key: 'omega_3_dha_mg', label: 'Omega-3 DHA', unit: 'mg' },
                                            { key: 'ala_mg', label: 'ALA (Omega-3)', unit: 'mg' },
                                            { key: 'epa_mg', label: 'EPA (Omega-3)', unit: 'mg' },
                                            { key: 'mcts_g', label: 'MCTs', unit: 'g' },
                                            { key: 'cla_mg', label: 'CLA', unit: 'mg' },
                                            { key: 'phosphatidylserine_mg', label: 'Phosphatidylserine', unit: 'mg' },

                                            // 5. Amino Acids (Protein Blocks)
                                            { key: 'leucine_g', label: 'Leucine', unit: 'g' },
                                            { key: 'isoleucine_g', label: 'Isoleucine', unit: 'g' },
                                            { key: 'valine_g', label: 'Valine', unit: 'g' },
                                            { key: 'lysine_g', label: 'Lysine', unit: 'g' },
                                            { key: 'methionine_g', label: 'Methionine', unit: 'g' },
                                            { key: 'histidine_g', label: 'Histidine', unit: 'g' },
                                            { key: 'phenylalanine_g', label: 'Phenylalanine', unit: 'g' },
                                            { key: 'threonine_g', label: 'Threonine', unit: 'g' },
                                            { key: 'tryptophan_g', label: 'Tryptophan', unit: 'g' },
                                            { key: 'glutamine_g', label: 'L-Glutamine', unit: 'g' },
                                            { key: 'glycine_g', label: 'Glycine', unit: 'g' },
                                            { key: 'proline_g', label: 'Proline', unit: 'g' },
                                            { key: 'ornithine_g', label: 'Ornithine', unit: 'g' },
                                            { key: 'taurine_mg', label: 'Taurine', unit: 'mg' },
                                            { key: 'tyrosine_mg', label: 'L-Tyrosine', unit: 'mg' },

                                            // 6. Athletic & Performance
                                            { key: 'creatine_mg', label: 'Creatine HCL', unit: 'g' },
                                            { key: 'beta_alanine_mg', label: 'Beta-Alanine', unit: 'g' },
                                            { key: 'citrulline_mg', label: 'L-Citrulline', unit: 'mg' },
                                            { key: 'arginine_mg', label: 'L-Arginine', unit: 'mg' },
                                            { key: 'carnitine_mg', label: 'L-Carnitine', unit: 'mg' },
                                            { key: 'acetyl_l_carnitine_mg', label: 'Acetyl-L-Carnitine', unit: 'mg' },
                                            { key: 'coq10_mg', label: 'CoQ10', unit: 'mg' },
                                            { key: 'pqq_mg', label: 'PQQ', unit: 'mg' },
                                            { key: 'hmb_mg', label: 'HMB', unit: 'mg' },
                                            { key: 'alpha_gpc_mg', label: 'Alpha-GPC', unit: 'mg' },
                                            { key: 'nitrates_mg', label: 'Nitrates', unit: 'mg' },

                                            // 7. Bioactives & Longevity
                                            { key: 'spermidine_mg', label: 'Spermidine', unit: 'mg' },
                                            { key: 'resveratrol_mg', label: 'Resveratrol', unit: 'mg' },
                                            { key: 'quercetin_mg', label: 'Quercetin', unit: 'mg' },
                                            { key: 'fisetin_mg', label: 'Fisetin', unit: 'mg' },
                                            { key: 'urolithin_a_mg', label: 'Urolithin A', unit: 'mg' },
                                            { key: 'nac_mg', label: 'NAC', unit: 'mg' },
                                            { key: 'glutathione_mg', label: 'Glutathione', unit: 'mg' },
                                            { key: 'chlorophyll_mg', label: 'Chlorophyll', unit: 'mg' },
                                            { key: 'lutein_mg', label: 'Lutein', unit: 'mg' },
                                            { key: 'zeaxanthin_mg', label: 'Zeaxanthin', unit: 'mg' },
                                            { key: 'silymarin_mg', label: 'Silymarin', unit: 'mg' },
                                            { key: 'pygeum_mg', label: 'Pygeum', unit: 'mg' },
                                            { key: 'maca_mg', label: 'Maca Root', unit: 'mg' },
                                            { key: 'astragalus_mg', label: 'Astragalus', unit: 'mg' },
                                            { key: 'tart_cherry_mg', label: 'Tart Cherry', unit: 'mg' },
                                            { key: 'probiotics_billion_cfu', label: 'Probiotics', unit: 'B CFU' },
                                            { key: 'fiber_g', label: 'Fiber', unit: 'g' }
                                        ];

                                        return masterNutrientList.map(nutrient => {
                                            const val = analysisResult.micros_mg[nutrient.key] || 0;
                                            return (
                                                <MicroBadge
                                                    key={nutrient.key}
                                                    label={nutrient.label}
                                                    value={`${val} ${nutrient.unit}`}
                                                />
                                            );
                                        });
                                    })()}
                                </div>
                            </div>

                            {/* Adjustments */}
                            {analysisResult.adjustments && analysisResult.adjustments.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-zinc-500 uppercase">AI & Safety Adjustments</h4>
                                    {analysisResult.adjustments.map((adj, i) => {
                                        const isSafetyCap = adj.includes('⚠️');
                                        return (
                                            <div key={i} className={`flex items-start gap-2 text-sm ${isSafetyCap ? 'text-red-600 dark:text-red-400 font-medium' : 'text-zinc-600 dark:text-zinc-300'}`}>
                                                <AlertTriangle size={14} className={`mt-1 shrink-0 ${isSafetyCap ? 'text-red-500' : 'text-yellow-500'}`} />
                                                <span>{adj}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={analyzing}
                        className="w-full flex items-center justify-center gap-2 py-5 px-6 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.01] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {analyzing ? (
                            <>
                                <Activity className="animate-spin" /> Analyzing Bio-Metrics...
                            </>
                        ) : (
                            <>
                                <Save size={24} /> Save & Recalibrate AI
                            </>
                        )}
                    </button>

                    <div className="text-center text-xs text-zinc-400 pb-10">
                        Version 1.3 - Biological Twin Edition
                    </div>
                </form>
            </div>

            
        </div>
    );
}

// --- Sub Components ---

function SectionCard({ title, icon, children }) {
    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm transition-all">
            <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                <div className="text-zinc-400 dark:text-zinc-500">
                    {icon}
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-white text-lg tracking-tight">{title}</h3>
            </div>
            <div className="p-6">
                {children}
            </div>
        </div>
    );
}

function InputGroup({ label, children }) {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {label}
            </label>
            {children}
        </div>
    );
}

function ToggleCard({ label, desc, active, onClick }) {
    return (
        <div
            onClick={onClick}
            className={`cursor-pointer group flex items-start gap-4 p-4 rounded-xl border transition-all duration-200
            ${active
                    ? 'bg-zinc-50 dark:bg-[#1c1c1f] border-zinc-300 dark:border-[#2a2a2f]'
                    : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-[#2a2a2f]'
                }`}
        >
            <div className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${active ? 'bg-zinc-900 border-zinc-900 dark:bg-white dark:border-white' : 'bg-transparent border-zinc-300 dark:border-zinc-700'
                }`}>
                {active && <div className="w-2 h-2 bg-white dark:bg-zinc-900 rounded-sm" />}
            </div>
            <div>
                <div className={`font-semibold transition-colors tracking-tight ${active ? 'text-zinc-900 dark:text-white' : 'text-zinc-700 dark:text-zinc-400'}`}>
                    {label}
                </div>
                <div className="text-xs text-zinc-500 mt-1 leading-relaxed">
                    {desc}
                </div>
            </div>
        </div>
    );
}

function PrecisionSlider({ label, value, onChange, min, max, step, unit, highlight }) {
    return (
        <div className={`p-4 rounded-xl border transition-all ${highlight
            ? 'bg-zinc-50 dark:bg-[#1c1c1f] border-zinc-200 dark:border-[#2a2a2f]'
            : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800'
            }`}>
            <div className="flex justify-between items-center mb-4">
                <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    {label}
                </label>
                <div className="flex items-center gap-2">
                    <input
                        type="number"
                        value={value}
                        onChange={(e) => onChange(Number(e.target.value))}
                        className={`w-20 px-2 py-1 text-right font-mono text-sm rounded-lg border outline-none focus:ring-1 focus:ring-zinc-400 ${highlight
                            ? 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-[#2a2a2f] text-zinc-900 dark:text-white'
                            : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white'
                            }`}
                    />
                    <span className="text-xs font-medium text-zinc-400">{unit}</span>
                </div>
            </div>

            <input
                type="range"
                min={min} max={max} step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-white"
            />

            <div className="flex justify-between mt-3 text-[10px] text-zinc-400 uppercase tracking-widest font-medium">
                <span>Lean ({min}{unit})</span>
                <span>Soft ({max}{unit})</span>
            </div>
        </div>
    );
}

function RangeSlider({ label, value, onChange, leftLabel, rightLabel, min, max }) {
    return (
        <div>
            <div className="flex justify-between mb-3">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{label}</label>
            </div>
            <input
                type="range"
                min={min || 1} max={max || 10}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-white"
            />
            <div className="flex justify-between mt-2 text-[10px] text-zinc-400 uppercase tracking-widest font-medium">
                <span>{leftLabel}</span>
                <span>{rightLabel}</span>
            </div>
        </div>
    );
}

function ResultCard({ label, value, sub }) {
    return (
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-2">{label}</div>
            <div className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">{value}</div>
            <div className="text-xs font-medium text-zinc-400 mt-2">{sub}</div>
        </div>
    );
}

function MicroBadge({ label, value }) {
    return (
        <div className="bg-white dark:bg-zinc-900 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 text-center">
            <div className="text-[10px] font-medium text-zinc-500 uppercase tracking-widest mb-1">{label}</div>
            <div className="text-sm font-semibold text-zinc-900 dark:text-white">{value}</div>
        </div>
    );
}

function MultiSelectCapsule({ label, options, selected, onChange }) {
    const isAllSelected = options.length > 0 && selected.length === options.length;

    const toggle = (value) => {
        if (selected.includes(value)) {
            onChange(selected.filter(i => i !== value));
        } else {
            onChange([...selected, value]);
        }
    };

    const toggleSelectAll = () => {
        if (isAllSelected) {
            onChange([]);
        } else {
            onChange(options.map(o => o.value));
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    {label}
                </label>
                <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="text-[10px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors uppercase tracking-widest"
                >
                    {isAllSelected ? "Deselect All" : "Select All"}
                </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {options.map(opt => {
                    const isActive = selected.includes(opt.value);
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => toggle(opt.value)}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all border ${isActive
                                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white'
                                : 'bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-[#2a2a2f] hover:border-zinc-400 dark:hover:border-zinc-500'
                                }`}
                        >
                            {opt.label}
                        </button>
                    );
                })}
            </div>
            {selected.length === 0 && (
                <div className="mt-3 text-xs text-zinc-500">
                    Select priority vectors to activate targeted nutritional protocols.
                </div>
            )}
        </div>
    );
}







