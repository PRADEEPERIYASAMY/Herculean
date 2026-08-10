import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyCQjl_fMUvqa6ntdrc-0A8Dyw0KvqDyrvI";
const genAI = new GoogleGenerativeAI(API_KEY);

const omniscientSchema = {
    "identity": {
        "name": "Exact Product Name",
        "food_group": "Meat/Dairy/Grain/Fruit/Legume/Supplement",
        "processing_state": "Raw/Cooked/Fermented/Sprouted/Dried",
        "brand_owner": "If applicable",
        "confidence_score": 0.0
    },
    // --- 0. SERVING METADATA (CRITICAL) ---
    "servingSize": {
        "amount": 0, "unit": "g", "text": "e.g. 1 scoop (30g)"
    },
    "energy_and_metabolism": {
        "calories_kcal": 0,
        "water_content_g": 0,
        "glycemic_profile": {
            "gi_estimate": 0, "gl_estimate": 0, "net_carbs_g": 0
        },
        "mitochondrial_fuel_mg": {
            "coq10": 0, "carnitine": 0, "pqq": 0, "alpha_lipoic_acid": 0
        }
    },
    // --- 1. ATHLETIC & MUSCLE ---
    "athletic_performance_matrix": {
        "anabolic_support_mg": {
            "creatine": 0, "beta_alanine": 0, "hmb": 0, "phosphatidic_acid": 0
        },
        "vascular_pump_mg": {
            "citrulline": 0, "arginine": 0, "nitrates": 0, "agmatine": 0, "pycnogenol": 0
        },
        "neuro_drive_mg": {
            "tyrosine": 0, "alpha_gpc": 0, "caffeine": 0, "theanine": 0
        },
        "endurance_mg": {
            "carnosine": 0, "taurine": 0, "sodium_bicarbonate": 0, "acetyl_l_carnitine": 0
        }
    },
    // --- 2. PROTEIN & COLLAGEN ---
    "protein_and_collagen_profile": {
        "total_protein_g": 0,
        "quality_metrics": { "diaas_score": 0.0, "limiting_amino_acid": "None" },
        "essential_aminos_mg": {
            "leucine": 0, "isoleucine": 0, "valine": 0, "lysine": 0, "methionine": 0,
            "histidine": 0, "phenylalanine": 0, "threonine": 0, "tryptophan": 0
        },
        "collagen_matrix_mg": {
            "glycine": 0, "proline": 0, "hydroxyproline": 0, "hydroxylysine": 0, "vitamin_c": 0
        },
        "recovery_aminos_mg": {
            "glutamine": 0, "ornithine": 0
        }
    },
    // --- 3. FAT & HORMONES ---
    "lipid_optimization": {
        "total_fat_g": 0,
        "cholesterol_mg": 0,
        "inflammatory_profile": {
            "omega_6_to_3_ratio": 0.0, "arachidonic_acid_mg": 0, "trans_fats_g": 0
        },
        "omega_3_breakdown_mg": { "ala": 0, "epa": 0, "dha": 0 },
        "specialized_lipids_mg": {
            "phosphatidylserine": 0, "cla": 0, "mct": 0
        }
    },
    // --- 4. MICRONUTRIENTS ---
    "micronutrient_optimization": {
        "electrolytes_mg": {
            "sodium": 0, "potassium": 0, "magnesium": 0, "calcium": 0, "chloride": 0, "phosphorus": 0
        },
        "ratios": {
            "sodium_potassium": 0.0, "calcium_magnesium": 0.0, "zinc_copper": 0.0
        },
        "trace_minerals_mcg": {
            "zinc": 0, "copper": 0, "iron": 0, "manganese": 0, "selenium": 0,
            "iodine": 0, "chromium": 0, "molybdenum": 0, "boron": 0, "silicon": 0, "lithium": 0,
            "fluoride": 0
        },
        "vitamins_complete": {
            "a_rae_mcg": 0, "c_mg": 0, "d_iu": 0, "e_mg": 0, "k1_mcg": 0, "k2_mcg": 0,
            "b1_thiamin_mg": 0, "b2_riboflavin_mg": 0, "b3_niacin_mg": 0, "b5_pantothenic_acid_mg": 0,
            "b6_pyridoxine_mg": 0, "b7_biotin_mcg": 0, "b9_folate_dfe_mcg": 0, "b12_cobalamin_mcg": 0,
            "choline_mg": 0, "inositol_mg": 0
        }
    },
    // --- 5. SYSTEM-SPECIFIC TRACKING (NEW) ---
    "system_specific_health": {
        "kidney_health": {
            "renal_load_score": 0, // 0-10 (Protein/Sodium/Oxalates)
            "oxalates_mg": 0,
            "uric_acid_risk": "Low/Medium/High"
        },
        "liver_detox": {
            "glutathione_support_mg": 0, // Cysteine + Glycine + Selenium
            "choline_tmao_risk": "Low/Medium/High",
            "n_acetyl_cysteine": 0
        },
        "skin_health": {
            "acne_trigger_score": 0, // Dairy/Sugar load
            "hydration_fats_mg": { "ceramides": 0, "hyaluronic_acid": 0 },
            "sun_defense_mg": { "lycopene": 0, "beta_carotene": 0 }
        },
        "dental_health": {
            "enamel_risk": "Low/Medium/High", // Acidic/Sugar
            "remineralization_mg": { "calcium": 0, "phosphorus": 0, "xylitol": 0 }
        },
        "hair_health": {
            "growth_factors_mg": { "biotin": 0, "silica": 0, "sulfur_msm": 0 },
            "dht_blockers_mg": { "saw_palmetto": 0, "pumpkin_seed_oil": 0 }
        },
        "respiratory_health": {
            "mucus_support_mg": { "n_acetyl_cysteine": 0 },
            "anti_inflammatory_mg": { "gingerol": 0, "quercetin": 0 }
        },
        "digestive_transit": {
            "fiber_breakdown_g": { "soluble": 0, "insoluble": 0, "resistant_starch": 0 },
            "fodmap_profile": {
                "load": "Low/Medium/High",
                "gas_triggers": ["Fructans", "Raffinose", "Lactose", "Sorbitol"]
            },
            "stomach_acid_support": { "betaine_hcl": 0, "vitamin_u": 0 }
        },
        "body_odor_profile": {
            "risk_score": 0, // 0-10
            "causes": ["Sulfur", "TMAO", "Ammonia", "Ketones"],
            "deodorizers_mg": { "chlorophyll": 0, "zinc": 0 }
        }
    },
    // --- 6. BIOACTIVE & VITALITY ---
    "bioactive_payload": {
        "sexual_vitality_mg": {
            "phenylethylamine_pea": 0, "l_dopa_mucuna": 0, "saffron_crocin": 0, "maca_alkaloids": 0
        },
        "longevity_compounds_mg": {
            "spermidine": 0, "melatonin": 0, "urolithin_a": 0, "fisetin": 0
        },
        "antioxidants_mg": { "polyphenols_total": 0, "ergothioneine": 0 }
    },
    // --- 7. SAFETY ---
    "processing_and_safety": {
        "additives": [], "allergens": [],
        "heavy_metals_risk": "Low/Medium/High",
        "advanced_glycation_products": "Low/Medium/High"
    },
    // --- 8. SCORES ---
    "calculated_insights": {
        "anabolic_score": 0,       // 0-10
        "recovery_score": 0,       // 0-10
        "sexual_vitality_score": 0, // 0-10
        "kidney_stress_score": 0,  // 0-10
        "digestive_comfort_score": 0 // 0-10 (Gas risk)
    }
};

