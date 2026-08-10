// ---------------------------------------------------------------------------
// VITALITY ENGINE DATA DEFAULTS (v1.2)
// ---------------------------------------------------------------------------

export const defaultIdentity = {
    name: "New Item",
    food_group: "Unclassified",
    processing_state: "Raw",
    brand_owner: "",
    confidence_score: 0
};

export const defaultEnergy = {
    calories_kcal: 0,
    water_content_g: 0,
    glycemic_profile: { gi_estimate: 0, gl_estimate: 0, net_carbs_g: 0, sugar_g: 0 },
    mitochondrial_fuel_mg: { coq10: 0, carnitine: 0, pqq: 0, alpha_lipoic_acid: 0 }
};

export const defaultPerformance = {
    anabolic_support_mg: { creatine: 0, beta_alanine: 0, hmb: 0, phosphatidic_acid: 0 },
    vascular_pump_mg: { citrulline: 0, arginine: 0, nitrates: 0, agmatine: 0, pycnogenol: 0 },
    neuro_drive_mg: { tyrosine: 0, alpha_gpc: 0, caffeine: 0, theanine: 0 },
    endurance_mg: { carnosine: 0, taurine: 0, sodium_bicarbonate: 0 }
};

export const defaultProtein = {
    total_protein_g: 0,
    quality_metrics: { diaas_score: 0, limiting_amino_acid: "None" },
    essential_aminos_mg: { leucine: 0, isoleucine: 0, valine: 0, lysine: 0, methionine: 0, histidine: 0, phenylalanine: 0, threonine: 0, tryptophan: 0 },
    collagen_matrix_mg: { glycine: 0, proline: 0, hydroxyproline: 0, hydroxylysine: 0, vitamin_c: 0 },
    recovery_aminos_mg: { glutamine: 0, ornithine: 0 }
};

export const defaultLipids = {
    total_fat_g: 0,
    cholesterol_mg: 0,
    inflammatory_profile: { omega_6_to_3_ratio: 0, arachidonic_acid_mg: 0, trans_fats_g: 0 },
    omega_3_breakdown_mg: { ala: 0, epa: 0, dha: 0 },
    specialized_lipids_mg: { phosphatidylserine: 0, cla: 0, mct: 0 }
};

export const defaultMicros = {
    electrolytes_mg: { sodium: 0, potassium: 0, magnesium: 0, calcium: 0, chloride: 0 },
    ratios: { sodium_potassium: 0, calcium_magnesium: 0, zinc_copper: 0 },
    trace_minerals_mcg: { zinc: 0, copper: 0, iron: 0, manganese: 0, selenium: 0, iodine: 0, chromium: 0, molybdenum: 0, boron: 0, silicon: 0, lithium: 0 },
    vitamins_complete: { a_rae_mcg: 0, c_mg: 0, d_iu: 0, e_mg: 0, k1_mcg: 0, k2_mcg: 0, b1_thiamin_mg: 0, b2_riboflavin_mg: 0, b3_niacin_mg: 0, b5_pantothenic_acid_mg: 0, b6_pyridoxine_mg: 0, b7_biotin_mcg: 0, b9_folate_dfe_mcg: 0, b12_cobalamin_mcg: 0, choline_mg: 0, inositol_mg: 0 }
};

export const defaultBioactives = {
    antioxidants_mg: { glutathione: 0, ergothioneine: 0, polyphenols_total: 0 },
    sexual_vitality_mg: { phenylethylamine_pea: 0, l_dopa_mucuna: 0, saffron_crocin: 0, maca_alkaloids: 0 },
    carotenoids_mcg: { lutein: 0, zeaxanthin: 0, lycopene: 0, astaxanthin: 0 },
    longevity_compounds_mg: { spermidine: 0, melatonin: 0, urolithin_a: 0 }
};

export const defaultFinancials = { price: 0, weight: 100, currency: '$' };

export const defaultSafety = {
    additives: [],
    allergens: [],
    heavy_metals_risk: "Low",
    advanced_glycation_products: "Low"
};

export const defaultInsights = {
    anabolic_score: 0,
    recovery_score: 0,
    sexual_vitality_score: 0
};

