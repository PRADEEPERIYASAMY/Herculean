import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, addDoc, setDoc, doc, query, where, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { 
    createIngredient,
    defaultEnergy,
    defaultPerformance,
    defaultProtein,
    defaultLipids,
    defaultMicros,
    defaultBioactives,
    defaultSystemHealth
} from '../utils/nutritionHelpers';
import { resizeImage } from '../utils/imageUtils';
import { analyzeIngredient } from '../services/aiService';
import VitalityCard from '../components/VitalityCard';
import VitalityEditor from '../components/VitalityEditor';
import { Leaf, Plus, PenLine, Camera, ImagePlus, Sparkles, X, ArrowDownNarrowWide, ArrowUpNarrowWide, Search, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const flattenOptions = (obj, prefix = '', groupName = '') => {
    let options = [];
    for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            options = options.concat(flattenOptions(obj[key], `${prefix}${key}.`, groupName));
        } else if (typeof obj[key] === 'number') {
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            options.push({ value: `${prefix}${key}`, label, group: groupName });
        }
    }
    return options;
};

const SORT_OPTIONS = [
    { value: 'financials.price', label: 'Price (per 100g)', group: 'General' },
    ...flattenOptions(defaultEnergy, 'energy_and_metabolism.', 'Energy & Metabolism'),
    ...flattenOptions(defaultProtein, 'protein_and_collagen_profile.', 'Protein & Collagen'),
    ...flattenOptions(defaultLipids, 'lipid_optimization.', 'Lipids'),
    ...flattenOptions(defaultMicros, 'micronutrient_optimization.', 'Micronutrients'),
    ...flattenOptions(defaultPerformance, 'athletic_performance_matrix.', 'Performance'),
    ...flattenOptions(defaultBioactives, 'bioactive_payload.', 'Bioactives'),
    ...flattenOptions(defaultSystemHealth, 'system_specific_health.', 'System Health')
];

// Group options for select dropdown
const groupedOptions = SORT_OPTIONS.reduce((acc, curr) => {
    if (!acc[curr.group]) acc[curr.group] = [];
    acc[curr.group].push(curr);
    return acc;
}, {});