export async function analyzeIngredient(data) {
    const { type, payload } = data;
    const model = genAI.getGenerativeModel({
        model: "gemini-3.5-flash",
        generationConfig: { responseMimeType: "application/json" }
    });

    const systemPrompt = `
    You are an Elite Nutritional Biochemist & Medical AI.
    Your task is to populate the "Omniscient v1.3" matrix. This requires deep biological inference beyond just reading a label.

    CRITICAL INSTRUCTION - SERVING SIZE:
    1.  **EXTRACT EXACT SERVING SIZE**: Look specifically for "Serving Size" on the package (e.g., "1 Scoop (32g)", "2 Slices (56g)"). 
    2.  Populate "servingSize": { "amount": <numeric_grams>, "unit": "g", "text": "<original_text>" }.
    3.  **DO NOT NORMALIZE TO 100g**. Extract values EXACTLY as printed for **ONE SERVING**. 
        (e.g., If label says 24g Protein per 32g scoop, output 24 for protein, NOT 75).

    PHASE 1: HARD DATA (The Label)
    - Extract exact values for Calories, Macros, Sodium, etc. matching the serving size found.
    - If "Phosphorus" or "Magnesium" is missing, ESTIMATE it based on the food identity *scaled to the serving size*.

    PHASE 2: BIOLOGICAL INFERENCE (The Hidden Layers)
    - **Kidney Load:** * If Spinach/Almonds -> High **Oxalates**. 
        * If Meat/Dairy -> High **Phosphorus**.
    - **Dental Health:** * If Tea -> High **Fluoride**. 
        * If Xylitol gum -> High **Xylitol**.
    - **Gas/Bloating (FODMAPs):**
        * If Beans/Lentils -> High **Raffinose**.
        * If Onions/Garlic -> High **Fructans**.
        * If Dairy -> High **Lactose**.
    - **Body Odor:**
        * If Fish/Eggs -> Risk of **TMAO** (fishy odor).
        * If Garlic/Onion -> High **Sulfur** compounds.
        * If Greens -> High **Chlorophyll** (Deodorizer).
    - **Skin & Hair:**
        * If Bone Broth -> High **Hyaluronic Acid**.
        * If Pumpkin Seeds -> High **DHT Blockers**.
    - **Sexual Vitality:**
        * If Chocolate -> **PEA**. If Watermelon -> **Citrulline**.

    PHASE 3: SCORING LOGIC
    - **Kidney Stress Score:** High if high Oxalates + Low Calcium.
    - **Digestive Comfort:** Low if High FODMAPs (Raffinose/Fructans).
    - **Sexual Vitality:** Zinc + Nitrates + Tyrosine.

    OUTPUT RULES:
    - Return JSON ONLY matching this exact schema: ${JSON.stringify(omniscientSchema)}
    - Be conservative. If a compound is not biologically present, set to 0.
    `;

    const promptParts = [systemPrompt];

    if (type === 'image') {
        const images = Array.isArray(payload) ? payload : [payload];
        promptParts.push("Read this nutrition label. Identify the food. Populate the full Biological Matrix.");
        images.forEach((img) => {
            const base64Data = img.replace(/^data:image\/\w+;base64,/, "");
            promptParts.push({ inlineData: { data: base64Data, mimeType: "image/jpeg" } });
        });
    } else {
        promptParts.push(`Analyze this food: "${payload}". Populate the full Biological Matrix.`);
    }

    try {
        const result = await model.generateContent(promptParts);
        const response = await result.response;
        let content = response.text();
        content = content.replace(/```json\n?|```/g, '').trim();
        return { data: JSON.parse(content) };
    } catch (error) {
        console.error("Gemini AI Error:", error);
        throw new Error('Analysis Failed: ' + error.message);
    }
}

