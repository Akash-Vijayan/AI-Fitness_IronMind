import React, { useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useProgress } from '../hooks/useProgress';
import { calculateBMI } from '../utils/fitnessLogic';
import {
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Area, Line
} from 'recharts';
import {
    Plus, History, TrendingUp, Calendar, Weight, Activity, Edit3, Trash2
} from 'lucide-react';
import { motion as Motion, AnimatePresence } from 'framer-motion';

function normalizeDisplayNote(raw) {
    const text = String(raw || '').trim();
    if (!text) return '';

    const lines = text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    const deduped = lines.filter((line, idx) => line.toLowerCase() !== lines[idx - 1]?.toLowerCase()).join('\n');
    const half = Math.floor(deduped.length / 2);
    if (
        deduped.length % 2 === 0 &&
        deduped.slice(0, half).trim().toLowerCase() === deduped.slice(half).trim().toLowerCase()
    ) {
        return deduped.slice(0, half).trim();
    }
    return deduped;
}

function WeightTooltip({ active, payload, label }) {
    if (!active || !payload || payload.length === 0) return null;
    const firstWeight = payload.find((item) => item?.dataKey === 'weight') || payload[0];
    const value = firstWeight?.value;

    return (
        <div
            style={{
                backgroundColor: 'var(--color-card-bg)',
                borderRadius: '16px',
                border: '1px solid var(--color-border)',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                padding: '12px',
            }}
        >
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '4px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
            <p style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>Weight : {value} kg</p>
        </div>
    );
}