export default function Ingredients() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [ingredients, setIngredients] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Search & Sort State
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('financials.price');
    const [sortDirection, setSortDirection] = useState('asc');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);

    // Form / Editor State
    const [mode, setMode] = useState('text'); // text | image | edit
    const [payload, setPayload] = useState([]); // Array of base64 strings for images, or single string for text
    const [imagePreviews, setImagePreviews] = useState([]); // Array of preview URLs
    const [analyzedData, setAnalyzedData] = useState(null);
    const [editingId, setEditingId] = useState(null); // ID of ingredient being edited

    useEffect(() => {
        if (!currentUser) return;
        const q = query(collection(db, 'ingredients'), where('userId', '==', currentUser.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setIngredients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
        return () => unsubscribe();
    }, [currentUser]);

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 3) {
            setError("Maximum 3 images allowed");
            return;
        }

        setLoading(true); // Re-use loading state or add a new one for processing
        try {
            const resizedPromises = files.map(file => resizeImage(file));
            const base64Images = await Promise.all(resizedPromises);

            setPayload(base64Images);
            setImagePreviews(base64Images);
            setError('');
        } catch (err) {
            console.error("Error processing images:", err);
            setError("Failed to process images");
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyze = async () => {
        setLoading(true);
        setError('');

        try {
            const result = await analyzeIngredient({ type: mode, payload });
            // Merge with default structure
            setAnalyzedData(createIngredient(result.data));
        } catch (err) {
            console.error(err);
            setError('Analysis failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (ingredient) => {
        setAnalyzedData(createIngredient(ingredient));
        setEditingId(ingredient.id);
        setIsAdding(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = async () => {
        if (!currentUser || !analyzedData) return;
        try {
            if (editingId) {
                // Update existing
                await setDoc(doc(db, 'ingredients', editingId), {
                    ...analyzedData,
                    userId: currentUser.uid,
                    updatedAt: new Date()
                }, { merge: true });
            } else {
                // Create new
                await addDoc(collection(db, 'ingredients'), {
                    ...analyzedData,
                    userId: currentUser.uid,
                    createdAt: new Date()
                });
            }

            // Reset
            setIsAdding(false);
            setAnalyzedData(null);
            setEditingId(null);
            setPayload('');
            setImagePreviews([]);
        } catch (err) {
            console.error(err);
            setError('Failed to save ingredient.');
        }
    };

    const handleCancel = () => {
        setIsAdding(false);
        setAnalyzedData(null);
        setEditingId(null);
        setPayload('');
        setImagePreviews([]);
    };

    // Filter & Sort Logic
    const filteredIngredients = ingredients.filter(ing => {
        if (!searchQuery) return true;
        const name = (ing.identity?.name || ing.name || '').toLowerCase();
        return name.includes(searchQuery.toLowerCase());
    }).sort((a, b) => {
        if (!sortBy) return 0;
        
        const getStandardized = (ing, path) => {
            const raw = path.split('.').reduce((acc, part) => acc && acc[part], ing) || 0;
            if (path === 'financials.price') {
                const weight = ing.financials?.weight || 100;
                return weight > 0 ? (raw / weight) * 100 : 0;
            }
            const servingSize = ing.servingSize?.amount || 100;
            return servingSize > 0 ? (raw / servingSize) * 100 : raw;
        };

        const valA = getStandardized(a, sortBy);
        const valB = getStandardized(b, sortBy);
        
        return sortDirection === 'desc' ? valB - valA : valA - valB;
    });

    const ITEMS_PER_PAGE = 6;
    const totalPages = Math.ceil(filteredIngredients.length / ITEMS_PER_PAGE);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, sortBy, sortDirection]);

    const paginatedIngredients = filteredIngredients.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col">
            <div className="sticky top-16 z-30 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-200/50 dark:border-white/5 py-4 px-4 sm:px-6 mb-4">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-zinc-800 dark:text-white flex items-center gap-3 shrink-0">
                    <Leaf className="w-8 h-8 text-emerald-500" /> Ingredients
                </h1>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search ingredients..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800/50 border border-transparent focus:bg-white dark:focus:bg-zinc-900 focus:border-zinc-300 dark:focus:border-zinc-700 outline-none text-zinc-900 dark:text-white transition-all shadow-sm"
                        />
                    </div>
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
                                    <div className="absolute top-full left-0 mt-3 w-64 max-h-[60vh] overflow-y-auto bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-2xl rounded-2xl shadow-2xl border border-white/20 dark:border-white/10 z-50 custom-scrollbar p-2">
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
                
                    <button
                    onClick={() => {
                        if (isAdding) handleCancel();
                        else {
                            setIsAdding(true);
                            setEditingId(null);
                            setAnalyzedData(null);
                            setMode('text');
                        }
                    }}
                    className="bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-100 text-white dark:text-zinc-900 px-5 py-2.5 rounded-full transition-all flex items-center gap-2 font-medium"
                >
                    {isAdding ? <><X size={18} /> Cancel</> : <><Plus size={18} /> Add New</>}
                </button>
                </div>

                
            </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 max-w-6xl flex-1 flex flex-col pb-4 pt-2">
            {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4 border border-red-200">{error}</div>}

            {isAdding && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-md animate-fadeIn overflow-y-auto">
                    <div className="relative w-full max-w-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/20 dark:border-white/10 flex flex-col my-auto max-h-[90vh]">
                          {/* Modal Header */}
                          <div className="flex justify-between items-center p-6 border-b border-zinc-200/50 dark:border-white/5 bg-white/50 dark:bg-white/5">
                              <h3 className="text-[17px] font-semibold text-zinc-900 dark:text-white tracking-tight">
                                  {editingId ? 'Edit Ingredient' : 'New Ingredient'}
                              </h3>
                              <button onClick={handleCancel} className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 p-2 rounded-full">
                                  <X size={18} strokeWidth={2.5} />
                              </button>
                          </div>
                        
                        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">

                            {!analyzedData ? (
                        <>
                            <div className="flex gap-3 mb-6">
                                <button
                                    onClick={() => { setMode('text'); }}
                                    className={`flex-1 py-3 rounded-2xl font-medium transition-all flex items-center justify-center gap-2 ${mode === 'text' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'}`}
                                >
                                    <PenLine size={18} /> Describe
                                </button>
                                <button
                                    onClick={() => { setMode('image'); }}
                                    className={`flex-1 py-3 rounded-2xl font-medium transition-all flex items-center justify-center gap-2 ${mode === 'image' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'}`}
                                >
                                    <Camera size={18} /> Scan Label
                                </button>
                            </div>

                            <div className="mb-6">
                                {mode === 'text' ? (
                                    <textarea
                                        className="w-full p-5 rounded-2xl border border-zinc-200/50 dark:border-zinc-700/50 bg-black/5 dark:bg-black/20 dark:text-white focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none"
                                        placeholder="e.g. '100g Raw Oysters' or '1 scoop Whey Protein'"
                                        rows="4"
                                        value={typeof payload === 'string' ? payload : ''}
                                        onChange={(e) => setPayload(e.target.value)}
                                    />
                                ) : (
                                    <div className="space-y-4">
                                        <label className="block w-full cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-10 text-center">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                multiple
                                                onChange={handleImageUpload}
                                                className="hidden"
                                            />
                                            <ImagePlus className="w-12 h-12 mx-auto text-zinc-400 mb-4" />
                                            <p className="text-zinc-900 dark:text-white font-medium text-lg">Upload Label Images</p>
                                            <p className="text-sm text-zinc-500 mt-2">Front, Nutrition Facts, Ingredients (Max 3)</p>
                                        </label>
                                        {imagePreviews.length > 0 && (
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                                                {imagePreviews.map((src, index) => (
                                                    <img key={index} src={src} alt={`Preview ${index}`} className="h-28 w-full rounded-2xl object-cover border border-zinc-200/50 dark:border-zinc-700/50 shadow-sm" />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    onClick={handleAnalyze}
                                    disabled={loading || !payload || (Array.isArray(payload) && payload.length === 0)}
                                    className="w-full sm:w-auto bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 px-8 py-3.5 rounded-full disabled:opacity-50 flex items-center justify-center gap-2 font-semibold shadow-lg shadow-black/10 transition-all transform active:scale-[0.98]"
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Analyzing...
                                        </>
                                    ) : <><Sparkles size={18} /> Analyze with AI</>}
                                </button>
                            </div>
                        </>
                    ) : (
                                <div className="animate-fadeIn">


                            {/* EDITOR COMPONENT */}
                            <VitalityEditor
                                initialData={analyzedData}
                                onChange={setAnalyzedData}
                            />

                            <div className="flex justify-end gap-3 pt-6 pb-2 border-t border-zinc-200/50 dark:border-white/5 mt-4">
                                <button
                                    onClick={handleCancel}
                                    className="px-6 py-2.5 rounded-2xl font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-[#2c2c2e] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-2.5 rounded-2xl font-semibold shadow-md transition-all hover:opacity-90"
                                >
                                    {editingId ? 'Save' : 'Confirm'}
                                </button>
                            </div>
                        </div>
                    )}
                    </div>
                </div>
            </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 content-start">
                {paginatedIngredients.map(ing => (
                    <div
                        key={ing.id}
                        className="relative group cursor-pointer transform hover:-translate-y-1 transition-all duration-200"
                        onClick={() => navigate(`/ingredients/${ing.id}`)}
                    >
                        {/* We use VitalityCard here as a summary card. */}
                        <div className="pointer-events-none">
                            <VitalityCard data={ing} expanded={false} sortBy={sortBy} />
                        </div>
                    </div>
                ))}
            </div>
            {ingredients.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                    <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50">
                        <Leaf className="w-8 h-8 text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">No Ingredients Yet</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto mb-8">
                        You haven't added any ingredients. Add your first ingredient to start tracking nutrition.
                    </p>
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3 rounded-full font-semibold hover:scale-105 active:scale-95 transition-all shadow-sm"
                    >
                        <Plus size={18} />
                        Add First Ingredient
                    </button>
                </div>
            )}
            {ingredients.length > 0 && filteredIngredients.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                    <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50">
                        <Search className="w-8 h-8 text-zinc-400" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">No Ingredients Found</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-sm mx-auto mb-8">
                        We couldn't find any ingredients matching your current search or filters. Try adjusting them or add a new one.
                    </p>
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-3 rounded-full font-semibold hover:scale-105 active:scale-95 transition-all shadow-sm"
                    >
                        <Plus size={18} />
                        Add New Ingredient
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