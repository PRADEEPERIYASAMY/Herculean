import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, deleteDoc, updateDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import BioTwinDashboard from '../components/BioTwinDashboard';
import { useUI } from '../contexts/UIContext';
import VitalityCard from '../components/VitalityCard';
import { ChevronLeft, Trash2, Edit, Save, Copy, X } from 'lucide-react';
import SearchSelect from '../components/SearchSelect';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import { calculateTotals } from '../utils/nutritionHelpers';

export default function FoodDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { profile } = useUser();
    const { confirm, success, error } = useUI();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);

    // Editor State
    const [editName, setEditName] = useState('');
    const [editIngredients, setEditIngredients] = useState([]);
    const [availableIngredients, setAvailableIngredients] = useState([]);

    useEffect(() => {
        const fetchFood = async () => {
            if (!id) return;
            try {
                const docRef = doc(db, 'foods', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const foodData = { id: docSnap.id, ...docSnap.data() };
                    setData(foodData);
                    // Init Editor State
                    setEditName(foodData.name);
                    setEditIngredients(foodData.ingredients || []);
                } else {
                    console.error("No such document!");
                    navigate('/foods', { replace: true });
                }
            } catch (error) {
                console.error("Error fetching food:", error);
            } finally {
                setLoading(false);
            }
        };

        // Load available ingredients for editor
        if (currentUser) {
            const qIng = query(collection(db, 'ingredients'), where('userId', '==', currentUser.uid));
            onSnapshot(qIng, (snapshot) => {
                setAvailableIngredients(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            });
        }

        fetchFood();
    }, [id, navigate, currentUser]);



    // WAIT: calculatedTotals helper expects "ingredient" object to have the deep structure (energy_and_metabolism etc)
    // The 'editIngredients' state only has { ingredientId, quantity, unit }.
    // We need to map it to full objects for the live preview.
    const previewData = React.useMemo(() => {
        if (!isEditing || !availableIngredients.length) return null;

        const mappedItems = editIngredients.map(item => {
            const freshData = availableIngredients.find(ai => ai.id === item.ingredientId);
            if (!freshData) return null;
            return {
                ingredient: freshData,
                quantity: item.quantity
            };
        }).filter(Boolean);

        const totals = calculateTotals(mappedItems);
        if (totals) {
            totals.identity.name = editName || "Recipe Preview";
            totals.identity.food_group = "Recipe";
        }
        return totals;
    }, [isEditing, editIngredients, editName, availableIngredients]);

    // Detect missing ingredients (deleted from DB after recipe was saved)
    const missingIngredients = React.useMemo(() => {
        if (!isEditing || !availableIngredients.length) return [];
        return editIngredients.filter(item =>
            !availableIngredients.find(ai => ai.id === item.ingredientId)
        );
    }, [isEditing, editIngredients, availableIngredients]);


    const handleDelete = async () => {
        const isConfirmed = await confirm("Delete Recipe", "Are you sure you want to delete this recipe? This action cannot be undone.", "Delete", "Cancel", true);
        if (isConfirmed) {
            try {
                await deleteDoc(doc(db, 'foods', id));
                navigate('/foods', { replace: true });
            } catch (err) {
                console.error(err);
                error("Failed to delete recipe.");
            }
        }
    };

    const handleCopyData = () => {
        if (!data) return;
        
        let exportData = { ...data };
        
        // Expand ingredients if available
        if (data.ingredients && availableIngredients.length > 0) {
            exportData.ingredients_detailed = data.ingredients.map(item => {
                const freshData = availableIngredients.find(ai => ai.id === item.ingredientId);
                return {
                    quantity: item.quantity,
                    unit: item.unit,
                    name: item.name,
                    detailed_nutrition: freshData || null
                };
            });
        }

        navigator.clipboard.writeText(JSON.stringify(exportData, null, 2))
            .then(() => success('Recipe data copied to clipboard!'))
            .catch(err => error('Failed to copy data: ' + err));
    };

    const handleSaveEdit = async () => {
        if (!currentUser || !previewData) return;
        try {
            // Synchronize naming
            const finalNutrition = JSON.parse(JSON.stringify(previewData));
            if (finalNutrition) {
                finalNutrition.name = editName;
                if (finalNutrition.identity) {
                    finalNutrition.identity.name = editName;
                }
            }

            const updatedFood = {
                ...data,
                name: editName,
                ingredients: editIngredients,
                totalNutrition: finalNutrition
            };
            await updateDoc(doc(db, 'foods', id), updatedFood);
            setData(updatedFood);
            setIsEditing(false);
        } catch (error) {
            console.error("Error updating document: ", error);
        }
    };

    // Editor Handlers
    const addIngredient = (ingId) => {
        const ing = availableIngredients.find(i => i.id === ingId);
        if (!ing) return;
        setEditIngredients([...editIngredients, {
            ingredientId: ingId,
            quantity: 100,
            unit: ing.servingSize?.unit || 'g'
        }]);
    };

    const removeIngredient = (idx) => {
        const newIngs = [...editIngredients];
        newIngs.splice(idx, 1);
        setEditIngredients(newIngs);
    };

    const updateQuantity = (idx, qty) => {
        const newIngs = [...editIngredients];
        newIngs[idx].quantity = parseFloat(qty) || 0;
        setEditIngredients(newIngs);
    };


    if (loading) return <div className="p-10 text-center text-zinc-500">Loading Recipe...</div>;
    if (!data) return null;

    if (isEditing) {
        return (
            <div className="max-w-3xl mx-auto pt-8 pb-32">
                <div className="px-4">
                    <div className="bg-white/5 dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200/50 dark:border-white/10 shadow-2xl">
                        <div className="mb-8">
                            <label className="block text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2 pl-1">Recipe Name</label>
                            <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full text-3xl font-bold bg-transparent border-b border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-white outline-none text-zinc-900 dark:text-white pb-2 transition-colors placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
                                placeholder="Enter recipe name..."
                            />
                        </div>

                        <div className="mb-4">
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">Composition</h3>
                            
                            <div className="mb-4 relative">
                                <SearchSelect
                                    placeholder="+ Add an ingredient..."
                                    emptyText="No ingredients found."
                                    options={availableIngredients.map(ing => ({
                                        value: ing.id,
                                        label: ing.name
                                    }))}
                                    onSelect={(value) => {
                                        if (value) addIngredient(value);
                                    }}
                                />
                            </div>

                            {missingIngredients.length > 0 && (
                                <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-300 text-sm flex items-start gap-2">
                                    <span className="text-lg leading-none">⚠️</span>
                                    <div>
                                        <strong>{missingIngredients.length} ingredient{missingIngredients.length > 1 ? 's' : ''} no longer found</strong> in your database and {missingIngredients.length > 1 ? 'have' : 'has'} been excluded from the nutrition calculation. Saving now will update the stored nutrition without {missingIngredients.length > 1 ? 'them' : 'it'}.
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3">
                                {editIngredients.length === 0 && <div className="text-center py-8 text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/20 text-sm">No ingredients added yet.</div>}

                                {editIngredients.map((item, idx) => {
                                    const ingName = availableIngredients.find(ai => ai.id === item.ingredientId)?.name || "Unknown Ingredient";
                                    return (
                                        <div key={idx} className="flex justify-between items-center bg-white dark:bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/60 shadow-sm transition-all hover:border-zinc-200 dark:hover:border-zinc-700 group">
                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium text-sm text-zinc-900 dark:text-white truncate">{ingName}</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg px-2 border border-transparent focus-within:border-zinc-300 dark:focus-within:border-zinc-600 transition-all">
                                                    <input
                                                        type="number"
                                                        value={item.quantity}
                                                        onChange={(e) => updateQuantity(idx, e.target.value)}
                                                        className="w-14 p-1 text-sm text-center font-bold bg-transparent dark:text-white outline-none"
                                                    />
                                                    <span className="text-zinc-500 text-sm pr-1">{item.unit || 'g'}</span>
                                                </div>
                                                <button onClick={() => removeIngredient(idx)} className="text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 rounded-full transition-colors opacity-50 group-hover:opacity-100">
                                                    <X size={16} strokeWidth={2.5} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Apple Style Sticky Bottom Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800 p-4 pb-safe">
                    <div className="max-w-3xl mx-auto flex gap-3">
                        <button onClick={() => setIsEditing(false)} className="flex-1 py-3.5 rounded-2xl font-semibold text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors">
                            Cancel
                        </button>
                        <button onClick={handleSaveEdit} className="flex-1 py-3.5 rounded-2xl font-bold text-zinc-950 bg-white shadow-lg transition-transform active:scale-[0.98]">
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-zinc-950 min-h-screen pb-20">
            <BioTwinDashboard
                data={data.totalNutrition || data}
                userTargets={profile?.lastAnalysis}
                onBack={() => navigate('/foods')}
                onCopy={handleCopyData}
                onEdit={() => setIsEditing(true)}
                onDelete={handleDelete}
            />
        </div>
    );
}