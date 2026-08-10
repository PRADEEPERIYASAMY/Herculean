import React, { useState, useEffect } from 'react';
import { createIngredient } from '../utils/nutritionHelpers';
import { DollarSign, Scale } from 'lucide-react';

export default function VitalityEditor({ initialData, onChange }) {
    const [data, setData] = useState(createIngredient(initialData || {}));

    useEffect(() => {
        if (initialData) {
            setData(createIngredient(initialData));
        }
    }, [initialData]);

    const handleChange = (path, value) => {
        const newData = { ...data };
        let current = newData;
        for (let i = 0; i < path.length - 1; i++) {
            current = current[path[i]];
        }
        
        const lastKey = path[path.length - 1];
        if (typeof current[lastKey] === 'number') {
            current[lastKey] = parseFloat(value) || 0;
        } else {
            current[lastKey] = value;
        }
        
        setData(newData);
        if (onChange) onChange(newData);
    };

    return (
        <div className="w-full max-w-lg mx-auto pb-4">
            
            {/* Identity Group */}
            <div className="mb-8 mt-2">
                <h4 className="text-[12px] font-bold text-zinc-500 uppercase tracking-widest mb-3 ml-4">Edit Ingredient</h4>
                <div className="bg-zinc-50 dark:bg-[#1c1c1e] rounded-2xl overflow-hidden shadow-sm border border-zinc-200/50 dark:border-white/5">
                    {/* Name */}
                    <div className="flex items-center px-5 py-4 border-b border-zinc-200/50 dark:border-white/5 bg-white dark:bg-[#1c1c1e]">
                        <label className="w-1/3 text-[15px] text-zinc-900 dark:text-white font-medium">Name</label>
                        <input
                            type="text"
                            value={data.identity?.name || ''}
                            onChange={e => handleChange(['identity', 'name'], e.target.value)}
                            className="flex-1 text-right bg-transparent text-[15px] text-zinc-500 dark:text-zinc-400 focus:text-zinc-900 dark:focus:text-white outline-none"
                            placeholder="e.g. Whey Protein"
                        />
                    </div>
                    {/* Food Group (Disabled) */}
                    <div className="flex items-center px-5 py-4 border-b border-zinc-200/50 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900">
                        <label className="w-1/3 text-[15px] text-zinc-400 dark:text-zinc-600 font-medium">Category</label>
                        <div className="flex-1 text-right text-[15px] text-zinc-400 dark:text-zinc-600 cursor-not-allowed">
                            {data.identity?.food_group || 'Unknown'}
                        </div>
                    </div>
                    {/* Serving Amount (Disabled) */}
                    <div className="flex items-center px-5 py-4 border-b border-zinc-200/50 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900">
                        <label className="w-1/2 text-[15px] text-zinc-400 dark:text-zinc-600 font-medium">Serving Amount</label>
                        <div className="flex-1 text-right text-[15px] text-zinc-400 dark:text-zinc-600 cursor-not-allowed">
                            {data.servingSize?.amount || 0}
                        </div>
                    </div>
                    {/* Unit (Disabled) */}
                    <div className="flex items-center px-5 py-4 bg-zinc-50 dark:bg-zinc-900">
                        <label className="w-1/2 text-[15px] text-zinc-400 dark:text-zinc-600 font-medium">Serving Unit</label>
                        <div className="flex-1 text-right text-[15px] text-zinc-400 dark:text-zinc-600 cursor-not-allowed">
                            {data.servingSize?.unit || 'g'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Financials Group */}
            <div className="mb-2">
                <h4 className="text-[12px] font-bold text-zinc-500 uppercase tracking-widest mb-3 ml-4">Cost & Weight</h4>
                <div className="bg-zinc-50 dark:bg-[#1c1c1e] rounded-2xl overflow-hidden shadow-sm border border-zinc-200/50 dark:border-white/5">
                    {/* Price */}
                    <div className="flex items-center px-5 py-4 border-b border-zinc-200/50 dark:border-white/5 bg-white dark:bg-[#1c1c1e]">
                        <label className="w-1/2 text-[15px] text-zinc-900 dark:text-white font-medium flex items-center gap-2">
                            <DollarSign size={18} className="text-emerald-500" /> Price Paid
                        </label>
                        <div className="flex-1 flex items-center justify-end gap-1">
                            <span className="text-zinc-400 dark:text-zinc-500">$</span>
                            <input
                                type="number"
                                value={data.financials?.price || ''}
                                onChange={e => handleChange(['financials', 'price'], e.target.value)}
                                className="w-24 text-right bg-transparent text-[15px] text-zinc-500 dark:text-zinc-400 focus:text-zinc-900 dark:focus:text-white outline-none"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    {/* Weight */}
                    <div className="flex items-center px-5 py-4 bg-white dark:bg-[#1c1c1e]">
                        <label className="w-1/2 text-[15px] text-zinc-900 dark:text-white font-medium flex items-center gap-2">
                            <Scale size={18} className="text-zinc-400" /> Total Weight (g)
                        </label>
                        <input
                            type="number"
                            value={data.financials?.weight || ''}
                            onChange={e => handleChange(['financials', 'weight'], e.target.value)}
                            className="flex-1 text-right bg-transparent text-[15px] text-zinc-500 dark:text-zinc-400 focus:text-zinc-900 dark:focus:text-white outline-none"
                            placeholder="100"
                        />
                    </div>
                </div>
                <p className="text-[12px] text-zinc-500 mt-4 ml-4">
                    Enter the total price paid and total package weight. The system automatically calculates your cost per 100g.
                </p>
            </div>
            
        </div>
    );
}
