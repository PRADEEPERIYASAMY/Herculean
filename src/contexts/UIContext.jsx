/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { createPortal } from 'react-dom';

const UIContext = createContext();

export function useUI() {
    return useContext(UIContext);
}

export function UIProvider({ children }) {
    // --- Toast State ---
    const [toasts, setToasts] = useState([]);
    const toastIdCounter = useRef(0);

    // --- Dialog State ---
    const [dialog, setDialog] = useState(null);

    // --- Toast Methods ---
    const toast = useCallback((message, type = 'info', duration = 3000) => {
        const id = ++toastIdCounter.current;
        setToasts((prev) => [...prev, { id, message, type }]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
    }, []);

    const success = useCallback((msg) => toast(msg, 'success'), [toast]);
    const error = useCallback((msg) => toast(msg, 'error'), [toast]);
    const info = useCallback((msg) => toast(msg, 'info'), [toast]);
    const warning = useCallback((msg) => toast(msg, 'warning'), [toast]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    // --- Dialog Methods ---
    const confirm = useCallback((title, message, confirmText = 'Confirm', cancelText = 'Cancel', isDestructive = false) => {
        return new Promise((resolve) => {
            setDialog({
                title,
                message,
                confirmText,
                cancelText,
                isDestructive,
                type: 'confirm',
                onConfirm: () => {
                    setDialog(null);
                    resolve(true);
                },
                onCancel: () => {
                    setDialog(null);
                    resolve(false);
                }
            });
        });
    }, []);

    const alert = useCallback((title, message, buttonText = 'OK') => {
        return new Promise((resolve) => {
            setDialog({
                title,
                message,
                confirmText: buttonText,
                type: 'alert',
                onConfirm: () => {
                    setDialog(null);
                    resolve(true);
                }
            });
        });
    }, []);

    const value = {
        toast,
        success,
        error,
        info,
        warning,
        confirm,
        alert
    };

    return (
        <UIContext.Provider value={value}>
            {children}
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            <DialogContainer dialog={dialog} />
        </UIContext.Provider>
    );
}

// --- Toast Component ---
function ToastContainer({ toasts, onRemove }) {
    if (typeof document === 'undefined') return null;

    return createPortal(
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none items-center w-full px-4">
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className="pointer-events-auto flex items-center gap-3 px-4 py-3 min-w-[280px] max-w-md bg-white/80 dark:bg-[#1c1c1f]/80 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-lg rounded-2xl animate-in fade-in slide-in-from-top-4 duration-300"
                >
                    {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                    {t.type === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
                    {t.type === 'info' && <Info className="w-5 h-5 text-blue-500" />}
                    {t.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                    
                    <p className="text-sm font-medium text-zinc-900 dark:text-white flex-1">{t.message}</p>
                    
                    <button onClick={() => onRemove(t.id)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>,
        document.body
    );
}

// --- Dialog Component ---
function DialogContainer({ dialog }) {
    if (typeof document === 'undefined' || !dialog) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800/50 w-full max-w-sm rounded-3xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                <div className="mb-6">
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{dialog.title}</h3>
                    {dialog.message && (
                        <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">{dialog.message}</p>
                    )}
                </div>
                
                <div className="flex items-center justify-end gap-3">
                    {dialog.type === 'confirm' && (
                        <button
                            onClick={dialog.onCancel}
                            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                            {dialog.cancelText}
                        </button>
                    )}
                    <button
                        onClick={dialog.onConfirm}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-white"
                    >
                        {dialog.confirmText}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
