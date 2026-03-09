import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useAuth } from '../hooks/useAuth';
import { generateWorkoutPlan as fallbackPlan } from '../utils/fitnessLogic';
import { Dumbbell, Home, Building2, Zap, Sparkles, Trophy, AlertCircle } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TRAINING_SPLIT = {
    3: [0, 2, 4],
    5: [0, 1, 2, 4, 5],
    7: [0, 1, 2, 3, 4, 5, 6],
};

export default function Workout() {
    const { currentUser } = useAuth();
    const { profile, loading } = useProfile();
    const storageKey = useMemo(() => currentUser ? `workout_state_${currentUser.uid}` : null, [currentUser]);
    const persistedState = useMemo(() => {
        if (!storageKey) return null;
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }, [storageKey]);
    const [workoutType, setWorkoutType] = useState(persistedState?.workoutType || 'Home Workout');
    const [duration, setDuration] = useState(persistedState?.duration || '3 Days');
    const [plan, setPlan] = useState(persistedState?.plan || null);
    const [error, setError] = useState(null);
    const [lastKey, setLastKey] = useState(persistedState?.lastKey || '');
    const [generationCount, setGenerationCount] = useState(persistedState?.generationCount || 0);

    useEffect(() => {
        if (!storageKey) return;
        localStorage.setItem(storageKey, JSON.stringify({ workoutType, duration, plan, lastKey, generationCount }));
    }, [duration, lastKey, plan, storageKey, workoutType, generationCount]);

    const buildProfileAwareFallback = useCallback((rawPlan) => {
        const weight = Number(profile?.weight);
        const goal = profile?.goal;
        const activity = profile?.activityLevel;

        const kcalMultiplier = Math.max(0.75, Math.min(1.5, weight / 70));
        const goalMultiplier = goal === 'Lose Fat' ? 0.92 : goal === 'Gain Muscle' ? 1.08 : 1;
        const activityMultiplier = activity === 'Low' ? 0.92 : activity === 'Active' ? 1.08 : 1;

        const adjustedExercises = rawPlan.exercises.map((ex) => ({
            ...ex,
            cals: Math.max(25, Math.round(ex.cals * kcalMultiplier * goalMultiplier * activityMultiplier)),
        }));

        return {
            ...rawPlan,
            programName: `${goal} ${workoutType} - ${weight}kg Profile`,
            exercises: adjustedExercises,
        };
    }, [profile, workoutType]);

    const handleGenerate = useCallback(async () => {
        if (!profile?.weight || !profile?.height || !profile?.goal || !profile?.activityLevel) {
            setError('Please complete your profile first.');
            return;
        }

        const key = JSON.stringify({
            workoutType,
            duration,
            goal: profile.goal,
            weight: Number(profile.weight),
            height: Number(profile.height),
            activityLevel: profile.activityLevel,
        });
        setError(null);
        const fallback = fallbackPlan(workoutType, duration, profile.goal);
        setPlan(buildProfileAwareFallback(fallback));
        setLastKey(key);
        setGenerationCount((prev) => prev + 1);
    }, [buildProfileAwareFallback, duration, profile, workoutType]);

    if (loading) return <div className="flex items-center justify-center h-[50vh]">Loading...</div>;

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

    const trainingCount = Number(duration?.split(' ')[0]) || 3;
    const selectedTrainingIndices = TRAINING_SPLIT[trainingCount] || TRAINING_SPLIT[3];
    const focusSequence = profile?.goal === 'Gain Muscle'
        ? ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Conditioning', 'Mobility']
        : profile?.goal === 'Lose Fat'
            ? ['HIIT', 'Strength', 'Cardio', 'Core', 'Strength', 'Conditioning', 'Mobility']
            : ['Full Body', 'Cardio', 'Strength', 'Mobility', 'Full Body', 'Conditioning', 'Recovery'];

    const weeklyPlan = plan ? WEEK_DAYS.map((day, index) => {
        const slot = selectedTrainingIndices.indexOf(index);
        const isTrainingDay = slot >= 0;
        if (!isTrainingDay) {
            return {
                day,
                type: 'Rest',
                focus: 'Recovery',
                exercises: [],
            };
        }

        const source = Array.isArray(plan.exercises) ? plan.exercises : [];
        const perDay = Math.max(2, Math.min(4, Math.ceil(source.length / Math.max(1, selectedTrainingIndices.length))));
        const start = source.length ? (slot * perDay + generationCount) % source.length : 0;
        const selected = Array.from({ length: Math.min(perDay, source.length) }, (_, i) => source[(start + i) % source.length]);

        return {
            day,
            type: 'Training',
            focus: focusSequence[slot % focusSequence.length],
            exercises: selected,
        };
    }) : [];

    return (
        <Motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-10 pb-10"
        >
            <Motion.div variants={itemVariants} className="text-center max-w-2xl mx-auto">
                <h1 className="text-gradient">AI Workout Planner</h1>
                <p className="text-text-muted mt-2">Custom training plans based on your fitness profile and goals.</p>
            </Motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Settings Panel */}
                <Motion.div variants={itemVariants} className="lg:col-span-1 space-y-6">
                    <div className="card">
                        <h2 className="text-lg mb-6 flex items-center gap-2">
                            <Zap size={20} className="text-primary" />
                            Plan Configuration
                        </h2>

                        <div className="space-y-6">
                            <section>
                                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Workout Type</label>
                                <div className="grid grid-cols-1 gap-3">
                                    {[
                                        { id: 'Home Workout', icon: Home, label: 'Home Workout' },
                                        { id: 'Gym Workout', icon: Building2, label: 'Gym Workout' }
                                    ].map((type) => (
                                        <button
                                            key={type.id}
                                            onClick={() => setWorkoutType(type.id)}
                                            className={`flex items-center gap-3 p-4 rounded-xl border transition-all text-left group ${workoutType === type.id
                                                ? 'border-primary bg-primary/5 ring-1 ring-primary text-primary font-medium'
                                                : 'border-border bg-card-bg text-text-muted hover:border-slate-300 dark:hover:border-slate-600'
                                                }`}
                                        >
                                            <div className={`p-2 rounded-lg transition-colors ${workoutType === type.id ? 'bg-primary text-white' : 'bg-section group-hover:bg-slate-200 dark:group-hover:bg-slate-700'}`}>
                                                <type.icon size={20} />
                                            </div>
                                            {type.label}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <section>
                                <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Frequency (Per Week)</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['3 Days', '5 Days', '7 Days'].map((d) => (
                                        <button
                                            key={d}
                                            onClick={() => setDuration(d)}
                                            className={`py-2 rounded-lg text-sm font-medium transition-all ${duration === d
                                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                                : 'bg-section text-text-muted border border-border hover:bg-slate-100 dark:hover:bg-slate-800'
                                                }`}
                                        >
                                            {d}
                                        </button>
                                    ))}
                                </div>
                            </section>

                            <button
                                onClick={handleGenerate}
                                className="w-full btn-primary flex items-center justify-center gap-2 group"
                            >
                                <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />
                                Generate New Plan
                            </button>
                        </div>
                    </div>
                </Motion.div>

                {/* Plan Display */}
                <div className="lg:col-span-2">
                    {error && (
                        <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-3 text-amber-600 text-sm">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="card">
                        {plan ? (
                                <div className="space-y-6">
                                    <div className="rounded-2xl p-6 bg-slate-900 text-white border border-slate-800 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-8 text-primary opacity-10 group-hover:scale-125 transition-transform duration-[2s]">
                                            <Trophy size={140} />
                                        </div>
                                        <div className="relative z-10 flex flex-wrap justify-between items-end gap-4">
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-light">Proprietary AI Program</span>
                                                <h2 className="text-2xl font-bold mt-1 text-white">{plan.programName}</h2>
                                            </div>
                                            <div className="flex gap-6">
                                                <div className="text-right">
                                                    <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Difficulty</p>
                                                    <p className="text-sm font-semibold text-primary-light">{plan.difficulty}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">Est. Time</p>
                                                    <p className="text-sm font-semibold text-white">{plan.estimatedTime}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {weeklyPlan.map((dayPlan) => (
                                            <div
                                                key={dayPlan.day}
                                                className="card group hover:glow-primary"
                                            >
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="font-bold text-text-main leading-tight group-hover:text-primary transition-colors">{dayPlan.day}</h3>
                                                        <p className="text-[11px] text-text-muted mt-1">{dayPlan.focus}</p>
                                                    </div>
                                                    <div className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-tight ${dayPlan.type === 'Training'
                                                        ? 'bg-emerald-500/10 text-emerald-500'
                                                        : 'bg-slate-500/10 text-slate-500'
                                                        }`}>
                                                        {dayPlan.type}
                                                    </div>
                                                </div>

                                                {dayPlan.type === 'Training' ? (
                                                    <ul className="space-y-2">
                                                        {dayPlan.exercises.map((ex) => (
                                                            <li key={`${dayPlan.day}-${ex.name}`} className="bg-section p-3 rounded-xl border border-border/50">
                                                                <p className="text-sm font-semibold text-text-main">{ex.name}</p>
                                                                <p className="text-[11px] text-text-muted mt-1">{ex.sets} x {ex.reps} • Rest {ex.rest}</p>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <div className="bg-section p-4 rounded-xl border border-border/50">
                                                        <p className="text-sm text-text-muted">Active recovery, stretching, and walking.</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <Motion.div
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="card h-64 flex flex-col items-center justify-center text-text-muted space-y-3"
                                >
                                    <div className="w-12 h-12 bg-section rounded-full flex items-center justify-center">
                                        <Dumbbell size={24} className="opacity-30" />
                                    </div>
                                    <p className="italic">Click "Generate New Plan" to see your personalized workout.</p>
                                </Motion.div>
                            )
                        }
                    </div>
                </div>
            </div>
        </Motion.div>
    );
}
