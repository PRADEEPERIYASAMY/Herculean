import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { useUI } from '../contexts/UIContext';
import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import { calculateTotals, normalizeIngredient } from '../utils/nutritionHelpers';
import BioTwinDashboard from '../components/BioTwinDashboard';
import VitalityCard from '../components/VitalityCard';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Calendar, CalendarRange, ChevronLeft, ChevronRight, X, ChevronDown } from 'lucide-react';
import SortDropdown from '../components/SortDropdown';
import SearchSelect from '../components/SearchSelect';
import { applySorting } from '../utils/sortUtils';

export default function DayPlans() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { profile } = useUser();
    const { error, success } = useUI();
    const [dayPlans, setDayPlans] = useState([]);
    
    const [availableFoods, setAvailableFoods] = useState([]); // Recipes
    const [availableIngredients, setAvailableIngredients] = useState([]); // Raw Ingredients

    const [isCreating, setIsCreating] = useState(false);

    // New Day Plan Form State
    const [planName, setPlanName] = useState('');
    const [selectedItems, setSelectedItems] = useState([]); // [{ itemId, name, quantity, itemData, type }]

    // Search, Sort & Pagination State
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('financials.price');
    const [sortDirection, setSortDirection] = useState('asc');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if (!currentUser) return;

        // Subscribe to Day Plans
        const qPlans = query(collection(db, 'dayPlans'), where('userId', '==', currentUser.uid));
        const unsubPlans = onSnapshot(qPlans, (snapshot) => {
            setDayPlans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        // Subscribe to Foods (Recipes)
        const qFoods = query(collection(db, 'foods'), where('userId', '==', currentUser.uid));
        const unsubFoods = onSnapshot(qFoods, (snapshot) => {
            setAvailableFoods(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        // Subscribe to Ingredients
        const qIng = query(collection(db, 'ingredients'), where('userId', '==', currentUser.uid));
        const unsubIng = onSnapshot(qIng, (snapshot) => {
            setAvailableIngredients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        return () => { unsubPlans(); unsubFoods(); unsubIng(); };
    }, [currentUser]);

    const addItemToPlan = (itemId, type) => {
        let itemData;

        if (type === 'food') {
            itemData = availableFoods.find(f => f.id === itemId);
        } else {
            itemData = availableIngredients.find(i => i.id === itemId);
        }

        if (!itemData) return;

        // For raw ingredients, default to 1 actual serving, not 1 arbitrary unit
        const defaultQty = type === 'ingredient'
            ? (itemData.servingSize?.amount || 100)
            : 1; // recipes use servings

        setSelectedItems([...selectedItems, {
            itemId,
            type,
            name: itemData.name || itemData.identity?.name || 'Unknown',
            quantity: defaultQty,
            itemData: itemData // Store full data for calculation
        }]);
    };

    const removeItem = (index) => {
        const newItems = [...selectedItems];
        newItems.splice(index, 1);
        setSelectedItems(newItems);
    };

    const updateQuantity = (index, qty) => {
        const newItems = [...selectedItems];
        newItems[index].quantity = parseFloat(qty) || 0;
        setSelectedItems(newItems);
    };

    // Calculate daily totals based on selected items
    const dailyTotals = calculateTotals(selectedItems.map(item => {
        const nutrition = item.itemData?.totalNutrition || item.itemData;
        const absoluteQuantity = (item.quantity || 1) * (nutrition.servingSize?.amount || 100);
        return {
            ingredient: nutrition,
            quantity: absoluteQuantity
        };
    }));

    if (dailyTotals) {
        dailyTotals.identity.name = "Projected Day Totals";
        dailyTotals.identity.food_group = "Day Plan";
        dailyTotals.servingSize = { amount: 1, unit: 'day' };
    }

    const handleSave = async () => {
        if (!planName || selectedItems.length === 0) return;
        try {
            await addDoc(collection(db, 'dayPlans'), {
                userId: currentUser.uid,
                name: planName,
                items: selectedItems.map(i => ({
                    itemId: i.itemId,
                    type: i.type,
                    name: i.name,
                    quantity: i.quantity,
                    foodData: i.itemData // Save a snapshot of the food data in the array
                })),
                totalNutrition: dailyTotals, // Save the calculated totals for list previews
                createdAt: new Date()
            });
            setIsCreating(false);
            setPlanName('');
            setSelectedItems([]);
            success('Day plan saved successfully');
        } catch (err) {
            console.error(err);
            error('Failed to save day plan');
        }
    };

    // Combined options for dropdown
    

    const filteredPlans = dayPlans.filter(p => {
        if (!searchQuery) return true;
        const name = (p.name || '').toLowerCase();
        return name.includes(searchQuery.toLowerCase());
    });
    
    const sortedPlans = applySorting(filteredPlans, sortBy, sortDirection);

    const ITEMS_PER_PAGE = 6;
    const totalPages = Math.ceil(sortedPlans.length / ITEMS_PER_PAGE);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, sortBy, sortDirection]);

    const paginatedPlans = sortedPlans.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col">
            <div className="sticky top-16 z-30 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-200/50 dark:border-white/5 py-4 px-4 sm:px-6 mb-4">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-zinc-800 dark:text-white flex items-center gap-3 shrink-0">
                        <Calendar className="w-8 h-8 text-emerald-500" /> Day Plans
                    </h1>
                    
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        {/* Search Input */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search day plans..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800/50 border border-transparent focus:bg-white dark:focus:bg-zinc-900 focus:border-zinc-300 dark:focus:border-zinc-700 outline-none text-zinc-900 dark:text-white transition-all shadow-sm"
                            />
                        </div>
                        
                        <SortDropdown 
                            sortBy={sortBy} 
                            setSortBy={setSortBy} 
                            sortDirection={sortDirection} 
                            setSortDirection={setSortDirection}
                            isDropdownOpen={isDropdownOpen}
                            setIsDropdownOpen={setIsDropdownOpen}
                        />

                        <button
                            onClick={() => setIsCreating(!isCreating)}
                            className="bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-900 px-5 py-2.5 rounded-full transition-all flex items-center gap-2 font-medium whitespace-nowrap"
                        >
                            {isCreating ? <><X size={18} /> Cancel</> : <><Plus size={18} /> Add New</>}
                        </button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 max-w-6xl flex-1 flex flex-col pb-4 pt-2">

            {isCreating && (
<div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-md animate-fadeIn overflow-y-auto">
    <div className="relative w-full max-w-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/20 dark:border-white/10 flex flex-col my-auto h-[80vh]">
        <div className="flex justify-between items-center p-6 border-b border-zinc-200/50 dark:border-white/5 bg-white/50 dark:bg-white/5">
            <h3 className="text-[17px] font-semibold text-zinc-900 dark:text-white tracking-tight">
                New Day Plan
            </h3>
            <button onClick={() => setIsCreating(false)} className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 p-2 rounded-full">
                <X size={18} strokeWidth={2.5} />
            </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">

                    <div className="mb-6">
                        <label className="block text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2 pl-1">Day Plan Name</label>
                        <input
                            type="text"
                            value={planName}
                            onChange={e => setPlanName(e.target.value)}
                            className="w-full p-4 rounded-2xl border border-zinc-200/50 dark:border-zinc-700/50 bg-black/5 dark:bg-black/20 text-lg font-medium dark:text-white focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                            placeholder="e.g. Heavy Leg Day, Rest & Recovery, Intermittent Fasting..."
                            autoFocus
                        />
                    </div>

                    <div className="mb-4">
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                            Plan Composition
                        </h3>

                        <div className="mb-4 relative">
                            <SearchSelect
                                placeholder="+ Add a recipe..."
                                emptyText="No recipes found."
                                options={availableFoods.map(food => ({
                                    value: `${food.id}|food`,
                                    label: food.name
                                }))}
                                onSelect={(value) => {
                                    if (value) {
                                        const [id, type] = value.split('|');
                                        addItemToPlan(id, type);
                                    }
                                }}
                            />
                        </div>

                        {selectedItems.length === 0 && (
                            <div className="text-center py-8 text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/20 text-sm">
                                Your day plan is empty.
                            </div>
                        )}

                        <div className="space-y-3">
                            {selectedItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-white dark:bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/60 shadow-sm transition-all hover:border-zinc-200 dark:hover:border-zinc-700 group">
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm text-zinc-900 dark:text-white truncate text-sm">
                                            {item.name}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg px-2 border border-transparent focus-within:border-zinc-300 dark:focus-within:border-zinc-600 transition-all">
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => updateQuantity(idx, e.target.value)}
                                                className="w-14 p-1 text-sm text-center font-bold bg-transparent dark:text-white outline-none"
                                                min="0.1"
                                                step="0.1"
                                            />
                                            <span className="text-zinc-500 text-sm pr-1">{item.type === 'ingredient' ? 'g' : 'Servings'}</span>
                                        </div>
                                        <button onClick={() => removeItem(idx)} className="text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 rounded-full transition-colors opacity-50 group-hover:opacity-100">
                                            <X size={16} strokeWidth={2.5} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={selectedItems.length === 0 || !planName}
                            className="w-full mt-8 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 py-4 rounded-2xl font-bold shadow-xl hover:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
                        >
                            Save Day Plan
                        </button>       
                    </div>
                        </div>
    </div>
</div>
)}

            {/* List Day Plans */}
            {dayPlans.length === 0 && !isCreating ? (
                <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                    <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50">
                        <CalendarRange className="w-8 h-8 text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">No Day Plans Yet</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto mb-8">
                        You haven't created any day plans. Start architecting your nutrition by creating your first plan.
                    </p>
                    <button 
                        onClick={() => setIsCreating(true)}
                        className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3 rounded-full font-semibold hover:scale-105 active:scale-95 transition-all shadow-sm"
                    >
                        <Plus size={18} />
                        Create First Plan
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 content-start">
                    {paginatedPlans.map(plan => {
                        // Normalize stored plan data for display in VitalityCard
                        const normalizedPlan = normalizeIngredient(plan.totalNutrition || {});
                        normalizedPlan.identity.name = plan.name;
                        normalizedPlan.identity.food_group = "Day Plan";
                        
                        return (
                            <div
                                key={plan.id}
                                onClick={() => navigate(`/plans/${plan.id}`)}
                                className="relative group cursor-pointer transform hover:-translate-y-1 transition-all duration-200"
                            >
                                <div className="pointer-events-none">
                                    <VitalityCard data={normalizedPlan} userTargets={profile?.lastAnalysis} sortBy={sortBy} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {dayPlans.length > 0 && filteredPlans.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                    <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50">
                        <Search className="w-8 h-8 text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">No Day Plans Found</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto mb-8">
                        We couldn't find any day plans matching your current search or filters. Try adjusting them or add a new one.
                    </p>
                    <button 
                        onClick={() => setIsCreating(true)}
                        className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3 rounded-full font-semibold hover:scale-105 active:scale-95 transition-all shadow-sm"
                    >
                        <Plus size={18} />
                        Add New Day Plan
                    </button>
                </div>
            )}

            <div className="mt-auto pt-4 pb-2 flex justify-center min-h-[64px]">
                <>
                    <div className="flex items-center gap-1 bg-zinc-100/50 dark:bg-zinc-900 p-1.5 rounded-full border border-zinc-200/50 dark:border-white/5">
                        <button 
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        
                        <div className="px-4 flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                            <span className="text-zinc-900 dark:text-white">{currentPage}</span>
                            <span className="opacity-50">/</span>
                            <span>{totalPages}</span>
                        </div>

                        <button 
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </>
            </div>
            </div>
        </div>
    );
}