export default function Progress() {
    const { profile } = useProfile();
    const { entries, loading, addEntry } = useProgress();
    const [newWeight, setNewWeight] = useState('');
    const [newNote, setNewNote] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newWeight) return;
        setSaving(true);
        try {
            await addEntry(newWeight, newNote);
            setNewWeight('');
            setNewNote('');
        } catch (err) {
            console.error(err);
        }
        setSaving(false);
    };

    const chartData = [...entries]
        .map((e) => ({
            name: e.dateLabel,
            weight: Number(e.weight),
            timestamp: new Date(e.date).getTime()
        }))
        .sort((a, b) => a.timestamp - b.timestamp);

    const currentBmi = profile ? calculateBMI(profile.weight, profile.height) : 0;

    // Progress Logic: Comparison
    const lastEntry = entries[0];
    const prevEntry = entries[1];
    const weightDiff = lastEntry && prevEntry ? (lastEntry.weight - prevEntry.weight).toFixed(1) : null;

    if (loading) return <div className="flex items-center justify-center h-[50vh]">Loading progress...</div>;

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
            <Motion.div variants={itemVariants}>
                <h1 className="text-gradient">Progress Tracker</h1>
                <p className="text-text-muted mt-1">Monitor your weight and BMI trends over time.</p>
            </Motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Stats & Log */}
                <div className="lg:col-span-4 space-y-6">
                    <Motion.div variants={itemVariants} className="card hover:glow-primary transition-shadow">
                        <h2 className="text-lg mb-4 flex items-center gap-2">
                            <TrendingUp size={20} className="text-primary" />
                            Current Stats
                        </h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-section rounded-2xl border border-border/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-500/10 text-blue-600 rounded-xl flex items-center justify-center">
                                        <Weight size={20} />
                                    </div>
                                    <span className="text-sm font-semibold">Last Weight</span>
                                </div>
                                <span className="font-bold text-text-main text-lg">{lastEntry ? `${lastEntry.weight} kg` : 'N/A'}</span>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-section rounded-2xl border border-border/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-500/10 text-indigo-600 rounded-xl flex items-center justify-center">
                                        <Activity size={20} />
                                    </div>
                                    <span className="text-sm font-semibold">Current BMI</span>
                                </div>
                                <span className="font-bold text-text-main text-lg">{currentBmi}</span>
                            </div>

                            <div className="pt-2">
                                <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] mb-2">
                                    <span>Goal Progress</span>
                                    <span>75%</span>
                                </div>
                                <div className="h-3 w-full bg-section rounded-full overflow-hidden border border-border/30">
                                    <Motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: "75%" }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </Motion.div>

                    <Motion.div variants={itemVariants} className="card">
                        <h2 className="text-lg mb-4 flex items-center gap-2">
                            <Plus size={20} className="text-primary" />
                            Log Daily Entry
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Weight (kg)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    required
                                    placeholder="70.5"
                                    className="w-full px-4 py-3.5 bg-section border border-border rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-medium text-text-main"
                                    value={newWeight}
                                    onChange={(e) => setNewWeight(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1.5 ml-1">Notes (Optional)</label>
                                <textarea
                                    placeholder="Morning weigh-in..."
                                    rows="2"
                                    className="w-full px-4 py-3.5 bg-section border border-border rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm text-text-main resize-none"
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                ></textarea>
                            </div>
                            <button disabled={saving} className="w-full btn-primary py-4 flex items-center justify-center gap-2 group">
                                {saving ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Plus size={18} className="group-hover:rotate-90 transition-transform" />
                                )}
                                {saving ? 'Recording...' : 'Add Log Entry'}
                            </button>
                        </form>
                    </Motion.div>
                </div>

                {/* Right Column: Chart & History */}
                <div className="lg:col-span-8 space-y-6">
                    <Motion.div variants={itemVariants} className="card h-[420px] flex flex-col group hover:glow-primary transition-shadow">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-lg text-text-main flex items-center gap-2">
                                <Activity size={20} className="text-primary" />
                                Weight Trends
                            </h2>
                            <Motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className={`flex items-center gap-2 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider ${weightDiff && Number(weightDiff) < 0 ? 'text-emerald-500 bg-emerald-500/10' :
                                        weightDiff && Number(weightDiff) > 0 ? 'text-rose-500 bg-rose-500/10' :
                                            'text-text-muted bg-section'
                                    }`}>
                                <TrendingUp size={14} className={weightDiff && Number(weightDiff) > 0 ? 'rotate-180' : ''} />
                                {weightDiff ? `${Math.abs(Number(weightDiff))} kg change` : 'Trend stable'}
                            </Motion.div>
                        </div>

                        <div className="flex-1 w-full -ml-4">
                            {entries.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData} margin={{ top: 16, right: 12, left: 8, bottom: 8 }}>
                                        <defs>
                                            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="var(--color-primary-light)" stopOpacity={0.42} />
                                                <stop offset="75%" stopColor="var(--color-primary)" stopOpacity={0.08} />
                                                <stop offset="100%" stopColor="var(--color-primary-dark)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="var(--color-border)" opacity={0.22} />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'var(--color-text-muted)', fontSize: 11, fontWeight: 600 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'var(--color-text-muted)', fontSize: 11, fontWeight: 600 }}
                                            domain={['dataMin - 1', 'dataMax + 1']}
                                            tickFormatter={(v) => `${v}kg`}
                                            dx={-4}
                                        />
                                        <Tooltip content={<WeightTooltip />} />
                                        <Area
                                            type="monotone"
                                            dataKey="weight"
                                            fillOpacity={1}
                                            fill="url(#colorWeight)"
                                            stroke="none"
                                            isAnimationActive={false}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="weight"
                                            stroke="var(--color-primary-light)"
                                            strokeWidth={3.5}
                                            dot={{ r: 4.5, fill: 'var(--color-primary-light)', stroke: 'var(--color-card-bg)', strokeWidth: 2 }}
                                            activeDot={{ r: 7, fill: 'var(--color-primary)', stroke: 'var(--color-card-bg)', strokeWidth: 2 }}
                                            animationDuration={1200}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-text-muted">
                                    <Calendar size={48} className="opacity-10 mb-4 animate-pulse" />
                                    <p className="italic text-sm">No entries yet. Start logging to see your trend.</p>
                                </div>
                            )}
                        </div>
                    </Motion.div>

                    <Motion.div variants={itemVariants} className="card">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-lg flex items-center gap-2">
                                <History size={20} className="text-primary" />
                                Progress History
                            </h2>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{entries.length} Entries Total</p>
                        </div>
                        <div className="space-y-3">
                            <AnimatePresence mode="popLayout">
                                {entries.length > 0 ? entries.map((entry, idx) => (
                                    <Motion.div
                                        key={entry.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="flex items-center justify-between p-4 bg-section/50 border border-border/50 rounded-2xl hover:bg-section hover:border-primary/20 hover:shadow-sm transition-all group"
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className="w-10 h-10 bg-card-bg border border-border/50 rounded-xl flex items-center justify-center font-bold text-primary group-hover:scale-110 transition-transform">
                                                {entry.weight}
                                            </div>
                                            <div className="text-left">
                                                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{entry.dateLabel}</p>
                                                <p className="text-sm text-text-main font-medium mt-0.5 max-w-[200px] sm:max-w-[400px] truncate">
                                                    {normalizeDisplayNote(entry.notes) || <span className="opacity-30 italic font-normal text-xs">No notes provided</span>}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2 text-text-muted hover:text-primary hover:bg-primary/5 rounded-lg transition-colors">
                                                <Edit3 size={16} />
                                            </button>
                                            <button className="p-2 text-text-muted hover:text-rose-500 hover:bg-rose-500/5 rounded-lg transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </Motion.div>
                                )) : (
                                    <p className="text-center text-text-muted text-sm py-8 italic border border-dashed border-border rounded-2xl">History is empty.</p>
                                )}
                            </AnimatePresence>
                        </div>
                    </Motion.div>
                </div>
            </div>
        </Motion.div>
    );
}
