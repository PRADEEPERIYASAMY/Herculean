import React from 'react';
import { ChevronDown, ArrowDownNarrowWide, ArrowUpNarrowWide } from 'lucide-react';
import { SORT_OPTIONS, groupedOptions } from '../utils/sortUtils';

export default function SortDropdown({ sortBy, setSortBy, sortDirection, setSortDirection, isDropdownOpen, setIsDropdownOpen }) {
    return (
        <div className="flex items-center bg-zinc-100 dark:bg-zinc-800/50 rounded-full p-1 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50 w-full sm:w-auto z-10 relative">
            <div className="relative flex items-center flex-1 sm:flex-none">
                <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="bg-transparent pl-4 pr-8 py-1.5 outline-none text-zinc-700 dark:text-zinc-300 font-medium text-sm cursor-pointer w-full text-left min-w-[140px]"
                >
                    {sortBy ? SORT_OPTIONS.find(o => o.value === sortBy)?.label || 'Sort By' : 'Sort by: None'}
                </button>
                <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} size={16} />
                
                {isDropdownOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)}></div>
                        <div className="absolute top-full right-0 sm:left-0 mt-3 w-64 max-h-[60vh] overflow-y-auto bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 dark:border-white/10 z-50 custom-scrollbar p-2">
                            <button 
                                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${!sortBy ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}
                                onClick={() => { setSortBy(''); setIsDropdownOpen(false); }}
                            >
                                None
                            </button>
                            {Object.entries(groupedOptions).map(([group, options]) => (
                                <div key={group} className="mt-2">
                                    <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                                        {group}
                                    </div>
                                    {options.map(opt => (
                                        <button
                                            key={opt.value}
                                            onClick={() => { setSortBy(opt.value); setIsDropdownOpen(false); }}
                                            className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${sortBy === opt.value ? 'bg-zinc-100 dark:bg-[#2c2c2e] text-zinc-900 dark:text-white' : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-[#2c2c2e]/50'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
            {sortBy && (
                <div className="flex items-center ml-1 bg-white dark:bg-zinc-900 rounded-full shadow-sm p-0.5">
                    <button
                        onClick={() => setSortDirection('desc')}
                        className={`p-1.5 rounded-full transition-all ${sortDirection === 'desc' ? 'bg-zinc-900 text-white dark:bg-zinc-700' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                        title="Highest First"
                    >
                        <ArrowDownNarrowWide size={14} />
                    </button>
                    <button
                        onClick={() => setSortDirection('asc')}
                        className={`p-1.5 rounded-full transition-all ${sortDirection === 'asc' ? 'bg-zinc-900 text-white dark:bg-zinc-700' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                        title="Lowest First"
                    >
                        <ArrowUpNarrowWide size={14} />
                    </button>
                </div>
            )}
        </div>
    );
}
