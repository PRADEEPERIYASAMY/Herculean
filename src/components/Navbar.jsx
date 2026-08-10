import React from 'react';
import { Sun, Moon, UserCircle, LogOut, Lock } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
    const { theme, toggleTheme } = useTheme();
    const { currentUser, logout } = useAuth();
    const { profile } = useUser();
    const navigate = useNavigate();
    const location = useLocation();

    const isInitialized = !!profile;

    const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-gray-200 dark:border-zinc-800 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <div
                        onClick={() => navigate('/')}
                        className="flex-shrink-0 cursor-pointer flex items-center gap-2"
                    >
                        <div className="w-8 h-8 bg-zinc-900 dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-zinc-900 font-bold">
                            H
                        </div>
                        <span className="font-bold text-xl tracking-tight text-zinc-900 dark:text-white">
                            Herculean
                        </span>
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-4">

                        {/* Theme Toggle Button Removed - Enforced Dark Mode */}

                        {/* Auth State */}
                        {currentUser ? (
                            <div className="flex items-center gap-6">
                                {/* Segmented Navigation Menu */}
                                <div className="hidden md:flex items-center gap-1 bg-zinc-100/50 dark:bg-zinc-800/50 p-1.5 rounded-full border border-zinc-200/50 dark:border-zinc-700/50">
                                    {!isInitialized ? (
                                        <>
                                            <div className="relative group">
                                                <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold text-zinc-500/50 cursor-not-allowed">
                                                    Ingredients <Lock size={12} />
                                                </button>
                                                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 hidden group-hover:block w-max bg-zinc-800 text-white text-[11px] px-3 py-1.5 rounded-lg shadow-lg pointer-events-none z-50 border border-white/10">
                                                    Initialize profile first
                                                </div>
                                            </div>
                                            <div className="relative group">
                                                <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold text-zinc-500/50 cursor-not-allowed">
                                                    Recipes <Lock size={12} />
                                                </button>
                                                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 hidden group-hover:block w-max bg-zinc-800 text-white text-[11px] px-3 py-1.5 rounded-lg shadow-lg pointer-events-none z-50 border border-white/10">
                                                    Initialize profile first
                                                </div>
                                            </div>
                                            <div className="relative group">
                                                <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold text-zinc-500/50 cursor-not-allowed">
                                                    Day Plans <Lock size={12} />
                                                </button>
                                                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 hidden group-hover:block w-max bg-zinc-800 text-white text-[11px] px-3 py-1.5 rounded-lg shadow-lg pointer-events-none z-50 border border-white/10">
                                                    Initialize profile first
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => navigate('/ingredients')}
                                                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-300 ${isActive('/ingredients') ? 'bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                                            >
                                                Ingredients
                                            </button>
                                            <button
                                                onClick={() => navigate('/foods')}
                                                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-300 ${isActive('/foods') ? 'bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                                            >
                                                Recipes
                                            </button>
                                            <button
                                                onClick={() => navigate('/plans')}
                                                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-300 ${isActive('/plans') ? 'bg-white dark:bg-zinc-900 shadow-sm text-zinc-900 dark:text-white' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'}`}
                                            >
                                                Day Plans
                                            </button>
                                        </>
                                    )}
                                </div>
                                
                                {/* Logout Action */}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 text-zinc-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-300"
                                    title="Sign Out"
                                >
                                    <LogOut size={14} />
                                    <span className="hidden sm:inline">Sign Out</span>
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => navigate('/login')}
                                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50 text-zinc-900 dark:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 transition-all duration-300 shadow-sm"
                            >
                                <UserCircle size={14} />
                                <span>Sign In</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

