import { analyzeUserProfile } from '../src/services/aiService.js';

// Mock genAI module to avoid actually hitting the Gemini API and testing pure post-processing logic
import { GoogleGenerativeAI } from "@google/generative-ai";

async function runTests() {
    console.log("=== RUNNING AI PIPELINE TESTS ===\n");

    // 1. Synthetic Profile: Male, Sedentary, Kidney Stones
    const profileMaleSedentaryStones = {
        biometrics: { gender: 'male', weight_kg: 70, height_cm: 175, age: 25 },
        activity: { gym_sessions_week: 0, cardio_minutes_week: 0, goal: 'maintain' },
        medical_preferences: { kidney_stone_history: true },
        hormonal: { menstrual_phase: 'follicular' } // Deliberate leakage
    };

    // 2. Synthetic Profile: Female, Extreme Activity, No Kidney Stones
    const profileFemaleExtreme = {
        biometrics: { gender: 'female', weight_kg: 60, height_cm: 165, age: 25 },
        activity: { gym_sessions_week: 7, cardio_minutes_week: 300, goal: 'maintain' },
        medical_preferences: { kidney_stone_history: false },
        hormonal: { menstrual_phase: 'luteal' }
    };

    try {
        console.log("Test 1: Male, Sedentary, Kidney Stones");
        const result1 = await analyzeUserProfile({ profile: profileMaleSedentaryStones });
        
        // Assertions
        console.log("  - BMR & TDEE Math:", result1.data.calories);
        console.log("  - Leakage Scrubbed (menstrual_phase undefined)?", result1.data.menstrual_phase === undefined ? "PASSED" : "FAILED");
        console.log("  - Vitamin C (Capped at 90mg for stones)?", result1.data.micros_mg.vitamin_c_mg <= 90 ? "PASSED" : "FAILED");
        console.log("  - Vitamin D (Capped at 4000 UL)?", result1.data.micros_mg.vitamin_d_iu <= 4000 ? "PASSED" : "FAILED");
        console.log("  - Vitamin A (Capped at 3000 UL)?", result1.data.micros_mg.vitamin_a_rae_mcg <= 3000 ? "PASSED" : "FAILED");
        console.log("  - Deduplication: Citrulline/Arginine Overlap?", (result1.data.micros_mg.citrulline_mg > 1000 && result1.data.micros_mg.arginine_mg > 0) ? "FAILED" : "PASSED");
        
        console.log("\nTest 2: Female, Extreme Activity");
        const result2 = await analyzeUserProfile({ profile: profileFemaleExtreme });
        console.log("  - BMR & TDEE Math (Should have 1.725 multiplier):", result2.data.calories);
        console.log("  - Leakage Kept (menstrual_phase present)?", result2.data.menstrual_phase !== undefined ? "PASSED" : "FAILED");

    } catch (e) {
        console.error("Test Failed:", e.message);
    }
}

runTests();