export const defaultSystemHealth = {
    kidney_health: { renal_load_score: 0, oxalates_mg: 0, uric_acid_risk: "Low" },
    liver_detox: { glutathione_support_mg: 0, choline_tmao_risk: "Low", n_acetyl_cysteine: 0 },
    skin_health: { acne_trigger_score: 0, hydration_fats_mg: { ceramides: 0, hyaluronic_acid: 0 }, sun_defense_mg: { lycopene: 0, beta_carotene: 0 } },
    dental_health: { enamel_risk: "Low", remineralization_mg: { calcium: 0, phosphorus: 0, xylitol: 0 } },
    hair_health: { growth_factors_mg: { biotin: 0, silica: 0, sulfur_msm: 0 }, dht_blockers_mg: { saw_palmetto: 0, pumpkin_seed_oil: 0 } },
    respiratory_health: { mucus_support_mg: { n_acetyl_cysteine: 0 }, anti_inflammatory_mg: { gingerol: 0, quercetin: 0 } },
    digestive_transit: { fiber_breakdown_g: { soluble: 0, insoluble: 0, resistant_starch: 0 }, fodmap_profile: { load: "Low", gas_triggers: [] }, stomach_acid_support: { betaine_hcl: 0, vitamin_u: 0 } },
    body_odor_profile: { risk_score: 0, causes: [], deodorizers_mg: { chlorophyll: 0, zinc: 0 } }
};

// --- LEGACY BACKWARD COMPATIBILITY ---
export const defaultMacros = { protein: 0, fat: 0, carbs: 0, calories: 0 }; // Legacy
export const defaultAntioxidants = { score: 0 }; // Legacy

/**
 * Normalizes any ingredient object (New Schema or Old Schema) into Vitality V1.2
 */
export function normalizeIngredient(data) {
    if (!data) return createIngredient();

    // Check if valid v1.2 (has identity and energy key)
    if (data.identity && data.energy_and_metabolism) {
        return createIngredient(data);
    }

    // It's likely OLD schema, map it.
    const normalized = createIngredient({
        identity: { name: data.name || "Unknown" },
        energy_and_metabolism: {
            calories_kcal: data.macros?.calories || 0,
            glycemic_profile: { net_carbs_g: data.macros?.carbs || 0 }
        },
        protein_and_collagen_profile: {
            total_protein_g: data.macros?.protein || 0
        },
        lipid_optimization: {
            total_fat_g: data.macros?.fat || 0
        },
        // Attempt to map common micros if they match key names, else 0
        micronutrient_optimization: {
            electrolytes_mg: {
                magnesium: data.micros?.magnesium || 0,
                potassium: data.micros?.potassium || 0,
                calcium: data.micros?.calcium || 0
            },
            trace_minerals_mcg: {
                zinc: data.micros?.zinc || 0,
                iron: data.micros?.iron || 0
            }
        },
        bioactive_payload: {
            antioxidants_mg: { polyphenols_total: data.antioxidants?.score || 0 } // Rough proxy
        }
    });

    return normalized;
}

/**
 * Creates a standard Vitality Ingredient object
 */
export function createIngredient(data = {}) {
    // Helper to merge nested objects safely
    const merge = (def, src) => {
        if (!src) return { ...def };
        const res = { ...def };
        Object.keys(def).forEach(key => {
            if (typeof def[key] === 'object' && def[key] !== null && !Array.isArray(def[key])) {
                res[key] = merge(def[key], src[key]);
            } else {
                res[key] = src[key] !== undefined ? src[key] : def[key];
            }
        });
        return res;
    };

    return {
        identity: merge(defaultIdentity, data.identity || (data.name ? { name: data.name } : {})),
        energy_and_metabolism: merge(defaultEnergy, data.energy_and_metabolism),
        athletic_performance_matrix: merge(defaultPerformance, data.athletic_performance_matrix),
        protein_and_collagen_profile: merge(defaultProtein, data.protein_and_collagen_profile),
        lipid_optimization: merge(defaultLipids, data.lipid_optimization),
        micronutrient_optimization: merge(defaultMicros, data.micronutrient_optimization),
        system_specific_health: merge(defaultSystemHealth, data.system_specific_health), // V1.3 Added
        bioactive_payload: merge(defaultBioactives, data.bioactive_payload),
        financials: merge(defaultFinancials, data.financials),
        processing_and_safety: { ...defaultSafety, ...(data.processing_and_safety || {}) },
        calculated_insights: { ...defaultInsights, ...(data.calculated_insights || {}) },

        // Legacy Support / UI Helpers (Keep these synced if possible)
        name: data.identity?.name || data.name || "Unknown Item",
        servingSize: data.servingSize || { amount: 0, unit: "g" },
        sourceType: data.sourceType || 'text',
        notes: data.notes || '',
        createdAt: new Date()
    };
}

