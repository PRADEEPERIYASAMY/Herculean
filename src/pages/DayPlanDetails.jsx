import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { useUI } from '../contexts/UIContext';
import { doc, getDoc, updateDoc, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../contexts/UserContext';
import { useParams, useNavigate } from 'react-router-dom';
import { calculateTotals } from '../utils/nutritionHelpers';
import BioTwinDashboard from '../components/BioTwinDashboard';
import { Trash2, ArrowLeft, Plus, Copy, X, Edit } from 'lucide-react';
import SearchSelect from '../components/SearchSelect';

export default function DayPlanDetails() {
    const { id } = useParams();
    const { currentUser } = useAuth();
    const { profile } = useUser();
    const { confirm, success, error } = useUI();
    const navigate = useNavigate();

    const [plan, setPlan] = useState(null);
    const [foods, setFoods] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    
    // Editor State
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editItems, setEditItems] = useState([]);

    useEffect(() => {
        if (!currentUser) return;

        const fetchData = async () => {
            // Load Foods (Recipes)
            const qFoods = query(collection(db, 'foods'), where('userId', '==', currentUser.uid));
            const foodsSnap = await getDocs(qFoods);
            setFoods(foodsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

            // Load Ingredients
            const qIng = query(collection(db, 'ingredients'), where('userId', '==', currentUser.uid));
            const ingSnap = await getDocs(qIng);
            setIngredients(ingSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

            // Load Plan
            const planRef = doc(db, 'dayPlans', id);
            const planSnap = await getDoc(planRef);
            if (planSnap.exists() && planSnap.data().userId === currentUser.uid) {
                setPlan(planSnap.data());
                setEditName(planSnap.data().name);
                setEditItems(planSnap.data().items || []);
            } else {
                navigate('/plans', { replace: true });
            }
        };

        fetchData();
    }, [currentUser, id, navigate]);

    // Calculate totals for the day using the updated helper
    const dailyTotals = calculateTotals((plan?.items || []).map(item => {
        const nutrition = item.foodData?.totalNutrition || item.foodData;
        const absoluteQuantity = (item.quantity || 1) * (nutrition?.servingSize?.amount || 100);
        return {
            ingredient: nutrition,
            quantity: absoluteQuantity
        };
    }));

    if (dailyTotals) {
        dailyTotals.identity.name = `${plan?.name || 'Day Plan'} Totals`;
        dailyTotals.identity.food_group = "Day Plan";
        dailyTotals.servingSize = { amount: 1, unit: 'day' };
    }

    const handleSaveEdit = async () => {
        if (!editName.trim() || editItems.length === 0) return;
        
        // Recalculate totals based on edited items
        const newTotals = calculateTotals((editItems || []).map(item => {
            const nutrition = item.foodData?.totalNutrition || item.foodData;
            const absoluteQuantity = (item.quantity || 1) * (nutrition?.servingSize?.amount || 100);
            return {
                ingredient: nutrition,
                quantity: absoluteQuantity
            };
        }));
        
        if (newTotals) {
            newTotals.identity.name = `${editName.trim()} Totals`;
            newTotals.identity.food_group = "Day Plan";
            newTotals.servingSize = { amount: 1, unit: 'day' };
        }

        const updates = {
            name: editName.trim(),
            items: editItems,
            totalNutrition: newTotals
        };
        
        await updateDoc(doc(db, 'dayPlans', id), updates);
        setPlan(prev => ({ ...prev, ...updates }));
        setIsEditing(false);
    };

    const addItemToPlan = (itemId, type) => {
        let itemData;
        if (type === 'food') {
            itemData = foods.find(f => f.id === itemId);
        } else {
            itemData = ingredients.find(i => i.id === itemId);
        }
        if (!itemData) return;

        const defaultQty = type === 'ingredient'
            ? (itemData.servingSize?.amount || 100)
            : 1; // recipes use servings

        setEditItems([...editItems, {
            type: type,
            itemId: itemId,
            name: itemData.name || itemData.identity?.name || 'Unknown',
            foodData: itemData,
            quantity: defaultQty
        }]);
    };

    const removeFood = (index) => {
        const newItems = [...editItems];
        newItems.splice(index, 1);
        setEditItems(newItems);
    };

    const updateServing = (index, qty) => {
        const newItems = [...editItems];
        newItems[index].quantity = parseFloat(qty) || 0;
        setEditItems(newItems);
    };

    const handleDeletePlan = async () => {
        const isConfirmed = await confirm("Delete Day Plan", "Are you sure you want to delete this day plan? This action cannot be undone.", "Delete", "Cancel", true);
        if (isConfirmed) {
            try {
                await deleteDoc(doc(db, 'dayPlans', id));
                navigate('/plans', { replace: true });
            } catch (err) {
                console.error(err);
                error("Failed to delete plan.");
            }
        }
    };

    const handleCopyData = () => {
        if (!plan) return;
        
        let exportData = { ...plan };
        
        if (plan.items) {
            exportData.items_detailed = plan.items.map(item => {
                let freshData = null;
                if (item.type === 'food') {
                    freshData = foods.find(f => f.id === item.id);
                } else {
                    freshData = ingredients.find(i => i.id === item.id);
                }
                return {
                    quantity: item.quantity,
                    name: item.name,
                    type: item.type,
                    detailed_nutrition: freshData || null
                };
            });
        }

        navigator.clipboard.writeText(JSON.stringify(exportData, null, 2))
            .then(() => success('Day plan data copied to clipboard!'))
            .catch(err => error('Failed to copy data: ' + err));
    };

    if (!plan) return <div className="p-10 text-center text-zinc-500">Loading Day Plan...</div>;

    if (isEditing) {
        return (
            <div className="max-w-3xl mx-auto pt-8 pb-32">
                <div className="px-4">
                    <div className="bg-white/5 dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200/50 dark:border-white/10 shadow-2xl">
                        <div className="mb-8">
                            <label className="block text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-2 pl-1">Plan Name</label>
                            <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full text-3xl font-bold bg-transparent border-b border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-white outline-none text-zinc-900 dark:text-white pb-2 transition-colors placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
                                placeholder="Enter day plan name..."
                            />
                        </div>

                        <div className="mb-4">
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">Plan Composition</h3>
                            
                            <div className="mb-4 relative">
                                <SearchSelect
                                    placeholder="+ Add a recipe..."
                                    emptyText="No recipes found."
                                    options={foods.map(food => ({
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

                            <div className="space-y-3">
                                {editItems.length === 0 && <div className="text-center py-8 text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/20 text-sm">Your day plan is empty.</div>}

                                {editItems.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center bg-white dark:bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-100 dark:border-zinc-800/60 shadow-sm transition-all hover:border-zinc-200 dark:hover:border-zinc-700 group">
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm text-zinc-900 dark:text-white truncate">{item.name}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg px-2 border border-transparent focus-within:border-zinc-300 dark:focus-within:border-zinc-600 transition-all">
                                                <input
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => updateServing(idx, e.target.value)}
                                                    className="w-14 p-1 text-sm text-center font-bold bg-transparent dark:text-white outline-none"
                                                    min="0.1"
                                                    step="0.1"
                                                />
                                            <span className="text-zinc-500 text-sm pr-1">{item.type === 'ingredient' ? 'g' : 'Servings'}</span>
                                            </div>
                                            <button onClick={() => removeFood(idx)} className="text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 rounded-full transition-colors opacity-50 group-hover:opacity-100">
                                                <X size={16} strokeWidth={2.5} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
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
                data={plan.totalNutrition || dailyTotals}
                userTargets={profile?.lastAnalysis}
                onBack={() => navigate('/plans')}
                onCopy={handleCopyData}
                onEdit={() => {
                    setEditName(plan.name);
                    setEditItems(plan.items || []);
                    setIsEditing(true);
                }}
                onDelete={handleDeletePlan}
            />
        </div>
    );
}