export async function analyzeUserProfile(data) {
    const profile = data.profile || data;

    // --- DETERMINISTIC METABOLISM MATH ---
    // DO NOT rely on the LLM to do arithmetic.
    const { biometrics, activity } = profile;
    
    // 1. BMR Calculation (Mifflin-St Jeor)
    let computedBMR = 10 * (biometrics?.weight_kg || 70) + 6.25 * (biometrics?.height_cm || 175) - 5 * (biometrics?.age || 25);
    computedBMR += (biometrics?.gender === 'male' ? 5 : -161);
    computedBMR = Math.round(computedBMR);

    // 2. Activity Multiplier
    const gym = activity?.gym_sessions_week || 0;
    const cardio = activity?.cardio_minutes_week || 0;
    const steps = activity?.steps_average || 0;

    let multiplier = 1.2; // Sedentary
    if (gym >= 6 || cardio >= 200) multiplier = 1.725;
    else if (gym >= 4 || cardio >= 120) multiplier = 1.55;
    else if (gym >= 2 || cardio >= 60) multiplier = 1.375;
    
    let computedTDEE = computedBMR * multiplier;
    
    // 3. Step Bonus
    if (steps > 4000) {
        const extraSteps = steps - 4000;
        computedTDEE += (extraSteps / 1000) * 50;
    }
    computedTDEE = Math.round(computedTDEE);

    // 4. Goal Adjustment
    let computedTarget = computedTDEE;
    let deficitSurplus = "Maintenance Phase";
    if (activity?.goal === 'cut') {
        computedTarget -= 500;
        deficitSurplus = "Aggressive Cut (-500 kcal)";
    } else if (activity?.goal === 'bulk') {
        computedTarget += 300;
        deficitSurplus = "Lean Bulk (+300 kcal)";
    }

    const model = genAI.getGenerativeModel({
        model: "gemini-3.5-flash",
        generationConfig: { responseMimeType: "application/json" }
    });

    const systemPrompt = `
    You are an Elite Sports Nutritionist & Endocrinologist.
    Analyze the USER PROFILE below and generate specific Daily Nutritional Targets.

    USER DATA:
    ${JSON.stringify(profile, null, 2)}

    DETERMINISTIC METABOLISM (PRE-CALCULATED):
    The user's caloric targets have already been calculated deterministically. DO NOT alter these values:
    - BMR: ${computedBMR} kcal
    - TDEE: ${computedTDEE} kcal
    - Daily Target: ${computedTarget} kcal (${deficitSurplus})

    LOGIC RULES:
    1. **Macros:**
       - Protein: 1.6g/kg (Base) -> 2.2g/kg (If Lifting > 3 days/week).
       - Fat: 0.8g/kg minimum.
       - Carbs: Remainder of calories.
    4. **Micronutrient Intelligence (The "God Mode"):**
       - **Zinc:** Base 11mg. +2mg per ejaculation event (Male, Daily Frequency).
       - **Timing Impact:** 
           * If "Morning" -> Suggest Tyrosine/Dopamine support (prevent crash).
           * If "Evening" -> Suggest Magnesium/Tryptophan (aid prolactin-induced sleep).
       - **Sodium:** Base 2000mg. +1000mg per 30 mins cardio.
       - **Iron:** Spikes to 18mg+ if Female & Menstruating.
       - **Oxalates:** IF kidney_stone_history=true -> LIMIT to 50mg.
       - **FODMAPs:** IF bloating_sensitive=true -> Flag High Risk.
       - **BASELINE & RDA RULES (THE "ZERO" ELIMINATOR):**
           * **B-Complex:** B1 (1.2mg), B2 (1.3mg), B3 (16mg), B5 (5mg), B6 (1.7mg), B12 (2.4mcg), Folate (400mcg), Biotin (30mcg), Choline (550mg).
           * **Trace Minerals:** Manganese (2.3mg), Iodine (150mcg), Chromium (35mcg), Molybdenum (45mcg), Boron (3mg), Silicon (10mg), Lithium (1mcg), Fluoride (4mg).
           * **Vitamins:** C (90mg), A (900mcg), E (15mg), K1 (120mcg), K2 (100mcg), D3 (600IU).
           * **Amino Acids:** 
               - **Leucine:** ~10% of Total Protein Target.
               - **Isoleucine/Valine:** ~5% of Total Protein Target.
               - **Glutamine:** ~15% of Total Protein Target.
               - **Glycine/Proline:** ~5-10% (Collagen Support).
           * **Lipids:** 
               - **Omega-3 Total:** 1.6g (Male Base) / 1.1g (Female Base).
               - **EPA/DHA:** Aim for 500mg combined minimum.
               - **MCTs:** 0g Base (Boost if 'Brain' or 'Energy' goals).
           * **Bioactives:** Set to 0 if not triggered by Longevity Goals (e.g., Spermidine, PQQ).
       - **5. LONGEVITY & CENTURY PLAN (Hair Architecture):**
           * If 'scalp_health' in hair_goals -> Boost **Zinc** (+5mg) & **Vitamin A**.
           * If 'prevent_greys' in hair_goals -> Boost **Copper** (2mg target) & **Glutathione** precursors.
           * If 'hairline' (DHT) in hair_goals -> Monitor **Zinc:Copper** ratio & suggest **Pumpkin Seed Oil**.
           * If 'thickness' in hair_goals -> Boost **Biotin** & **Silicon** (Bamboo extracts).
           * If 'growth_speed' -> High **Protein** & **Sulfur** (MSM) priority.
       - **6. LONGEVITY & CENTURY PLAN (Face & Skin Structure):**
           * If 'collagen_density' in skin_goals -> Boost **Vitamin C** (+500mg), **Glycine**, **Proline**, & **Copper**.
           * If 'elasticity' in skin_goals -> Boost **Silica**, **Vitamin E**, & **Omega-3s**.
           * If 'glow_hydration' in skin_goals -> Boost **Vitamin E**, **Water**, & **Hyaluronic Acid** precursors (Magnesium, Zinc).
           * If 'acne_free' in skin_goals -> Boost **Vitamin A** (Retinol), **Zinc**, & **Pantothenic Acid** (B5).
           * If 'uv_resistance' in skin_goals -> Boost **Lycopene**, **Beta-Carotene**, **Vitamin C**, & **Vitamin E**.
           * If 'dark_circles' in skin_goals -> Boost **Vitamin K**, **Iron**, & **Vitamin C**.
       - **7. LONGEVITY & CENTURY PLAN (Bone & Joint Integrity):**
           * If 'density' in bone_goals -> Boost **Calcium** (1200mg), **Vitamin D3**, **Vitamin K2**, & **Magnesium**.
           * If 'joint_lubrication' in bone_goals -> Boost **Omega-3s**, **Glucosamine** precursors, & **Hyaluronic Acid**.
           * If 'anti_inflammatory' in bone_goals -> Boost **Curcumin** (Turmeric), **Gingerol**, & **Omega-3s** (EPA focus).
           * If 'calcification_prevention' in bone_goals -> Boost **Vitamin K2** (MK-7) & **Magnesium** (to direct calcium).
           * If 'fracture_proofing' in bone_goals -> Boost **Silicon**, **Boron**, **Vitamin C** (Collagen matrix), & **Protein**.
       - **8. LONGEVITY & CENTURY PLAN (Brain & Cognitive Power):**
           * If 'deep_focus' in brain_goals -> Boost **Tyrosine** (Dopamine), **Alpha-GPC** (Acetylcholine), & **Vitamin B6**.
           * If 'memory_retention' in brain_goals -> Boost **Phosphatidylserine**, **Omega-3 DMA** (High Dose), & **B12**.
           * If 'neuro_protection' in brain_goals -> Boost **Antioxidants** (Berries/Polyphenols), **Vitamin E**, & **Creatine**.
           * If 'mood_stability' in brain_goals -> Boost **Vitamin D3**, **Tryptophan** (Serotonin), & **Magnesium**.
           * If 'mental_stamina' in brain_goals -> Boost **Rhodiola**, **B-Complex**, & **Electrolytes**.
       - **9. LONGEVITY & CENTURY PLAN (Vision & Eye Health):**
           * If 'visual_acuity' in eye_goals -> Boost **Vitamin A** (Retinol) & **Zinc** (Essential for retina).
           * If 'blue_light_defense' in eye_goals -> Boost **Lutein** (10mg), **Zeaxanthin** (2mg), & **Astaxanthin**.
           * If 'night_vision' in eye_goals -> Boost **Vitamin A**, **Bilberry** (Anthocyanins), & **Zinc**.
           * If 'dry_eye_prevention' in eye_goals -> Boost **Omega-3s** (EPA/DHA) & **Vitamin A**.
           * If 'macular_health' in eye_goals -> Boost **Lutein**, **Zeaxanthin**, **Zinc**, & **Vitamin C**.
       - **10. LONGEVITY & CENTURY PLAN (Nose, Sinus & Lung Defense):**
           * If 'sinus_clarity' in respiratory_goals -> Boost **Bromelain**, **Quercetin** (Histamine control), & **Vitamin C**.
           * If 'lung_capacity' in respiratory_goals -> Boost **Cordyceps**, **Iron** (Oxygen transport), & **Nitrates** (Beets).
           * If 'mucus_control' in respiratory_goals -> Boost **NAC** (N-Acetyl Cysteine) & **Hydration** (Water).
           * If 'allergen_resistance' in respiratory_goals -> Boost **Quercetin**, **Vitamin C** (High Dose), & **Stinging Nettle**.
           * If 'pollution_detox' in respiratory_goals -> Boost **Sulforaphane** (Broccoli Sprouts), **NAC**, & **Vitamin E**.
       - **11. LONGEVITY & CENTURY PLAN (Gut, Digestion & Stomach):**
           * If 'microbiome_diversity' in gut_goals -> Boost **Fiber** (35g+), **Polyphenols**, & **Fermented Foods**.
           * If 'leak_proof_gut' in gut_goals -> Boost **L-Glutamine** (5g), **Zinc Carnosine**, & **Bone Broth**.
           * If 'acid_reflux_control' in gut_goals -> Boost **Ginger**, **Aloe Vera**, & Suggest Small Frequent Meals.
           * If 'regularity' in gut_goals -> Boost **Magnesium Citrate**, **Insoluble Fiber**, & **Water**.
           * If 'bloating_freedom' in gut_goals -> Boost **Peppermint**, **Ginger**, & **Digestive Enzymes**.
       - **12. LONGEVITY & CENTURY PLAN (Liver & Detoxification):**
           * If 'alcohol_defense' in liver_goals -> Boost **NAC** (Before drinking), **Thiamine** (B1), & **Zinc**.
           * If 'fatty_liver_guard' in liver_goals -> Boost **Choline**, **Vitamin E**, & **Omega-3s**.
           * If 'heavy_metal_detox' in liver_goals -> Boost **Selenium**, **Zinc**, **Cilantro** extract, & **Chlorella**.
           * If 'estrogen_control' in liver_goals -> Boost **DIM** (Cruciferous), **Calcium D-Glucarate**, & **Sulforaphane**.
           * If 'glutathione_max' in liver_goals -> Boost **Selenium**, **Glycine**, **NAC** (Precursors), & **Vitamin C**.
       - **13. LONGEVITY & CENTURY PLAN (Heart & Cardiovascular):**
           * If 'blood_pressure' in heart_goals -> Boost **Potassium** (4700mg), **Magnesium**, **Beetroot** (Nitrates), & **Hibiscus**.
           * If 'arterial_flexibility' in heart_goals -> Boost **Nitrates** (Arginine/Citrulline), **Vitamin K2** (Decalcify), & **Omega-3s**.
           * If 'cholesterol_balance' in heart_goals -> Boost **Niacin** (B3), **Fiber** (Soluble), **Plant Sterols**, & **Lycopene**.
           * If 'athlete_heart' in heart_goals -> Boost **CoQ10** (Energy), **Taurine** (Electrolyte balance), & **L-Carnitine**.
           * If 'rhr_optimization' in heart_goals -> Boost **Magnesium**, **Potassium**, & **Ashwagandha** (Stress).
       - **14. LONGEVITY & CENTURY PLAN (Male Virility & Sexual Health):**
           * If 'semen_volume' in sexual_goals -> Boost **Zinc** (+10mg), **Lecithin**, **Pygeum**, & **Hydration**.
           * If 'erection_quality' in sexual_goals -> Boost **L-Citrulline** (6g+), **Nitrates**, & **Arginine**.
           * If 'refractory_period' in sexual_goals -> Boost **P5P** (B6), **Vitamin E**, & **Zinc**.
           * If 'morning_wood' in sexual_goals -> Boost **Magnesium**, **Vitamin D3**, & **Boron**.
           * If 'high_libido' in sexual_goals -> Boost **Maca**, **Tongkat Ali**, & **Tribulus**.
       - **15. LONGEVITY & CENTURY PLAN (Muscle & Athletic Performance):**
           * If 'hypertrophy_max' in muscle_goals -> Boost **Leucine** (3g+), **Protein** (High), & **Creatine** (5g).
           * If 'strength_power' in muscle_goals -> Boost **Creatine** (5g), **Beta-Alanine** (3.2g), & **Alpha-GPC**.
           * If 'muscle_density' in muscle_goals -> Boost **HMB**, **Essential Aminos**, & **Vitamin D3**.
           * If 'fast_recovery' in muscle_goals -> Boost **L-Glutamine**, **Tart Cherry Extension** (Melatonin), & **Omega-3s**.
           * If 'vascularity_pump' in muscle_goals -> Boost **L-Citrulline**, **Glycerol**, & **Sodium** (Pre-Workout).
       - **16. LONGEVITY & CENTURY PLAN (Blood Health & Circulation):**
           * If 'oxygen_max' in blood_goals -> Boost **Iron** (Bioavailable), **Vitamin B12**, & **Folate**.
           * If 'sugar_stability' in blood_goals -> Boost **Chromium**, **Cinnamon** (Ceylon), & **Berberine**.
           * If 'vessel_elasticity' in blood_goals -> Boost **Vitamin C**, **Rutin**, & **Bioflavonoids**.
           * If 'clot_balance' in blood_goals -> Boost **Vitamin K1** (Greens), **Vitamin K2**, & **Omega-3s**.
           * If 'iron_rich' in blood_goals -> Boost **Heme Iron** (Red Meat), **Vitamin C** (Absorption), & **Copper**.
       - **17. LONGEVITY & CENTURY PLAN (Kidney & Renal Health):**
           * If 'stone_prevention' in kidney_goals -> Boost **Potassium Citrate**, **Magnesium** (300mg+), & **Vitamin B6**.
           * If 'filtration_speed' in kidney_goals -> Boost **Astragalus**, **Cordyceps**, & **CoQ10**.
           * If 'uric_acid_flush' in kidney_goals -> Boost **Vitamin C** (500mg+), **Tart Cherry Extract**, & **Folate**.
           * If 'fluid_balance' in kidney_goals -> Boost **Potassium** (High), **Dandelion Root**, & **Parsley**.
           * If 'protein_processing' in kidney_goals -> Monitor **BUN** (Blood Urea Nitrogen) & Boost **Hydration** (Water).
    
    SAFETY & DEDUPLICATION CONSTRAINTS (CRITICAL):
    1. NEVER exceed these Upper Limits (ULs) regardless of goals:
       - Vitamin D: MAX 4000 IU
       - Vitamin A (RAE): MAX 3000 mcg
       - Zinc: MAX 40 mg
       - Iron: MAX 45 mg
       - Selenium: MAX 400 mcg
    2. MEDICAL CONTRAINDICATIONS:
       - IF 'kidney_stone_history' is TRUE in medical_preferences: Cap Vitamin C at 90mg. DO NOT recommend high Vitamin C. Boost Potassium Citrate.
       - IF 'hypertension' is TRUE: Cap Sodium at 1500mg.
    3. DEDUPLICATION (NO-Pathway):
       - DO NOT max out Citrulline, Arginine, and Agmatine simultaneously. Pick the most efficient one (e.g., L-Citrulline for Pump) and set the others to 0.

    OUTPUT REQUIREMENT:
    You MUST return a JSON object with EVERY SINGLE KEY populated.
    Do NOT omit any keys. Do not invent new keys (e.g. do not add 'menstrual_phase' if it's not in the schema or user is male).
    Do NOT use "0" unless explicitly intended (e.g., restricted). Use baseline values for general health.
    
    REQUIRED JSON STRUCTURE:
    {
      "calories": { "bmr": 0, "tdee": 0, "target": 0, "deficit_surplus": "string" },
      "macros_g": { "protein": 0, "fat": 0, "carbs": 0 },
      "micros_mg": { 
         "zinc": 0, "sodium": 0, "magnesium": 0, "iron": 0, 
         "selenium": 0, "cholesterol": 0,
         "copper": 0, "biotin_mcg": 0,
         "vitamin_c_mg": 0, "vitamin_a_rae_mcg": 0, "vitamin_e_mg": 0,
         "calcium_mg": 0, "vitamin_d_iu": 0, "vitamin_k2_mcg": 0, "boron_mg": 0,
         "omega_3_dha_mg": 0, "choline_mg": 0,
         "lutein_mg": 0, "zeaxanthin_mg": 0,
         "quercetin_mg": 0, "nac_mg": 0,
         "glutamine_g": 0, "fiber_g": 0, "probiotics_billion_cfu": 0,
         "silymarin_mg": 0, "molybdenum_mcg": 0,
         "coq10_mg": 0, "nitrates_mg": 0, "taurine_mg": 0,
         "citrulline_mg": 0, "pygeum_mg": 0, "maca_mg": 0,
         "creatine_mg": 0, "beta_alanine_mg": 0, "leucine_g": 0,
         "chromium_mcg": 0, "folate_mcg": 0, "vitamin_k1_mcg": 0,
         "potassium_citrate_mg": 0, "astragalus_mg": 0, "tart_cherry_mg": 0,
         "chlorophyll_mg": 0, "active_enzymes_iu": 0, "magnesium_citrate_mg": 0,
         "vitamin_b1_thiamin_mg": 1.2, "vitamin_b2_riboflavin_mg": 1.3, "vitamin_b3_niacin_mg": 16,
         "vitamin_b5_pantothenic_acid_mg": 5, "vitamin_b6_pyridoxine_mg": 1.7, "vitamin_b12_cobalamin_mcg": 2.4,
         "chloride_mg": 2300, "manganese_mcg": 2300, "iodine_mcg": 150,
         "omega_3_total_mg": 1600, "mcts_g": 0, "spermidine_mg": 0,
         
         // --- SYNCED FROM INGREDIENT SCHEMA (MUST POPULATE ALL) ---
         "carnitine_mg": 0, "pqq_mg": 0, "alpha_lipoic_acid_mg": 0,
         "hmb_mg": 0, "phosphatidic_acid_mg": 0, "arginine_mg": 0, "agmatine_mg": 0, "pycnogenol_mg": 0,
         "tyrosine_mg": 0, "alpha_gpc_mg": 0, "caffeine_mg": 0, "theanine_mg": 0, 
         "carnosine_mg": 0, "sodium_bicarbonate_mg": 0, "acetyl_l_carnitine_mg": 0,
         "isoleucine_g": 5, "valine_g": 5, "lysine_g": 3, "methionine_g": 1,
         "histidine_g": 1, "phenylalanine_g": 1, "threonine_g": 1, "tryptophan_g": 0.5,
         "glycine_g": 10, "proline_g": 5, "hydroxyproline_g": 0, "ornithine_g": 0,
         "ala_mg": 0, "epa_mg": 500, "cla_mg": 0, "phosphatidylserine_mg": 0,
         "phosphorus_mg": 700, "silicon_mg": 10, "lithium_mcg": 1, "fluoride_mg": 3, "inositol_mg": 0,
         "pea_mg": 0, "l_dopa_mg": 0, "saffron_mg": 0, 
         "melatonin_mg": 0, "urolithin_a_mg": 0, "fisetin_mg": 0, 
         "polyphenols_mg": 0, "ergothioneine_mg": 0
      },
      "adjustments": [
         "String explaining specific logic triggers"
      ],
      "justifications": {
         "target": "Explanation for daily caloric target.",
         "protein": "Explanation for protein target.",
         "fat": "Explanation for fat target.",
         "carbs": "Explanation for carbs target.",
         "zinc": "Explanation for zinc target.",
         "magnesium": "Explanation for magnesium target.",
         "vitamin_d_iu": "Explanation for vitamin D target.",
         "etc": "CRITICAL: You MUST provide a 1-sentence biological justification for EVERY SINGLE nutrient and macro calculated above. Do not skip any. Use the exact keys from the output above."
      }
    }
    `;

    try {
        const result = await model.generateContent(systemPrompt);
        const response = await result.response;
        let content = response.text();
        content = content.replace(/```json\n?|```/g, '').trim();
        let parsedData = JSON.parse(content);
        
        // --- POST-PROCESSING SAFETY LAYER ---
        
        // 1. Strip Gender-Specific Leakage
        if (profile.biometrics?.gender !== 'female') {
            delete parsedData.menstrual_phase;
            if (parsedData.hormone_cycle) delete parsedData.hormone_cycle;
        }

        // 2. Force Deterministic Calories
        parsedData.calories = {
            bmr: computedBMR,
            tdee: computedTDEE,
            target: computedTarget,
            deficit_surplus: deficitSurplus
        };
        
        // 2b. Inject deterministic justifications
        if (!parsedData.justifications) parsedData.justifications = {};
        parsedData.justifications.target = `Calculated deterministically based on your BMR (${computedBMR} kcal) and activity multiplier, adjusted for your goal (${deficitSurplus}).`;
        
        // 3. Enforce Hard Ceilings (Upper Limits)
        if (parsedData.micros_mg) {
            const cap = (key, maxVal, msg) => {
                if (parsedData.micros_mg[key] > maxVal) {
                    parsedData.micros_mg[key] = maxVal;
                    parsedData.adjustments.push(`⚠️ ${msg}: Capped at ${maxVal}`);
                }
            };
            
            cap('vitamin_d_iu', 4000, "Vitamin D UL Reached");
            cap('vitamin_a_rae_mcg', 3000, "Vitamin A UL Reached");
            cap('zinc', 40, "Zinc UL Reached");
            cap('iron', 45, "Iron UL Reached");
            cap('selenium', 400, "Selenium UL Reached");
            
            // 3. Medical Contraindications Enforcement
            if (profile.medical_preferences?.kidney_stone_history) {
                cap('vitamin_c_mg', 90, "Kidney Stone Protocol (Oxalate restriction)");
            }
            
            // 4. Deduplication
            // If Citrulline is heavily pushed, zero out Arginine to prevent pathway overlap
            if (parsedData.micros_mg.citrulline_mg > 1000) {
                parsedData.micros_mg.arginine_mg = 0;
                parsedData.micros_mg.agmatine_mg = 0;
                parsedData.adjustments.push("Optimized NO-pathway (L-Citrulline selected, Arginine bypassed)");
            }
        }

        return { data: parsedData };
    } catch (error) {
        console.error("Gemini Profile Analysis Error:", error);
        throw new Error('Profile Analysis Failed: ' + error.message);
    }

}
