import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Activity, Brain, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const handleStart = () => {
        if (currentUser) {
            navigate('/profile');
        } else {
            navigate('/login');
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">

            {/* 1. Hero Section */}
            <header className="flex-[1.5] flex flex-col items-center justify-center text-center px-4 relative">

                {/* Background Glow Effects */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-zinc-200/20 dark:bg-zinc-800/20 rounded-full blur-[100px] -z-10"></div>

                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-zinc-900 dark:text-white">
                    Dietary Engineering <br />
                    <span className="text-zinc-700 dark:text-zinc-400">
                        For Peak Physiology.
                    </span>
                </h1>

                <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8 max-w-2xl leading-relaxed">
                    Move beyond simple macros. Herculean tracks <span className="text-zinc-900 dark:text-zinc-200 font-semibold">bioactive compounds</span>, metabolic thermal degradation, and cellular longevity metrics to construct your ultimate nutritional architecture.
                </p>

                <button
                    onClick={handleStart}
                    className="group bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold py-3.5 px-8 rounded-full shadow-lg hover:shadow-xl hover:opacity-90 transition-all transform hover:scale-105 flex items-center gap-2"
                >
                    Initialize System
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
            </header>

            {/* 2. Features Grid */}
            <section className="flex-1 bg-zinc-50 dark:bg-zinc-900/50 w-full border-t border-zinc-200 dark:border-zinc-800 flex items-center">
                <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-8 w-full">

                    <FeatureCard
                        icon={<Flame size={28} />}
                        title="Metabolic Thermodynamics"
                        desc="Advanced AI calculates precise nutrient degradation based on specific cooking methodologies."
                        color="text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800"
                    />

                    <FeatureCard
                        icon={<Activity size={28} />}
                        title="Cellular Bio-Availability"
                        desc="Track true metabolic absorption rates, prioritizing compounds that accelerate DNA repair and recovery."
                        color="text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800"
                    />

                    <FeatureCard
                        icon={<Brain size={28} />}
                        title="Cognitive Tuning"
                        desc="Dietary protocols mathematically engineered for high-throughput focus and sustained mental stamina."
                        color="text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800"
                    />

                </div>
            </section>
        </div>
    );
}

// Reusable Card Component
function FeatureCard({ icon, title, desc, color }) {
    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4`}>
                {icon}
            </div>
            <h3 className="text-lg font-bold mb-2 text-zinc-900 dark:text-white">{title}</h3>
            <p className="text-[14px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {desc}
            </p>
        </div>
    );
}

