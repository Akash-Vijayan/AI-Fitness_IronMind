import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { Activity, LayoutDashboard, Dumbbell, Apple, LineChart, User as UserIcon, LogOut, Sun, Moon, ShieldCheck } from 'lucide-react';

export default function Navbar() {
    const { currentUser, logout, isAdmin } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    if (!currentUser) return null;

    const links = isAdmin
        ? [{ to: '/admin', icon: ShieldCheck, label: 'Admin' }]
        : [
            { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
            { to: '/workout', icon: Dumbbell, label: 'Workout' },
            { to: '/nutrition', icon: Apple, label: 'Nutrition' },
            { to: '/progress', icon: LineChart, label: 'Progress' },
            { to: '/profile', icon: UserIcon, label: 'Profile' },
        ];

    return (
        <nav className="fixed top-0 left-0 right-0 h-16 glass border-b border-border z-50">
            <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                        <Activity size={24} />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-text-main">Iron-Mind</span>
                </div>

                <div className="hidden md:flex items-center gap-8 h-full">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => `nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`}
                        >
                            <link.icon size={18} />
                            <span>{link.label}</span>
                        </NavLink>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 w-10 h-10 flex items-center justify-center rounded-xl bg-section border border-border text-text-muted hover:text-primary transition-all active:scale-95 hover:shadow-md"
                        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                    >
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Welcome</span>
                        <span className="text-sm font-semibold text-text-main truncate max-w-[150px]">
                            {currentUser.displayName || currentUser.email}
                        </span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-text-muted hover:text-red-500 transition-colors"
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </nav>
    );
}