/**
 * Calculates total nutrition for a list of ingredients (with quantities)
 * Recursively sums all numeric fields.
 */
export function calculateTotals(itemsWithQty) {
    // Create deep copy format from defaults
    const total = createIngredient({});

    // Reset all numbers to 0 for the total accumulator
    const resetToZero = (obj) => {
        Object.keys(obj).forEach(key => {
            if (typeof obj[key] === 'number') obj[key] = 0;
            else if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) resetToZero(obj[key]);
        });
    };
    resetToZero(total.energy_and_metabolism);
    resetToZero(total.athletic_performance_matrix);
    resetToZero(total.protein_and_collagen_profile);
    resetToZero(total.lipid_optimization);
    resetToZero(total.micronutrient_optimization);
    resetToZero(total.bioactive_payload);
    resetToZero(total.calculated_insights);
    resetToZero(total.financials);

    let totalWeight = 0;
    
    // Variables for weighted averages
    let totalGiCarbProduct = 0;
    let totalDiaasProteinProduct = 0;

    // Weighted product accumulators for abstract scores
    let scoreProducts = {
        anabolic: 0,
        recovery: 0,
        sexual_vitality: 0,
        renal_load: 0,
        acne_trigger: 0,
        body_odor_risk: 0,
        uric_acid_risk: 0,
        choline_tmao_risk: 0,
        enamel_risk: 0,
        fodmap_load: 0
    };

    let gasTriggers = new Set();
    let bodyOdorCauses = new Set();

    const riskToNum = (risk) => {
        if (risk === "High") return 3;
        if (risk === "Medium") return 2;
        return 1; // "Low" or missing
    };
    
    const numToRisk = (num) => {
        if (num >= 2.5) return "High";
        if (num >= 1.5) return "Medium";
        return "Low";
    };

    itemsWithQty.forEach(({ ingredient, quantity }) => {
        if (!ingredient) return;

        // Ensure ingredient is V1.2 compliant
        const cleanIngredient = normalizeIngredient(ingredient);

        const ratio = quantity / (cleanIngredient.servingSize?.amount || 100);
        totalWeight += quantity;

        // Collect weighted averages BEFORE summing absolute values
        const carbs = cleanIngredient.energy_and_metabolism?.glycemic_profile?.net_carbs_g || 0;
        const gi = cleanIngredient.energy_and_metabolism?.glycemic_profile?.gi_estimate || 0;
        totalGiCarbProduct += (carbs * ratio) * gi;

        const protein = cleanIngredient.protein_and_collagen_profile?.total_protein_g || 0;
        const diaas = cleanIngredient.protein_and_collagen_profile?.quality_metrics?.diaas_score || 0;
        totalDiaasProteinProduct += (protein * ratio) * diaas;

        // Scores and Risks
        const insights = cleanIngredient.calculated_insights || {};
        const sys = cleanIngredient.system_specific_health || {};
        
        scoreProducts.anabolic += (insights.anabolic_score || 0) * quantity;
        scoreProducts.recovery += (insights.recovery_score || 0) * quantity;
        scoreProducts.sexual_vitality += (insights.sexual_vitality_score || 0) * quantity;
        
        scoreProducts.renal_load += (sys.kidney_health?.renal_load_score || 0) * quantity;
        scoreProducts.acne_trigger += (sys.skin_health?.acne_trigger_score || 0) * quantity;
        scoreProducts.body_odor_risk += (sys.body_odor_profile?.risk_score || 0) * quantity;

        scoreProducts.uric_acid_risk += riskToNum(sys.kidney_health?.uric_acid_risk) * quantity;
        scoreProducts.choline_tmao_risk += riskToNum(sys.liver_detox?.choline_tmao_risk) * quantity;
        scoreProducts.enamel_risk += riskToNum(sys.dental_health?.enamel_risk) * quantity;
        scoreProducts.fodmap_load += riskToNum(sys.digestive_transit?.fodmap_profile?.load) * quantity;

        if (sys.digestive_transit?.fodmap_profile?.gas_triggers) {
            sys.digestive_transit.fodmap_profile.gas_triggers.forEach(t => gasTriggers.add(t));
        }
        if (sys.body_odor_profile?.causes) {
            sys.body_odor_profile.causes.forEach(t => bodyOdorCauses.add(t));
        }

        const sumDeep = (target, source, r) => {
            Object.keys(target).forEach(key => {
                if (typeof target[key] === 'number') {
                    // All numeric fields accumulate (scores/ratios scale with serving quantity too)
                    target[key] += (source[key] || 0) * r;
                } else if (typeof target[key] === 'object' && target[key] !== null && !Array.isArray(target[key])) {
                    sumDeep(target[key], source[key] || {}, r);
                }
            });
        };

        sumDeep(total.energy_and_metabolism, cleanIngredient.energy_and_metabolism, ratio);
        sumDeep(total.athletic_performance_matrix, cleanIngredient.athletic_performance_matrix, ratio);
        sumDeep(total.protein_and_collagen_profile, cleanIngredient.protein_and_collagen_profile, ratio);
        sumDeep(total.lipid_optimization, cleanIngredient.lipid_optimization, ratio);
        sumDeep(total.micronutrient_optimization, cleanIngredient.micronutrient_optimization, ratio);
        sumDeep(total.bioactive_payload, cleanIngredient.bioactive_payload, ratio);

        // Price Calculation
        const price = cleanIngredient.financials?.price || 0;
        const weightForPrice = cleanIngredient.financials?.weight || 100;
        const pricePerUnit = price / weightForPrice;
        const pricePerServing = pricePerUnit * (cleanIngredient.servingSize?.amount || 100);
        total.financials.price += pricePerServing * ratio;
    });

    // Handle Ratios & Scores (Weighted Averages or Re-calc)
    // 1. Glycemic Index & Load
    const totalCarbs = total.energy_and_metabolism.glycemic_profile.net_carbs_g;
    if (totalCarbs > 0) {
        total.energy_and_metabolism.glycemic_profile.gi_estimate = totalGiCarbProduct / totalCarbs;
    } else {
        total.energy_and_metabolism.glycemic_profile.gi_estimate = 0;
    }
    total.energy_and_metabolism.glycemic_profile.gl_estimate = 
        (total.energy_and_metabolism.glycemic_profile.gi_estimate * totalCarbs) / 100;

    // 2. Ratios
    const micros = total.micronutrient_optimization;
    const zincMg = (micros.trace_minerals_mcg.zinc || 0) / 1000;
    const copperMg = (micros.trace_minerals_mcg.copper || 0) / 1000;
    micros.ratios.zinc_copper = copperMg > 0 ? (zincMg / copperMg) : 0;
    
    const cal = micros.electrolytes_mg.calcium || 0;
    const mag = micros.electrolytes_mg.magnesium || 0;
    micros.ratios.calcium_magnesium = mag > 0 ? (cal / mag) : 0;

    const sod = micros.electrolytes_mg.sodium || 0;
    const pot = micros.electrolytes_mg.potassium || 0;
    micros.ratios.sodium_potassium = pot > 0 ? (sod / pot) : 0;

    // Omega 6 to 3 proxy using Arachidonic Acid
    const lipids = total.lipid_optimization;
    const omega3Total = (lipids.omega_3_breakdown_mg.ala || 0) + 
                        (lipids.omega_3_breakdown_mg.epa || 0) + 
                        (lipids.omega_3_breakdown_mg.dha || 0);
    const aa = lipids.inflammatory_profile.arachidonic_acid_mg || 0;
    lipids.inflammatory_profile.omega_6_to_3_ratio = omega3Total > 0 ? (aa / omega3Total) : 0;

    // 3. Scores
    const totalProtein = total.protein_and_collagen_profile.total_protein_g;
    total.protein_and_collagen_profile.quality_metrics.diaas_score = totalProtein > 0 
        ? (totalDiaasProteinProduct / totalProtein) 
        : 0;

    const insights = total.calculated_insights;
    if (totalWeight > 0) {
        insights.anabolic_score = scoreProducts.anabolic / totalWeight;
        insights.recovery_score = scoreProducts.recovery / totalWeight;
        insights.sexual_vitality_score = scoreProducts.sexual_vitality / totalWeight;

        const sys = total.system_specific_health;
        sys.kidney_health.renal_load_score = scoreProducts.renal_load / totalWeight;
        sys.skin_health.acne_trigger_score = scoreProducts.acne_trigger / totalWeight;
        sys.body_odor_profile.risk_score = scoreProducts.body_odor_risk / totalWeight;

        sys.kidney_health.uric_acid_risk = numToRisk(scoreProducts.uric_acid_risk / totalWeight);
        sys.liver_detox.choline_tmao_risk = numToRisk(scoreProducts.choline_tmao_risk / totalWeight);
        sys.dental_health.enamel_risk = numToRisk(scoreProducts.enamel_risk / totalWeight);
        sys.digestive_transit.fodmap_profile.load = numToRisk(scoreProducts.fodmap_load / totalWeight);
    }
    
    // Deduplicated arrays
    total.system_specific_health.digestive_transit.fodmap_profile.gas_triggers = Array.from(gasTriggers);
    total.system_specific_health.body_odor_profile.causes = Array.from(bodyOdorCauses);

    // Consistency Name
    total.identity.name = "Recipe Totals";

    total.financials.weight = totalWeight;
    total.servingSize.amount = totalWeight;

    return total;
}

