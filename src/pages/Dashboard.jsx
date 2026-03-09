import React from 'react';
import { useProfile } from '../hooks/useProfile';
import { calculateBMI, getBMICategory } from '../utils/fitnessLogic';
import { useNavigate } from 'react-router-dom';
import { Target, Weight, Activity, Zap, ArrowRight, CheckCircle2, Apple, User, Trophy, Flame } from 'lucide-react';
import { motion as Motion } from 'framer-motion';

export default function Dashboard() {
    const { profile, loading } = useProfile();
    const navigate = useNavigate();

    if (loading) return <div className="flex items-center justify-center h-[50vh]">Loading Dashboard...</div>;

    if (!profile || !profile.height || !profile.weight) {
        return (
            <Motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card text-center py-12"
            >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                    <User size={32} />
                </div>
                <h2 className="mb-2">Set Up Your Profile</h2>
                <p className="text-text-muted mb-6 max-w-sm mx-auto">
                    We need your metrics to generate personalized fitness and nutrition plans.
                </p>
                <button onClick={() => navigate('/profile')} className="btn-primary">
                    Complete Profile
                </button>
            </Motion.div>
        );
    }

    const bmi = calculateBMI(profile.weight, profile.height);
    const bmiCategory = getBMICategory(bmi);

    const stats = [
        { label: 'Fitness Goal', value: profile.goal, icon: Target, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Current BMI', value: `${bmi} (${bmiCategory})`, icon: Activity, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        { label: 'Activity Level', value: profile.activityLevel, icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        { label: 'Current Weight', value: `${profile.weight} kg`, icon: Weight, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5,
                ease: [0.23, 1, 0.32, 1]
            }
        }
    };

    return (
        <Motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-8 pb-10"
        >
            <Motion.div variants={itemVariants}>
                <h1 className="flex items-center gap-2">
                    Welcome back, {profile.name || 'Athlete'} <span className="animate-bounce-slow">👋</span>
                </h1>
                <p className="text-text-muted mt-1">Your personalized fitness journey starts here.</p>
            </Motion.div>

            <Motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                    <Motion.div
                        key={idx}
                        variants={itemVariants}
                        whileHover={{ y: -5 }}
                        className="card flex items-start gap-4 hover:glow-primary"
                    >
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">{stat.label}</p>
                            <p className="text-lg font-bold text-text-main mt-0.5">{stat.value}</p>
                        </div>
                    </Motion.div>
                ))}
            </Motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Motion.div variants={itemVariants} className="card relative overflow-hidden group flex flex-col justify-between">
                    <div className="absolute top-0 right-0 p-8 text-primary opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-700">
                        <Trophy size={120} />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                <Flame size={20} />
                            </div>
                            <h2 className="text-xl">AI Workout Plan</h2>
                        </div>
                        <p className="text-text-muted mb-6">
                            Generate a custom training program tailored to your fitness goal and current metrics.
                        </p>
                        <div className="space-y-3 mb-8">
                            {['Home or Gym routines', 'Customized volume', 'Exercise guidance'].map((item, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm text-text-muted">
                                    <CheckCircle2 size={16} className="text-success" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button onClick={() => navigate('/workout')} className="btn-primary w-full flex items-center justify-center gap-2">
                        Generate Workout Plan <ArrowRight size={18} />
                    </button>
                </Motion.div>

                <Motion.div variants={itemVariants} className="card relative overflow-hidden group flex flex-col justify-between">
                    <div className="absolute top-0 right-0 p-8 text-emerald-500 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-all duration-700">
                        <Apple size={120} />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <Activity size={20} />
                            </div>
                            <h2 className="text-xl">AI Nutrition Strategy</h2>
                        </div>
                        <p className="text-text-muted mb-6">
                            Get precise calorie and macro targets designed for {profile.goal.toLowerCase()}.
                        </p>
                        <div className="space-y-3 mb-8">
                            {['Calorie deficit/surplus', 'Macro breakdowns', 'Nutrition tips'].map((item, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm text-text-muted">
                                    <CheckCircle2 size={16} className="text-success" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button onClick={() => navigate('/nutrition')} className="btn-secondary w-full flex items-center justify-center gap-2">
                        View Nutrition Plan <ArrowRight size={18} />
                    </button>
                </Motion.div>
            </div>
        </Motion.div>
    );
}
