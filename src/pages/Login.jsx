import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Activity, Lock, Mail, User } from 'lucide-react';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, signup } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        try {
            setError("");
            setLoading(true);
            if (isLogin) {
                await login(email, password);
            } else {
                await signup(email, password, name);
            }
            const target = email.trim().toLowerCase() === ADMIN_EMAIL ? "/admin" : "/";
            navigate(target);
        } catch (err) {
            setError("Failed to " + (isLogin ? "login" : "sign up") + ": " + err.message);
        }
        setLoading(false);
    }

    return (
        <div className="min-h-screen bg-section flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-card-bg rounded-2xl shadow-soft border border-border p-8">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/20">
                        <Activity size={28} />
                    </div>
                    <h1 className="text-2xl font-bold text-text-main">Iron-Mind</h1>
                    <p className="text-text-muted mt-1">
                        {isLogin ? 'Welcome back to your fitness journey' : 'Create your personalized fitness profile'}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-600 px-4 py-3 rounded-xl text-sm mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                                <input
                                    type="text"
                                    required
                                    placeholder="John Doe"
                                    className="w-full pl-10 pr-4 py-3 bg-section border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-text-main"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="email"
                                required
                                placeholder="email@example.com"
                                className="w-full pl-10 pr-4 py-3 bg-section border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-text-main"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 bg-section border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-text-main"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary mt-4"
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-border text-center">
                    <p className="text-text-muted text-sm">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="ml-2 text-primary font-semibold hover:underline"
                        >
                            {isLogin ? 'Create one now' : 'Log in here'}
                        </button>
                    </p>

                    <div className="mt-4">
                        <Link
                            to="/admin-login"
                            className="text-[11px] text-text-muted/60 hover:text-text-muted transition-colors"
                        >
                            Admin access
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
