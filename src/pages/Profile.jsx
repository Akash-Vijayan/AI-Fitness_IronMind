import React, { useMemo, useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { User, Calendar, Ruler, Weight, Target, Zap, Waves, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';

function initialFormData(profile) {
    return {
        name: profile?.name || '',
        age: profile?.age || '',
        gender: profile?.gender || 'Male',
        height: profile?.height || '',
        weight: profile?.weight || '',
        goal: profile?.goal || 'Maintain',
        activityLevel: profile?.activityLevel || 'Moderate',
    };
}

function InputField({ label, name, type, icon: Icon, placeholder, options, itemVariants, formData, setFormData }) {
    return (
        <Motion.div variants={itemVariants} className="space-y-1.5 group">
            <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1 group-hover:text-primary transition-colors">{label}</label>
            <div className="relative">
                {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-hover:text-primary transition-colors" size={18} />}
                {options ? (
                    <select
                        name={name}
                        value={formData[name]}
                        onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                        className={`w-full ${Icon ? 'pl-11' : 'px-4'} pr-10 py-3.5 bg-section border border-border rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all appearance-none cursor-pointer text-text-main font-medium`}
                    >
                        {options.map((opt) => <option key={opt} value={opt} className="bg-card-bg">{opt}</option>)}
                    </select>
                ) : (
                    <input
                        type={type}
                        name={name}
                        value={formData[name]}
                        required
                        onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                        placeholder={placeholder}
                        className={`w-full ${Icon ? 'pl-11' : 'px-4'} pr-4 py-3.5 bg-section border border-border rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-text-main font-medium`}
                    />
                )}
                {options && <Waves className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none opacity-50" size={16} />}
            </div>
        </Motion.div>
    );
}

export default function Profile() {
    const { profile, saveProfile, loading } = useProfile();
    const baseFormData = useMemo(() => initialFormData(profile), [profile]);
    const [formData, setFormData] = useState(() => initialFormData(profile));
    const [isDirty, setIsDirty] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);
    const currentFormData = isDirty ? formData : baseFormData;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await saveProfile(currentFormData);
            setIsDirty(false);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
        } catch {
            setMessage({ type: 'error', text: 'Error saving profile.' });
        }
        setSaving(false);
        setTimeout(() => setMessage(null), 3000);
    };

    if (loading) return <div className="flex items-center justify-center h-[50vh]">Loading profile...</div>;

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
        }
    };

    const itemVariants = {
        hidden: { y: 15, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
        }
    };

    return (
        <Motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="max-w-2xl mx-auto pb-10"
        >
            <Motion.div variants={itemVariants} className="text-center mb-10">
                <h1 className="text-gradient">Personal Profile</h1>
                <p className="text-text-muted mt-2">Fine-tune your metrics for precision-based AI recommendations.</p>
            </Motion.div>

            <Motion.div variants={itemVariants} className="card relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 text-primary opacity-[0.03] pointer-events-none">
                    <User size={200} />
                </div>

                <AnimatePresence mode="wait">
                    {message && (
                        <Motion.div
                            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                            className={`p-4 rounded-2xl text-sm border flex items-center gap-3 ${message.type === 'success'
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                                    : 'bg-rose-500/10 border-rose-500/20 text-rose-600'
                                }`}
                        >
                            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            <span className="font-medium">{message.text}</span>
                        </Motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <InputField label="Full Name" name="name" type="text" icon={User} placeholder="John Doe" itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />
                    </div>

                    <InputField label="Age" name="age" type="number" icon={Calendar} placeholder="25" itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />

                    <InputField label="Gender" name="gender" icon={Waves} options={['Male', 'Female']} itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />

                    <InputField label="Height (cm)" name="height" type="number" icon={Ruler} placeholder="175" itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />

                    <InputField label="Weight (kg)" name="weight" type="number" icon={Weight} placeholder="70" itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />

                    <InputField label="Fitness Goal" name="goal" icon={Target} options={['Lose Fat', 'Gain Muscle', 'Maintain']} itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />

                    <InputField label="Activity Level" name="activityLevel" icon={Zap} options={['Low', 'Moderate', 'Active']} itemVariants={itemVariants} formData={currentFormData} setFormData={(next) => { setFormData(next); setIsDirty(true); }} />

                    <Motion.div variants={itemVariants} className="md:col-span-2 pt-6">
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full btn-primary py-4 flex items-center justify-center gap-2 group"
                        >
                            {saving ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />
                            )}
                            {saving ? 'Synchronizing...' : 'Update Health Profile'}
                        </button>
                    </Motion.div>
                </form>
            </Motion.div>

            <Motion.div variants={itemVariants} className="mt-8 p-6 bg-primary/5 border border-primary/10 rounded-2xl text-center">
                <p className="text-sm text-text-muted italic leading-relaxed">
                    "Your metrics are the foundation of your AI strategy. Keep them updated weekly for the most accurate results."
                </p>
            </Motion.div>
        </Motion.div>
    );
}
