import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';

export default function SearchSelect({ 
    options = [], 
    onSelect, 
    placeholder = "Select an item...", 
    emptyText = "No items found.",
    searchable = true,
    value = ""
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredOptions = options.filter(opt => 
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelect = (option) => {
        onSelect(option.value);
        setIsOpen(false);
        setSearchQuery("");
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200/50 dark:border-zinc-700/50 bg-black/5 dark:bg-black/20 font-medium text-sm text-zinc-700 dark:text-zinc-300 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none transition-all cursor-pointer"
            >
                <span className="text-zinc-500 truncate">{value ? (options.find(o => o.value === value)?.label || placeholder) : placeholder}</span>
                <ChevronDown size={20} className={`text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 z-[200] bg-white/90 dark:bg-[#1c1c1e]/95 backdrop-blur-3xl rounded-2xl shadow-2xl border border-zinc-200/50 dark:border-white/10 overflow-hidden">
                    {searchable && (
                        <div className="p-3 border-b border-zinc-100 dark:border-zinc-800/60 bg-white/50 dark:bg-black/10">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 border-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none text-sm text-zinc-900 dark:text-white transition-all placeholder:text-zinc-500"
                                    autoFocus
                                />
                            </div>
                        </div>
                    )}
                    
                    <div className="max-h-48 overflow-y-auto p-2 custom-scrollbar">
                        {filteredOptions.length > 0 ? (
                            <div className="space-y-1">
                                {filteredOptions.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => handleSelect(opt)}
                                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 group"
                                    >
                                        {opt.icon && <span className="text-lg opacity-80 group-hover:opacity-100">{opt.icon}</span>}
                                        <span className="font-medium text-sm text-zinc-700 dark:text-zinc-200 text-sm truncate">
                                            {opt.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="py-8 text-center text-sm text-zinc-500">
                                {emptyText}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
