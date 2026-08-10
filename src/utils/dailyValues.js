// Reference: FDA DV, Examine.com (for performance supplements), and General Health Guidelines.
export const dailyValues = {
    // Energy
    calories_kcal: 2000,

    // Macros
    total_fat_g: 78,
    cholesterol_mg: 300,
    total_protein_g: 50, // Standard FDA, though athletes need more
    net_carbs_g: 275,
    fiber_g: 28,

    // Micros - Minerals (electrolytes in mg)
    sodium: 2300,
    potassium: 4700,
    calcium: 1300,
    magnesium: 420, // Men
    chloride: 2300,
    phosphorus: 1250,

    // Trace Minerals — stored in MCG to match AI schema (trace_minerals_mcg)
    zinc: 11000,        // 11mg → 11,000mcg
    iron: 18000,        // 18mg → 18,000mcg
    copper: 900,        // 0.9mg → 900mcg
    manganese: 2300,    // 2.3mg → 2,300mcg
    selenium: 55,       // Already mcg
    chromium: 35,       // Already mcg
    molybdenum: 45,     // Already mcg
    iodine: 150,        // Already mcg
    boron: 3000,        // 3mg → 3,000mcg (functional target)
    lithium: 1,         // Already mcg (trace)
    silicon: 10000,     // 10mg → 10,000mcg
    fluoride: 4000,     // 4mg → 4,000mcg

    // Micros - Vitamins
    a_rae_mcg: 900,
    c_mg: 90,
    d_iu: 800, // 20mcg
    e_mg: 15,
    k1_mcg: 120,
    k2_mcg: 100, // Est
    b1_thiamin_mg: 1.2,
    b2_riboflavin_mg: 1.3,
    b3_niacin_mg: 16,
    b5_pantothenic_acid_mg: 5,
    b6_pyridoxine_mg: 1.7,
    b7_biotin_mcg: 30,
    b9_folate_dfe_mcg: 400,
    b12_cobalamin_mcg: 2.4,
    choline_mg: 550,
    inositol_mg: 500, // Est therapeutic

    // Performance (Functional Targets commonly used in sports nutrition)
    creatine: 5000, // 5g saturation
    beta_alanine: 3200, // 3.2g
    citrulline: 6000, // 6g clinical dose for pump
    nitrates: 500, // Beetroot juice standard
    tyrosine: 2000, // Focus
    caffeine: 400, // Max safe daily
    alpha_gpc: 600,
    glutamine: 5000,

    // Bioactives / Longevity
    resveratrol: 500,
    quercetin: 500,
    coq10: 200,
    glutathione: 500,
    n_acetyl_cysteine: 1200, // NAC
    spermidine: 10, // High estimate
    fisetin: 100,

    // Fatty Acids
    epa: 1000,
    dha: 1000,
    omega_3_total: 2000
};

export const getDailyPercentage = (key, value) => {
    // Handle nested keys if passed as string "trace_minerals_mcg.zinc" or just "zinc"
    const cleanKey = key.split('.').pop();
    const target = dailyValues[cleanKey];
    if (!target || !value) return null;
    return Math.round((value / target) * 100);
};

/**
 * Returns personalized daily nutrition targets for an athlete.
 * Uses biometrics and training load from the user profile.
 * Falls back to standard dailyValues for sedentary adults.
 */
export function getDynamicTargets(profile) {
    if (!profile?.biometrics) return dailyValues;

    const weightKg = profile.biometrics.weight_kg || 70;
    const gymDays = profile.activity?.gym_sessions_week || 3;
    const goal = profile.activity?.goal || 'maintain';
    const isHeavyTrainer = gymDays >= 4;
    const isAthlete = gymDays >= 3;

    // TDEE Multiplier: sedentary ~30, moderate ~35, heavy ~40-45 kcal/kg
    const calMultiplier = isHeavyTrainer ? 42 : isAthlete ? 36 : 30;
    let calTarget = Math.round(weightKg * calMultiplier);
    if (goal === 'cut') calTarget = Math.round(calTarget * 0.85);
    else if (goal === 'bulk') calTarget = Math.round(calTarget * 1.15);

    // Protein: 2.2g/kg for heavy trainers, 1.8g for athletes, 1.2g sedentary
    const proteinMultiplier = isHeavyTrainer ? 2.2 : isAthlete ? 1.8 : 1.2;

    return {
        ...dailyValues,
        // Energy & Macros
        calories_kcal: calTarget,
        total_protein_g: Math.round(weightKg * proteinMultiplier),
        net_carbs_g: isHeavyTrainer ? Math.round(weightKg * 5) : isAthlete ? Math.round(weightKg * 4) : 275,
        total_fat_g: Math.round(calTarget * 0.25 / 9),
        // Minerals — athletes lose more through sweat (mcg to match trace_minerals_mcg schema)
        magnesium: isAthlete ? 550 : 420,
        zinc: isAthlete ? 16000 : 11000,      // mcg
        iron: isAthlete ? 22000 : 18000,      // mcg
        potassium: isHeavyTrainer ? 5500 : 4700,
        sodium: isHeavyTrainer ? 3000 : 2300,
        // Vitamins — athletes have elevated oxidative stress needs
        c_mg: isAthlete ? 200 : 90,        // Cortisol suppression
        d_iu: isAthlete ? 2000 : 800,       // Bone density + immune
        // Performance — athlete targets
        creatine: 5000,
        citrulline: isAthlete ? 8000 : 6000,
        beta_alanine: 3200,
        caffeine: 400,
        glutamine: isHeavyTrainer ? 8000 : 5000,
    };
}

