import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../hooks/useAuth';
import { calculateBMR, calculateTDEE, getNutritionStrategy as fallbackStrategy } from '../utils/fitnessLogic';
import { Apple, Beef, Wheat, Droplets, Heart, Zap, Sparkles, AlertCircle } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

export default function Nutrition() {
    const { currentUser } = useAuth();
    const { profile, loading } = useProfile();
    const storageKey = useMemo(() => currentUser ? `nutrition_state_${currentUser.uid}` : null, [currentUser]);
    const persistedState = useMemo(() => {
        if (!storageKey) return null;
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }, [storageKey]);
    const [strategy, setStrategy] = useState(persistedState?.strategy || null);
    const [error, setError] = useState(null);
    const [lastKey, setLastKey] = useState(persistedState?.lastKey || '');

    useEffect(() => {
        if (!storageKey) return;
        localStorage.setItem(storageKey, JSON.stringify({ strategy, lastKey }));
    }, [lastKey, storageKey, strategy]);

    const handleGenerate = useCallback(async () => {
        if (!profile?.height || !profile?.weight || !profile?.goal || !profile?.age || !profile?.gender || !profile?.activityLevel) {
            setError('Please complete your profile first.');
            return;
        }

        const safeProfile = {
            height: Number(profile.height),
            weight: Number(profile.weight),
            goal: profile.goal,
            age: Number(profile.age),
            gender: profile.gender,
            activityLevel: profile.activityLevel,
        };

        const key = JSON.stringify(safeProfile);
        setError(null);
        const bmr = calculateBMR(safeProfile.weight, safeProfile.height, safeProfile.age, safeProfile.gender);
        const tdee = calculateTDEE(bmr, safeProfile.activityLevel);
        const fallback = fallbackStrategy(safeProfile.goal, tdee);
        setStrategy({ ...fallback, strategySummary: "Locally generated from your profile and metabolic formulas." });
        setLastKey(key);
    }, [profile]);

    if (loading) return <div className="flex items-center justify-center h-[50vh]">Loading...</div>;

    if (!profile || !profile.height || !profile.weight) {
        return (
            <Motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card text-center py-12"
            >
                Please complete your profile first.
            </Motion.div>
        );
    }

    const macros = strategy ? [
        { label: 'Protein', value: strategy.proteinGrams, unit: 'g', icon: Beef, color: 'text-rose-500', bg: 'bg-rose-500/10', desc: 'Maintains muscle mass' },
        { label: 'Carbs', value: strategy.carbsGrams, unit: 'g', icon: Wheat, color: 'text-amber-500', bg: 'bg-amber-500/10', desc: 'Primary energy source' },
        { label: 'Fats', value: strategy.fatsGrams, unit: 'g', icon: Droplets, color: 'text-sky-500', bg: 'bg-sky-500/10', desc: 'Hormonal health' },
    ] : [];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] }
        }
    };

    return (
        <Motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-10 pb-10"
        >
            <Motion.div variants={itemVariants} className="text-center max-w-2xl mx-auto">
                <h1 className="text-gradient">AI Fitness Nutrition</h1>
                <p className="text-text-muted mt-2">Personalized calorie strategy and macro balance for your goals.</p>
                <button
                    onClick={handleGenerate}
                    className="mt-5 btn-primary inline-flex items-center justify-center gap-2 px-6 py-3"
                >
                    <Sparkles size={16} />
                    Generate Nutrition Plan
                </button>
            </Motion.div>

            <div className="max-w-4xl mx-auto space-y-8">
                {error && (
                    <Motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 text-amber-600 text-sm"
                    >
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </Motion.div>
                )}

                {strategy ? (
                        <div className="space-y-8">
                            {/* Calorie Overview */}
                            <Motion.div variants={itemVariants} className="card relative overflow-hidden group hover:glow-success">
                                <div className="absolute top-0 right-0 p-8 text-emerald-500 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-700">
                                    <Apple size={140} />
                                </div>

                                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-16">
                                    <div className="text-center md:text-left">
                                        <Motion.span
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3 ${strategy.calorieGoalType === 'Deficit' ? 'bg-rose-500/10 text-rose-600' :
                                                strategy.calorieGoalType === 'Surplus' ? 'bg-sky-500/10 text-sky-600' :
                                                    'bg-emerald-500/10 text-emerald-600'
                                                }`}
                                        >
                                            Strategy: {strategy.calorieGoalType}
                                        </Motion.span>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-5xl font-bold text-text-main tracking-tight">{strategy.targetCalories}</span>
                                            <span className="text-text-muted font-medium italic">kcal / day</span>
                                        </div>
                                        <p className="text-text-muted mt-2 flex items-center justify-center md:justify-start gap-1">
                                            Recommended Baseline <Sparkles size={12} className="text-amber-500" />
                                        </p>
                                    </div>

                                    <div className="flex-1 w-full space-y-4">
                                        <div className="flex justify-between text-xs mb-1 font-semibold">
                                            <span className="text-text-main">AI Metabolic Optimization</span>
                                            <span className="text-text-muted">Target Range</span>
                                        </div>
                                        <div className="w-full h-3 bg-section rounded-full overflow-hidden border border-border/30">
                                            <Motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: "100%" }}
                                                transition={{ duration: 1.5, ease: "easeOut" }}
                                                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full"
                                            />
                                        </div>
                                        <p className="text-[11px] text-text-muted italic leading-relaxed">
                                            "{strategy.strategySummary || "Your nutrition plan is tailored to your activity level and fitness goals."}"
                                        </p>
                                    </div>
                                </div>
                            </Motion.div>

                            {/* Macros */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {macros.map((macro, idx) => (
                                    <Motion.div
                                        key={idx}
                                        variants={itemVariants}
                                        whileHover={{ y: -5 }}
                                        className="card text-center group"
                                    >
                                        <div className={`w-14 h-14 ${macro.bg} ${macro.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-500`}>
                                            <macro.icon size={28} />
                                        </div>
                                        <p className="text-2xl font-bold text-text-main">{macro.value}{macro.unit}</p>
                                        <h3 className="text-text-muted text-sm font-medium mt-1">{macro.label}</h3>
                                        <div className="w-8 h-1 bg-border/30 mx-auto my-3 rounded-full overflow-hidden">
                                            <Motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: "100%" }}
                                                transition={{ duration: 1, delay: idx * 0.2 }}
                                                className={`h-full ${macro.color.replace('text', 'bg')}`}
                                            />
                                        </div>
                                        <p className="text-[10px] text-text-muted italic leading-relaxed px-2">{macro.desc}</p>
                                    </Motion.div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="card py-10 flex flex-col items-center justify-center text-center">
                            <p className="text-text-muted text-sm">Click "Generate Nutrition Plan" to build your plan from profile and weight.</p>
                        </div>
                    )}

                {/* Strategy Guidance */}
                {strategy && <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Motion.div variants={itemVariants} className="card">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                                <Heart size={20} />
                            </div>
                            <h2 className="text-lg">Nutritional Strategy</h2>
                        </div>

                        <ul className="space-y-6">
                            {[
                                { label: 'Energy Management', value: profile.goal === 'Lose Fat' ? 'Maintain 15-20% deficit to trigger fat oxidation while sparing muscle.' : '10-15% surplus provides the energy required for muscle protein synthesis.' },
                                { label: 'Meal Frequency', value: '3-5 meals per day spaced evenly for optimal energy levels and performance.' },
                                { label: 'Water Intake', value: `Recommended: ${(profile.weight * 0.035).toFixed(1)}L per day for your body weight.` }
                            ].map((item, i) => (
                                <li key={i} className="group">
                                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] group-hover:text-primary transition-colors">{item.label}</p>
                                    <p className="text-sm text-text-main mt-1 opacity-80">{item.value}</p>
                                </li>
                            ))}
                        </ul>
                    </Motion.div>

                    <Motion.div variants={itemVariants} className="card">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center">
                                <Zap size={20} />
                            </div>
                            <h2 className="text-lg">Performance Timing</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-section p-5 rounded-2xl border border-border/50 hover:border-amber-500/30 transition-colors group">
                                <h4 className="text-[10px] font-bold text-text-main uppercase tracking-widest mb-2 group-hover:text-amber-500 transition-colors">Pre-Workout</h4>
                                <p className="text-sm text-text-muted leading-relaxed">Easily digestible carbs 60-90m before training to fuel high-intensity performance.</p>
                            </div>
                            <div className="bg-section p-5 rounded-2xl border border-border/50 hover:border-emerald-500/30 transition-colors group">
                                <h4 className="text-[10px] font-bold text-text-main uppercase tracking-widest mb-2 group-hover:text-emerald-500 transition-colors">Post-Workout</h4>
                                <p className="text-sm text-text-muted leading-relaxed">Protein-rich meal with fast-acting carbs to accelerate recovery and repair.</p>
                            </div>
                        </div>
                    </Motion.div>
                </div>}
            </div>
        </Motion.div>
    );
}
