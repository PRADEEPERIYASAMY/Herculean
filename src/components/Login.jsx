import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useUI } from '../contexts/UIContext';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const { error } = useUI();

    const handleLogin = async () => {
        try {
            await login();
            navigate('/profile');
        } catch (err) {
            console.error("Failed to log in", err);
            error(`Login Failed: ${err.message}`);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950 transition-colors duration-300 px-4">
            {/* Background Decor (optional gradient blobs) */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-zinc-200/20 dark:bg-zinc-800/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-zinc-300/20 dark:bg-zinc-700/20 rounded-full blur-3xl"></div>
            </div>

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-8 text-center">

                <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-2xl flex items-center justify-center mx-auto mb-6 transform rotate-3 hover:rotate-6 transition-transform">
                    <ShieldCheck size={32} />
                </div>

                <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
                    Identify Yourself
                </h2>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8">
                    Access your bio-metrics dashboard. <br />
                    New users will be automatically registered.
                </p>

                <button
                    onClick={handleLogin}
                    className="group w-full flex items-center justify-center gap-3 py-3.5 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-xl hover:bg-zinc-800 dark:hover:bg-gray-100 transition-all transform hover:scale-[1.02] shadow-lg"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            fill="currentColor"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="currentColor"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="currentColor"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                            fill="currentColor"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                    </svg>
                    Continue with Google
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity tranzinc-x-[-10px] group-hover:tranzinc-x-0" />
                </button>

                <p className="mt-8 text-xs text-zinc-400 dark:text-zinc-500">
                    By continuing, you acknowledge that this is an AI-assisted tool. <br />
                    Not medical advice.
                </p>
            </div>
        </div>
    );
}