/**
 * Formats a nutrition value for display.
 * - Values >= 10: Rounded to nearest integer.
 * - Values < 10: Rounded to 1 decimal place.
 * - Zero values: Displayed as "0".
 */
export function formatNutrition(value) {
    if (!value && value !== 0) return "0";
    const num = parseFloat(value);
    if (isNaN(num)) return "0";
    if (num === 0) return "0";

    if (num >= 10) {
        return Math.round(num).toString();
    } else {
        // Remove trailing zeros if any (e.g. 5.0 -> 5)
        return parseFloat(num.toFixed(1)).toString();
    }
}

export const mapAiKeyToNutrientKey = (aiKey) => {
    if (!aiKey) return null;
    const map = {
        'zinc': 'zinc', 'sodium': 'sodium', 'magnesium': 'magnesium', 'iron': 'iron',
        'selenium': 'selenium', 'cholesterol': 'cholesterol_mg', 'copper': 'copper',
        'biotin_mcg': 'b7_biotin_mcg', 'vitamin_c_mg': 'c_mg', 'vitamin_a_rae_mcg': 'a_rae_mcg',
        'vitamin_e_mg': 'e_mg', 'calcium_mg': 'calcium', 'vitamin_d_iu': 'd_iu',
        'vitamin_k2_mcg': 'k2_mcg', 'boron_mg': 'boron', 'omega_3_dha_mg': 'dha',
        'choline_mg': 'choline_mg', 'lutein_mg': 'lutein', 'zeaxanthin_mg': 'zeaxanthin',
        'quercetin_mg': 'quercetin', 'nac_mg': 'n_acetyl_cysteine', 'glutamine_g': 'glutamine',
        'fiber_g': 'fiber_g', 'silymarin_mg': 'silymarin', 'molybdenum_mcg': 'molybdenum',
        'coq10_mg': 'coq10', 'nitrates_mg': 'nitrates', 'taurine_mg': 'taurine',
        'citrulline_mg': 'citrulline', 'pygeum_mg': 'pygeum', 'maca_mg': 'maca_alkaloids',
        'creatine_mg': 'creatine', 'beta_alanine_mg': 'beta_alanine', 'leucine_g': 'leucine',
        'chromium_mcg': 'chromium', 'folate_mcg': 'b9_folate_dfe_mcg', 'vitamin_k1_mcg': 'k1_mcg',
        'potassium_citrate_mg': 'potassium', 'astragalus_mg': 'astragalus', 'tart_cherry_mg': 'tart_cherry',
        'chlorophyll_mg': 'chlorophyll', 'active_enzymes_iu': 'active_enzymes', 'magnesium_citrate_mg': 'magnesium',
        'vitamin_b1_thiamin_mg': 'b1_thiamin_mg', 'vitamin_b2_riboflavin_mg': 'b2_riboflavin_mg',
        'vitamin_b3_niacin_mg': 'b3_niacin_mg', 'vitamin_b5_pantothenic_acid_mg': 'b5_pantothenic_acid_mg',
        'vitamin_b6_pyridoxine_mg': 'b6_pyridoxine_mg', 'vitamin_b12_cobalamin_mcg': 'b12_cobalamin_mcg',
        'chloride_mg': 'chloride', 'manganese_mcg': 'manganese', 'iodine_mcg': 'iodine',
        'omega_3_total_mg': 'omega_3_total', 'mcts_g': 'mct', 'spermidine_mg': 'spermidine',
        'carnitine_mg': 'carnitine', 'pqq_mg': 'pqq', 'alpha_lipoic_acid_mg': 'alpha_lipoic_acid',
        'hmb_mg': 'hmb', 'phosphatidic_acid_mg': 'phosphatidic_acid', 'arginine_mg': 'arginine',
        'agmatine_mg': 'agmatine', 'pycnogenol_mg': 'pycnogenol', 'tyrosine_mg': 'tyrosine',
        'alpha_gpc_mg': 'alpha_gpc', 'caffeine_mg': 'caffeine', 'theanine_mg': 'theanine',
        'carnosine_mg': 'carnosine', 'sodium_bicarbonate_mg': 'sodium_bicarbonate',
        'acetyl_l_carnitine_mg': 'acetyl_l_carnitine', 'isoleucine_g': 'isoleucine',
        'valine_g': 'valine', 'lysine_g': 'lysine', 'methionine_g': 'methionine',
        'histidine_g': 'histidine', 'phenylalanine_g': 'phenylalanine', 'threonine_g': 'threonine',
        'tryptophan_g': 'tryptophan', 'glycine_g': 'glycine', 'proline_g': 'proline',
        'hydroxyproline_g': 'hydroxyproline', 'ornithine_g': 'ornithine', 'ala_mg': 'ala',
        'epa_mg': 'epa', 'cla_mg': 'cla', 'phosphatidylserine_mg': 'phosphatidylserine',
        'phosphorus_mg': 'phosphorus', 'silicon_mg': 'silicon', 'lithium_mcg': 'lithium',
        'fluoride_mg': 'fluoride', 'inositol_mg': 'inositol_mg', 'pea_mg': 'phenylethylamine_pea',
        'l_dopa_mg': 'l_dopa_mucuna', 'saffron_mg': 'saffron', 'melatonin_mg': 'melatonin',
        'urolithin_a_mg': 'urolithin_a', 'fisetin_mg': 'fisetin', 'polyphenols_mg': 'polyphenols_total',
        'ergothioneine_mg': 'ergothioneine', 'target': 'calories_kcal', 'protein': 'total_protein_g', 'fat': 'total_fat_g', 'carbs': 'net_carbs_g', 'calories_kcal': 'calories_kcal', 'total_protein_g': 'total_protein_g',
        'total_fat_g': 'total_fat_g', 'net_carbs_g': 'net_carbs_g'
    };
    if (map[aiKey]) return map[aiKey];
    
    // Fuzzy match
    let stripped = aiKey.replace(/_(mg|g|mcg|iu)$/, '').replace(/^vitamin_/, '');
    if (map[stripped]) return map[stripped];
    
    return stripped;
};

