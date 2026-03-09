import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, Lock, Mail, User } from 'lucide-react';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').toLowerCase();

export default function AdminSignup() {
    const { signup, logout, currentUser, isAdmin, authLoading } = useAuth();
    const [name, setName] = useState('Admin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (authLoading) return;
        if (currentUser && isAdmin) {
            navigate('/admin', { replace: true });
            return;
        }
        if (currentUser && !isAdmin) {
            logout();
            setError('This account is not an admin.');
        }
    }, [authLoading, currentUser, isAdmin, logout, navigate]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!ADMIN_EMAIL) {
            setError('VITE_ADMIN_EMAIL is not configured.');
            return;
        }

        if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
            setError('Use the configured admin email for admin signup.');
            return;
        }

        try {
            setLoading(true);
            await signup(email, password, name || 'Admin');
            navigate('/admin');
        } catch (err) {
            setError(`Admin signup failed: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-section flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-card-bg rounded-2xl shadow-soft border border-border p-8">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary/20">
                        <ShieldCheck size={28} />
                    </div>
                    <h1 className="text-2xl font-bold text-text-main">Admin Sign Up</h1>
                    <p className="text-text-muted mt-1">Create admin account with admin email only.</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-600 px-4 py-3 rounded-xl text-sm mb-6">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="text"
                                required
                                placeholder="Admin"
                                className="w-full pl-10 pr-4 py-3 bg-section border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-text-main"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1">Admin Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="email"
                                required
                                placeholder="admin@example.com"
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

                    <button type="submit" disabled={loading} className="w-full btn-primary mt-4">
                        {loading ? 'Creating...' : 'Create Admin Account'}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-border text-center space-y-2">
                    <Link to="/admin-login" className="block text-primary font-semibold hover:underline text-sm">
                        Already admin? Sign in
                    </Link>
                    <Link to="/login" className="block text-text-muted text-sm hover:text-text-main transition-colors">
                        Back to User Login
                    </Link>
                </div>
            </div>
        </div>
    );
}

